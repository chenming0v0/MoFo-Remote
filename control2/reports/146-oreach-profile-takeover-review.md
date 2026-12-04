# 任务146：Oreach 身份与 profile 凭据接手复核

复核日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标仓：`Chenova-Oreach` 的 `dev2` 工作树。

## 结论

复核确认官方账号 > 自建服务器账号 > Tailscale 的默认展示优先级、手动置顶、profile 密码隔离与平台加密存储、默认隐藏和显式查看，以及撤销失败时继续本地清理和复合诊断均已接线。发现并修复一个可触发的取消窗口：删除动作的 `CoroutineStart.DEFAULT` 若在任务体开始前遇到作用域取消，清理会完全未运行、profile 仍留在状态中且 `busy` 不复位。删除入口现使用 `CoroutineStart.UNDISPATCHED`，commonTest 增加立即取消作用域的回归用例。

## 编辑前状态与实施方案

- 根仓分支为 `dev2`，HEAD `533298ced50a94267721b7778c356dddde1c0189`；Oreach 分支为 `dev2`，HEAD `7e098535ca24a7b35610494f42b936c0c611a193`。两处工作树均有大量既有差异；Oreach 账号相关 `commonMain/commonTest` 文件含 task119–141 的未提交内容，本次保留这些内容。
- 编辑前 `AccountStore.kt` 与 `AccountPasswordTest.kt` 均为 UTF-8、无 CRLF/裸 CR、无行尾空白且以 LF 结尾；限定 Oreach 路径 `git diff --check` 通过。
- `AccountStore` 由 `OreachApp` 的应用级 `rememberCoroutineScope()` 持有；“移除”确认按钮关闭对话框后调用 `removeSelected()`。该方法此前使用默认启动方式，而相邻 `logout()` 使用 `UNDISPATCHED`。如果作用域在新协程首个调度前取消，删除任务体不会运行，`NonCancellable` 清理也无从执行。

编辑前方案：

1. 将 `removeSelected()` 改为 `act(start = CoroutineStart.UNDISPATCHED)`，使逻辑在调用栈中先运行到首个挂起点；远端撤销挂起后发生取消时，现有 `NonCancellable` 区域继续尝试清理 profile 密钥、置顶、配置、选择和内存状态，最后传播取消。
2. 在 `AccountPasswordTest` 增加取消回归：预置带凭据的 profile，让 Engine logout 请求挂起，调用删除后立即取消作用域，再检查本地密钥、profile 持久配置、内存状态和 `busy`。
3. 只改上述 Oreach commonMain/commonTest 文件及本报告；静态核对身份、加密存储、失败诊断与 preview 合同，不运行被禁止的本机构建/测试。

## 实施与复核结果

- `AccountStore.removeSelected()` 现使用 `CoroutineStart.UNDISPATCHED`。新用例在调用后、测试调度器运行其他任务前取消父作用域；Engine 请求已进入挂起点，随后断言 token、password、expiry、login-time、registration-paused、置顶身份、profile 配置和选中项均清除，内存 profile、选择、凭据标记、暂停与置顶状态均已更新且 `busy=false`。敏感断言只检查 key 是否存在，不把测试凭据值写入断言失败消息。
- `IdentitySource` 枚举顺序为 Official、SelfHosted、Tailscale；`IdentitySelection` 只展示有效身份，同来源按最近登录排序，仍有效的手动置顶优先。无有效身份时 `MineScreen` 显示“未登录”。现有 `IdentitySelectionTest` 覆盖优先级、最近登录、手动覆盖、失效回退及无登录状态。
- 登录响应的 access token、Bearer 类型、过期时间、用户名和 account ID 均通过校验后，才按 `profile-<id>-password` 写入 `SecretStore`。`MineScreen` 初始隐藏密码，用户主动点击后才读当前展示身份对应的 key；Tailscale 分支不读服务器密码。密码不在 `AccountState` 或导航参数中，`PasswordDisplayResult.Saved.toString()` 脱敏，显隐状态在隐藏、身份变化和离开页面时清空。Android 应用实际注入 `KeystoreSecretStore`（Android Keystore AES-GCM，profile key 作为 GCM AAD）；Windows 桌面实际注入 `DpapiSecretStore`（当前用户 DPAPI，profile key 纳入 entropy）。以上为源码接线检查，没有调用真实加解密。
- 删除路径在远端成功、pending、普通失败或取消后进入 `NonCancellable`，逐项尝试五类本地密钥、置顶、剩余 profile 列表和选中项，再更新内存状态；取消在清理后传播。已有 commonTest 覆盖远端 timeout、单键本地删除失败、timeout 与本地失败复合诊断、pending 与本地失败、非空 A/B controls/servers 状态隔离和其它 profile 保留。新回归补上 `removeSelected()` 的取消入口；该测试尚未执行。
- 预览工程只将 Oreach `commonMain` 加入 `wasmJs` 编译源集，没有配置 `commonTest`，因此新测试不会改变 preview 源合同。当前 commonMain 文件数为45，与合同记录数量相同；但合同记录的 `AccountStore.kt` SHA-256 为 `a9d0a1c5e16ea973f7f92ad614eb4cda3e398564c3453931987dbf762068d649`，当前工作树文件为 `267c03bcbb699c7caa713eb0e9050a7391c3fb71520899e62f0d7f6b671fa979`。文件集合/摘要合同已因 Oreach 工作树差异过期；本任务不改根 preview，集成前需由 preview owner 同步合同。

## 静态验证与 hosted 状态

- Oreach 限定路径 `git diff --check`：通过，退出码0。
- `AccountStore.kt`、`AccountPasswordTest.kt`、本报告均通过 UTF-8 解码检查；无 BOM、CR 字节和行尾空白，均以 LF 结尾。`rg` 静态锚点确认删除入口为 `UNDISPATCHED`、清理处于 `NonCancellable`、取消后重抛，以及新增回归覆盖 Engine 请求、密钥/配置和状态清理。
- 预览合同静态对比：commonMain 数量45/45；新 commonTest 不属于 preview 源集；当前 `AccountStore.kt` 文件哈希与合同记录不一致。未运行 `verify_contract.py`：本机 `python3` 命令不可用，直接静态比较已确认该文件哈希不符。
- 未运行 commonTest、Gradle/Kotlin/Compose、Android/Windows 应用、Rust、媒体或应用构建。当前改动未形成新提交 SHA，旧 HEAD `7e098535ca24a7b35610494f42b936c0c611a193` 上的 hosted run 不覆盖本次工作树；commonTest 和新 SHA hosted 验收仍待完成。集成后运行 `gh workflow run shared-ui-control2.yml --ref dev2 --repo chenming0v0/Chenova-Oreach`，并确认 `shared-ui` job 在包含这些改动的 SHA 上成功。
- 本次写入路径仅为 `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt`、`Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountPasswordTest.kt` 和本报告。未改其他 task/report、根 preview、平台实现或 workflow；未提交、推送、联系或派生代理。
