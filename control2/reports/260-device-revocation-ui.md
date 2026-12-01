# 260：设备撤销入口交付报告

日期：2026-12-01。状态：双端UI接线完成，Python静态与内存验证通过；9个commonTest及交互/资源运行验收待shared-ui云端执行。

## 提交与范围

- 源码工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`，分支 `dev`。
- 实际源码提交：`f3c2d59134f40d0b750d869f95ec4c6d9b497612`。本任务15个文件已全部包含在该提交，逐文件SHA-256与本次验证清单一致。
- 提交归属说明：本任务显式暂存15个自有文件后，共享工作树的并行提交 `f3c2d59` 将这15个文件与其 `RemoteMediaSlotTest.kt` 修改一起提交。本任务随后的限定路径提交返回无可提交修改；已核对真实提交内容，未重写共享历史。`RemoteMediaSlotTest.kt` 不属于260改动。
- 读取开始基线为 `f852fbe`，实际编辑前为 `71ee673`，Python验证时为 `c7ce90d`；期间并行任务继续提交，260文件内容保持一致。
- 已完整读取任务书、CLOUD-ONLY、245/246/252/258报告；压缩恢复后重读260。方案已在任务书追加，原型目录只读核对更多菜单和设备详情。

下列路径均相对上述源码工作树，共12个生产UI文件、3个专用测试文件：

- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiContract.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiActions.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiDeviceRevocation.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopModel.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopModals.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopPopovers.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/business/DesktopDeviceDialogs.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/business/DesktopDeviceRevocation.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneModel.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneModals.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneRouteModals.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneDeviceRevocation.kt`
- `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/revocation/RevocationFixtures.kt`
- `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/revocation/DeviceRevocationTest.kt`
- `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/revocation/DeviceRevocationModelsTest.kt`

## 实际链路

1. 桌面既有“更多→删除设备”危险菜单项调用 `DesktopModel.removeDevice`；设备详情也提供同入口。手机既有更多/设备详情进入“删除设备”。保留原型菜单、详情和弹窗体系，确认按钮使用既有危险操作颜色。
2. `UiSnapshot.deviceRevocationTarget` 仅从真实后端 `AccountState.devices/servers` 解析带长度前缀的profile+device键。要求已加载、有效登录身份、同来源/URL/accountId的可用ControlProfile、未暂停本机注册、受支持且无错误的服务器设备列表。收藏、手工目标和Tailnet不能提供资格。
3. 确认目标固定服务器公开配置、accountId、username、server instance、本机deviceId、目标deviceId及名称。确认框显示设备名、完整ID、服务器名称/URL、账号名称/ID，以及撤销注册和授权会话的影响；本机额外说明停止该来源连接/审批并暂停自动注册。
4. 只有明确点击“确认撤销”才发送 `UiAction.RevokeDevice(target, userConfirmed=true)`。运行时在 `accountGate` 内等待账号空闲并用当前时间再次解析、比较目标，然后调用已有 `AccountStore.revokeDevice(profileId, deviceId)`。
5. 等待真实AccountStore操作结束；错误保留在确认框中。远端设备需刷新后的真实列表不再包含该profile+device，本机需进入pausedProfileIds且controls/servers已清除，才返回Completed。旧列表、刷新错误或仅Accepted均不能报告删除完成；不修改hiddenDevices或收藏列表来隐藏设备。
6. 取消确认零API。pending/busy阻止重复提交；失败保留目标、错误和重试。已关闭确认框的迟到回调复用既有submit对象存活检查，不关闭后开的弹窗；成功仅关闭对应确认/详情并依据真实投影更新列表。

## 本机与会话资源核对

`AccountStore.revokeDevice` → `ControlPlaneClient.request("revoke", profileId, device_id)` → core `devices.rs::Input::Revoke`。core按profile取得活动注册，以账号token调用既有DELETE设备接口；不会把UI展示键发送为device_id。

本机分支走 `ControlPlane::revoke_self/retire`，先 `Profile.stop` 停止监听、传输、审批并撤销活动引用，再异步撤销服务器注册；现有返回为 `revoked=true, remote_revocation=pending`。AccountStore保存暂停注册、移除该profile的controls/servers。UiRuntime已有账号观察链调用 `MediaStore.updateAccount`，失去控制注册后走已有stop/retire，负责interrupt、disconnect、media.stop和平台release。新UI保留“本机注册与授权已关闭，服务器撤销处理中。”原始消息，不宣称服务器已最终完成。

其他设备分支若属于当前活动传输，同profile的core分支先 `cancel_transport`，随后调用既有撤销接口并重读设备列表。本任务未发现需要新增撤销协议或修改domain安全语义的缺口，生产改动限定在UI接线范围。

## 验证结果

- 本机运行临时 `verify_260.py`：**111项检查通过**。包括15文件Kotlin tree-sitter AST、LF、关键源码调用顺序/资格边界、确认字段、弹窗对象生命周期与现有资源链锚点，以及Python内存夹具。
- 内存夹具覆盖：两个profile相同deviceID、收藏/Tailnet/手工目标拒绝、账号/服务器实例变化、排队等待中身份过期、取消零API、重复确认、失败重试、列表未更新不能成功、迟到响应不影响新确认、本机暂停和按来源停止状态。它是Python状态复现，Kotlin和真实媒体运行仍需云端验证。
- `git diff --check` 与暂存diff检查通过；目标源码LF保持不变。提交后从Git对象读取全部15个文件，SHA-256与检查清单全部一致。
- 9个commonTest已写好：3个资格/结果/运行时测试及6个双端模型测试。其中运行时测试直接使用真实UiRuntime和AccountStore加EnginePort夹具，覆盖确认开关、profile隔离、失败重试、旧列表、本机pending及锁内到期复核。
- 临时验证脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-eea99052/scratch/verify_260.py`；结果及文件hash：`C:/Users/HEI/.fastctx/world/conversations/codex-eea99052/scratch/verify_260_result.json`。临时文件随会话清理，主要检查结论已记录于此。

## 云端待验

1. shared-ui编译并执行 `io.github.chenming0v0.oreach.ui.revocation.DeviceRevocationTest`、`DeviceRevocationModelsTest`，兼顾现有phone/desktop business测试。
2. 双端真实UI验证更多/详情入口、完整设备ID与账号显示、危险按钮视觉、取消、后端失败重试和旧确认离场后的新弹窗。
3. 云端真实注册设备验证远端撤销后的列表更新，以及本机撤销时既有连接/审批停止、媒体释放、自动注册暂停和服务器pending提示。

本任务没有启动本机编译、应用或媒体运行，没有新开/联系子代理，也没有push或触发CI。共享工作树的其他任务提交与云端编排结果不计为本任务已验证结果。
