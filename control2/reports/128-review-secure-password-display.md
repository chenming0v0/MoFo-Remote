# 任务 128：任务 123 密码存储与展示独立复审

## 结论

静态复审确认任务 123 的登录校验顺序、按 profile 加密存储、来源隔离、默认隐藏、显式读取和页面清理设计基本符合 D019。发现 **1 项 P2 生命周期问题**：从“移除服务器”触发本机注销失败时，方法会在删除令牌/密码和 profile 配置前退出，用户点击移除后密码仍留在加密存储，之后仍可再次读取。

Oreach 当前分支为 `dev2`，HEAD `7e098535ca24a7b35610494f42b936c0c611a193`。任务 123 的实现仍是该工作树中的未提交改动。本地能查到 `Shared UI control2` run [46294309334](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309334) 在该 HEAD 上成功，但此 SHA 不含当前工作树的任务 123 改动，因此该 run **不能验收本次代码**。commonTest、Compose/平台编译及本次 SHA 的 hosted CI 仍待验。

## P2：移除 profile 时注销失败会跳过本地删除

位置：[AccountStore.kt](../../Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt#L107)

`removeSelected()` 在 110 行先调用 `retire(profile)`，111 行才调用 `repository.clearToken(profile)`，114 行才保存不含目标 profile 的列表。`retire()` 的本机控制面请求失败或没有返回 `logged_out=true` 时会抛异常；外层 `act()` 捕获后只写入错误通知并结束，因此令牌、密码和 profile 都不会清除。错误通路可由 `engine/core/src/control_plane/mod.rs` 的 `retire()` 触发：它移除本机登记后创建撤销线程，`Builder::spawn` 失败会返回 I/O 错误（约 198–229 行），共享层随即跳过 SecretStore 与 profile 清理。

现实触发条件是用户移除一个有账号凭据的服务器时，本机 Engine 的控制面注销操作返回错误。任务 123 的移除测试只覆盖注销成功，没有覆盖失败。后果是用户明确要求移除后，`profile-<id>-password` 仍可从加密存储读取，原 profile 仍留在服务器列表；这是生命周期承诺的可观察失败，不是对加密算法的猜测。

最小修复方向：把本机注销/远端撤销改为尽力处理，并保证用户确认移除后本地令牌、密码和 profile 清理始终执行；将注销失败作为单独通知保留。增加 fake `EnginePort` 让 `control_plane/logout` 抛错或返回无效状态的回归，断言密码/token 已清除、profile 已移除且撤销失败仍有清晰提示。

## 其余复审证据

- 登录在 `AccountStore.login()` 校验 access token、`Bearer` 类型、未来过期时间、账号对象、用户名和 account ID 后，才保存 token、过期时间、登录时间和密码（约 123–143 行）。失败响应不会覆盖之前的密码；现有 `AccountStoreTest` 覆盖无效账号字段、过期响应及失败登录不覆盖。
- `ServerProfile.passwordKey` 为 `profile-$id-password`；配置 JSON 只序列化名称、URL、来源、指纹和证书。token 与密码按同一 profile 清理。改 URL、指纹或证书时清掉目标 profile 凭据，删除其它 profile 的值不会受影响。
- `loadDisplayedPassword()` 只在用户调用后读取；它先检查身份 ID、有效期和显示 revision，Tailscale 分支先返回 `NoPassword`，并在回调前再次核对当前身份与 revision。`AccountState` 不含密码字段；`PasswordDisplayResult.Saved.toString()` 返回脱敏字符串。
- `MineScreen` 初始状态为隐藏；显式点击才开始读取。隐藏操作取消 Job 并丢弃结果；离开页面或身份/revision 变化时 `DisposableEffect` 会取消读取并清空状态。`App.kt` 仅在 Mine 导航目标下组合 `MineScreen`。页面 UI 当前可见期间显示明文是用户主动操作的预期结果。
- Android `KeystoreSecretStore` 静态代码使用 Android Keystore AES-GCM，key 作为 GCM AAD，诊断异常不包含底层异常文本。Windows `DpapiSecretStore` 使用当前用户 DPAPI、profile key 绑定 entropy，并在保护/解密后清理 byte array。复审只看源文件，没有调用真实 SecretStore 解密或加密。
- 明文会在用户登录时短暂进入 HTTPS 请求体 JSON 和 `EnginePort` 参数，这是账号认证所需传输；backend 层只接受 HTTPS，Rust 登录实现将解析后的密码放入 `Zeroizing`。错误展示根据固定错误码映射，不把原始异常文本附加到诊断。检查到密码没有进入 profile JSON、共享 `AccountState`、用户名身份模型或 Issue/D019。
- 测试使用固定的合成密码字面量。若相等断言失败，Gradle/JUnit 失败信息可能包含合成 expected/actual 值；`shared-ui-control2.yml` 在 `if: always()` 下上传 `app/build/test-results/`。这些是不会发送到真实服务的测试夹具，不是用户密码泄露；该点作为测试产物卫生说明，不另列安全缺陷。
- 根 [D019](../DECISIONS.md#L77) 与 Oreach [Issue #4](https://github.com/chenming0v0/Chenova-Oreach/issues/4) 的 D019 评论一致。Issue 正文已无早先“只用于单次登录、不持久化”冲突表述，评论没有测试凭据。

## 检查和边界

纯 Python 源码结构扫描确认 19 项检查点，全部完成；另列出上述 1 项 lifecycle finding。13 个任务源码/测试文件为 UTF-8、LF、无 BOM/CR、无行尾空白且有末尾换行；限定路径 `git diff --check` 通过。检查器、摘要和哈希位于 `.local/control2-ci/review128/`。

commonTest 中现有覆盖包括成功登录保存、失败登录不覆盖、多 profile 隔离、官方/自建选择、Tailscale 不读取服务器密码、legacy token-only、logout 取消清理、URL/信任变更清理、成功移除、显隐和迟到结果处理。测试名称和覆盖清单见 `.local/control2-ci/review128/static-audit.json`。这些是源码与覆盖结构审查结果，不代表测试已执行。

该 SHA 上的既有 hosted run 成功，只能证明提交 SHA `7e098535…` 的代码。实现包含未提交文件；应在其进入 `dev2` 新 SHA 后，通过 `shared-ui-control2.yml` 的 `branch-policy` 和 `shared-ui` job（执行 `:app:desktopTest` 并上传结果 artifact）重新验收。

## 复审范围与交付限制

本次只写任务 128、此报告和 `.local/control2-ci/review128/` 证据；没有修改实现、Issue、D019 或 workflow，没有提交/推送，也没有联系或派生代理。没有运行本机 Gradle/Kotlin/Compose、应用、Android、媒体、驱动、Sunshine/Moonlight，也没有执行真实 SecretStore 加解密。
