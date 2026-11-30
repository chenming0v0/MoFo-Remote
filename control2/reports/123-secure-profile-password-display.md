# 任务 123：profile 隔离的加密密码展示

## 交付结果

“我的”现在显示当前优先身份的用户名与账号凭据状态。官方/自建账号密码默认只显示“密码默认隐藏”状态，不伪造占位密码；只有点击“显示密码”才从当前 profile 的加密 SecretStore 读取。点击“隐藏密码”、切换展示身份、登录/注销/移除、服务器地址或信任配置变更，以及离开页面时，页面持有的显示结果会被清空。Tailscale 只显示实际身份名和“无密码凭据”，不会读取任何服务器密码。

密码 key 为 `profile-<id>-password`，与 `profile-<id>` token key 按 profile 隔离。登录密码只在 `/v0/auth/login` 响应、Bearer 类型、有效期和账号身份字段全部通过校验后写入；响应不完整、过期或请求失败时不会新增或覆盖密码。`PasswordDisplayResult.Saved` 的字符串表示会脱敏，密码没有进入 `AccountState`、profile JSON、普通设置或诊断文字。

已只读核对现有平台实现：Android `KeystoreSecretStore` 使用 Android Keystore AES-GCM，profile key 作为 GCM AAD；Windows `DpapiSecretStore` 使用当前 Windows 用户 DPAPI 并将 key 纳入 entropy。本任务复用这些实现，没有修改平台存储代码。

| 事件 | 当前 profile 密码 | 其它 profile |
|---|---|---|
| 登录成功且响应完整 | 保存本次密码 | 保留 |
| 登录失败或响应不完整 | 不写入、不覆盖 | 保留 |
| 用户点击显示 | 只读取当前有效展示身份的 profile key | 不读取 |
| Tailscale 展示 | 不读取服务器密码，显示无密码凭据 | 不读取 |
| 注销或移除 profile | 清除对应密码与令牌 | 保留 |
| 地址、证书或指纹变更 | 有令牌/本机注册时先撤销，再清除当前 profile 的密码与令牌；未登录时直接清理并保存新配置 | 保留 |
| 隐藏、身份切换或离开“我的” | 清空页面内存中的显示结果并取消未完成读取 | 不影响存储 |

服务器编辑现在携带既有 profile ID，改 URL 会作用于原 profile 并走凭据失效路径；撞到另一个 profile 已占用的 URL 会拒绝保存。

## commonTest 覆盖

新增 `AccountPasswordTest` 验证官方/自建展示来源选择、只在显式读取后访问对应 key、legacy token-only 状态、Tailscale 不读取服务器密码、修改 URL/信任配置/移除时只清理当前 profile 并保留其它 profile。既有账号测试更新为验证登录保存、登录失败不覆盖、注销清理与多 profile 隔离。新增 `PasswordVisibilityStateTest` 覆盖初始隐藏、点击后显式 reveal、hide 清除值、身份切换清空、迟到结果丢弃和结果字符串脱敏。

测试桩中的密码只存在测试进程内存；没有写日志或测试快照。

## 决议与 Issue

- 根 `control2/DECISIONS.md` 已增加 D019，明确用户最新要求覆盖旧“不持久化密码”规则，并锁定加密、默认遮蔽和清除行为。
- [Oreach Issue #4](https://github.com/chenming0v0/Chenova-Oreach/issues/4) 正文已更新并移除冲突规则；[D019 同步评论](https://github.com/chenming0v0/Chenova-Oreach/issues/4#issuecomment-7264088112) 已追加。正文及评论未包含测试密码。

## 文件清单

根仓：

- `control2/DECISIONS.md`
- `control2/tasks/123-secure-profile-password-display.md`
- `control2/reports/123-secure-profile-password-display.md`

Oreach `commonMain`：

- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountState.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ServerProfiles.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/PasswordDisplayResult.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/AccountScreen.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/MineScreen.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/PasswordVisibilityState.kt`

Oreach `commonTest`：

- `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountStoreTest.kt`
- `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountLogoutTest.kt`
- `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/ControlAccountTest.kt`
- `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/MultiAccountTest.kt`
- `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountPasswordTest.kt`
- `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/PasswordVisibilityStateTest.kt`

## 检查与待验收

已完成的只读/静态检查：

- 限定路径 `git diff --check` 通过。
- 本任务源码、测试和文档通过 UTF-8、LF、无 BOM、无 CR、无行尾空白及末尾换行检查。
- Python 结构核对通过：登录响应校验先于密码保存，Tailscale 分支先于密码读取，读取结果绑定当前身份与状态代数，`AccountState` 无密码字段，默认遮蔽与 hide/离页清理入口存在。
- GitHub Issue #4 正文及最新 D019 评论已读回确认。
- Android Keystore、Windows DPAPI 和 `shared-ui-control2.yml` 均为只读核对，目标文件无本次 diff。

按任务要求没有运行 Gradle、Kotlin/Compose、桌面或 Android 构建、应用或平台测试，因此新 commonTest 尚未执行。源码进入 GitHub `dev2` 的新 SHA 后运行：

```sh
gh workflow run shared-ui-control2.yml --ref dev2 --repo chenming0v0/Chenova-Oreach
```

工作流要求 `branch-policy` 通过，随后 Linux hosted job 执行 `bash ./gradlew --no-daemon --stacktrace :app:desktopTest` 并上传测试报告/结果 artifact。必须以包含本次源码的同一 SHA 上该 job 成功作为 shared commonTest 验收；本地工作树未提交/推送，当前没有本次代码的 hosted 结果。

根目录 Web 预览合同与截图没有纳入本任务范围。由于 commonMain 新增了两个文件并修改了五个现有文件，预览负责人需在后续同步 `design-preview/shared-ui-contract.json` 的文件清单和摘要，再运行预览构建/截图门禁。当前不把 commonTest 或 Web 预览称为已通过。
