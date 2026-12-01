# 276：注册、设备重命名与最近记录接线

状态：本地实现与限定路径提交完成；commonTest等待GitHub-hosted运行。依据任务 `control2/tasks/276-account-device-library.md`、D025、270报告T1/C08/C09/C12；原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)` 只读。

## 基线与互斥范围

- 任务文件记录的初始 Oreach `dev` HEAD 为 `dfd13590fd1b69ed2683a34553b7c103ceea9a35`。实施期间，272代理将八条 Android debug/androidTest/media 路径提交为 `37ff0fc6ed0906e7e4eb7a7bb10896021c7f53cd`（`test: 修复 Android 云端双端验收诊断`）；276提交 `18f0e1521a2d24c08ad4c5c51170805be4c8ece8` 以 `37ff0fc` 为父。`dfd1359` 仍是祖先。两次提交均未推送；当前相对 `origin/dev=f3c2d59134f40d0b750d869f95ec4c6d9b497612` ahead 6。
- 初始核对时 `git diff --check` 通过；`app/src/commonMain/kotlin` 共147个 Kotlin 文件、`app/src/commonTest/kotlin` 共43个 Kotlin 文件，均为LF、无CRLF/lone-CR。初始 Oreach 除272的八条Android路径外，T1计划源码无既存差异。
- 272改动已由 `37ff0fc` 精确提交；以下八条路径提交后保持干净，本次不触碰也不纳入276提交：
  - `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudMediaUi.kt`
  - `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudRegistrationDiagnostics.kt`
  - `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/FormalPhoneUi.kt`
  - `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/CloudUiScroll.kt`
  - `androidApp/src/debug/kotlin/io/github/chenming0v0/oreach/android/media/CloudMediaRouteActivity.kt`
  - `androidApp/src/debug/kotlin/io/github/chenming0v0/oreach/android/media/CloudRegistrationRequests.kt`
  - `tests/media/app/android/README.md`
  - `tests/media/app/android/cloud_pair.py`
- 不改 Android MediaPort、共享窗口、媒体挂载、冻结 ABI、OpenAPI、后端及272专属目录。源码变更限定common业务/UI与定向commonTest；已用 `git commit --only -- <26条完整路径>` 提交至Oreach，不推送。

## 实施方案

1. 在 `AccountStore` 复用 `BackendClient`：按所选profile读取 `/v0/capabilities.registration_mode`，识别 `open/invite/closed`；注册请求紧接着重新读取策略，按OpenAPI字段提交用户名、密码及仅invite模式下的 `invite_code`。校验成功账户响应，不保存token、不登录、不触发设备注册。错误码映射为可恢复中文提示。
2. 在 `AccountStore` 增加服务端设备重命名：要求显式确认、有效且匹配profile的账号身份/账号token、目标设备存在于该profile设备列表；调用既有 `PATCH /v0/devices/{device_id}` 并校验响应，更新对应profile投影。成功后同步同一 `profileId + deviceId` 的收藏/最近名称，不触及其它profile或Tailscale设备。设备名验证遵循OpenAPI Unicode字符数与UTF-8字节限制。
3. 在 `DeviceLibrary` 添加清空最近与单条忘记：只清 `lastConnectedAt`，收藏仍保留；非收藏项从库中移除。沿用“持久化成功后发布新状态”的更新顺序，存储读写失败保留内存现有库。
4. 接通手机与桌面注册、重命名、最近记录操作。注册秘密只留在页面短暂表单/动作参数中，提交即清密码和邀请码，退出/离页也清理；注册成功返回登录表单。错误保留非敏感表单字段并显示可恢复错误。
5. 扩展commonTest覆盖三种注册策略、注册成功不产生登录态、失败后可重试且秘密清理、按profile隔离的rename、最近清理/单条移除/再次连接回写、存储失败保留库。用Python源码级合同和内存夹具复核身份隔离及错误分支；commonTest仅交云端执行，本机不编译、不运行设备。
6. 复核完整diff、路径、LF与禁止范围后，精确路径提交Oreach；本报告留在父仓，由主代理后续纳入父仓提交。

## 当前源码核对

- `AccountStore.login`只处理真实 `/v0/auth/login`，已有profile token/密码入SecretStore逻辑；`BackendClient`已支持任意HTTP方法、路径、JSON body及Bearer token转发。
- 控制面设备投影按profile分组；`RemoteDevice`含profileId/deviceId/display_name。OpenAPI已有 `PATCH /v0/devices/{device_id}`，返回 `DeviceResponse`；注册已有 `POST /v0/auth/register`，201仅返回account，不自动登录或注册设备。invite字段名为 `invite_code`。
- `DeviceLibrary.update`先计算新状态、持久写入成功后才发布；写入异常只更新notice，现有设备列表保持不变。新增clear/remove沿用该事务顺序。
- 272报告 `control2/reports/272-android-pair-real-failures.md` 记录原run仍失败，修复后待新的GitHub-hosted双端运行确认。该提交和本任务commonMain/commonTest范围无路径交集。

## 实际提交路径

Oreach提交 `18f0e1521a2d24c08ad4c5c51170805be4c8ece8` 仅包含以下26条路径：

- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountState.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/DeviceLibrary.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/EngineJson.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/RegistrationDraft.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiActions.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiContract.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneModals.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneModel.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneAssistModals.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneAuthModals.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneBusinessContract.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneRouteModals.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneServerModals.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopAssistPage.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopModals.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopModel.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopPopovers.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/business/DesktopAuthDialogs.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/business/DesktopDeviceDialogs.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/business/DesktopLibraryDialogs.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/business/DesktopServerDialogs.kt`
- `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountDeviceLibraryTest.kt`
- `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/desktopbusiness/DesktopBusinessTest.kt`
- `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/integration/RegistrationDraftTest.kt`
- `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/phonebusiness/PhoneBusinessContractTest.kt`

## 验证与待云端项

- 临时静态合同与内存夹具 `C:/Users/HEI/.fastctx/world/conversations/codex-9aee825b/scratch/verify_276.py`：通过。检查真实注册/能力端点与字段、注册不登录/不持久化凭据、错误码、rename的profile/token/设备校验、收藏最近按profile隔离、存储写失败保留旧状态，以及272禁改路径。
- `git diff --check HEAD^ HEAD`：通过。26条提交文件均为LF，无CRLF/lone-CR。提交路径审计确认仅26条预定文件；Oreach工作树干净，状态 `dev...origin/dev [ahead 6]`。
- commonTest已新增/扩展定向覆盖：open/invite/closed、创建后无登录态、重复用户名失败后可重试、提交及离页清理密码/邀请码、同device_id跨profile改名隔离、Unicode设备名边界、未确认/无权限目标拒绝、收藏最近清空/单条忘记/成功连接恢复、存储读取/写入失败保留原库。
- 按 `CLOUD-ONLY.md` 未在本机运行Gradle/Kotlin/Java/应用/adb/设备；commonTest尚未执行。该Oreach提交尚未推送，需主代理纳入父仓报告、推送后等待同SHA GitHub-hosted commonTest/CI。
- 父仓报告路径：`C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/276-account-device-library.md`。此报告留在父仓工作树，由主代理后续纳入父仓提交。
