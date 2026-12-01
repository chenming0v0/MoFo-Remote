# 260：接通已有后端的设备撤销入口

用户授权继续实施并允许子代理。任务将于252正式挂载提交完成并审阅后派发；收到派发即代表该前置已完成。主代理负责媒体/原型预览与GitHub编排，本任务仅接通现有真实设备撤销，不新增协议。

源码唯一工作树 C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach，分支dev。原型 C:/Users/HEI/Desktop/MoFo-Remote(3) 只读；历史UI分支已整合，不改 .local/wt/ui。先完整读 CLOUD-ONLY、报告245/246/252/258 与本任务，确认实际源码/diff/LF，追加实施方案再改。压缩后重读。

现状：domain/AccountStore.kt已有revokeDevice(profileId, deviceId)，旧ui/DevicesScreen.kt已有明确确认的撤销流程，但新ui/integration/UiAction与UiActions尚未暴露，DesktopModel.removeDevice仍unsupported，Phone业务报告也指出该缺口。先核对实际device profile/账号归属/状态：只给当前已登录账号可管理的真实设备开放撤销，不能拿收藏条目或Tailnet设备ID直接调用后端。UI必须保留原型更多/删除入口和视觉，点击后明确显示设备名、ID、账号来源及撤销注册的影响，用户确认后才dispatch；取消不能调用API，失败保留可重试状态，完成依真实AccountStore状态反馈，不能先隐藏列表假成功。检查本机设备撤销时已有资源/会话的domain行为，沿现有机制，不旁路。

允许修改app/src/commonMain/.../ui/integration的UiAction定义与UiActions对应dispatch、phone/desktop设备详情/更多/确认弹窗及必要model方法，新增专门commonTest；必要共享确认组件小范围允许。不得改domain生产实现、media/session/keymap、ABI、工作流、Android/Windows平台、主仓预览与其他代理文件。若现有domain缺必要安全语义，报告具体调用链，不能猜造API。

禁止本机编译或运行app/媒体/gradle/cargo/java/npm/adb，所有运行测试留云端；仅Python源码/AST/文件/内存夹具、Git可本机。编写临时验证脚本复现多profile相同deviceID、Tailnet不可撤销、确认/取消/失败重试/迟到响应，不要求无意义穷举。必要Kotlin测试供shared-ui云端。只修现实问题，不报无关理论边角。不要再开子代理，不联系其他代理，不push/调CI；明确stage自有范围并专业中文commit，报告control2/reports/260-device-revocation-ui.md记录SHA、改动文件、实际链路与待云端结果。


## 实施方案（260，2026-12-01）

已完整读取任务书、CLOUD-ONLY 与报告245/246/252/258，核对新旧UI、真实AccountStore和core撤销链。工作树dev在实施前干净，目标源码为LF，git diff --check通过；读取期间其他任务继续提交，实施前HEAD为71ee673701fd72922f9717b675285216ffd7ff57。

1. 在ui/integration增加专用撤销目标与UiAction。目标仅由有效登录身份、匹配的ControlProfile及真实ServerSnapshot设备生成；固定profile、账号、服务器实例、本机注册和设备ID，拒绝收藏回退与Tailnet。提交时持accountGate重新校验确认快照，调用已有AccountStore.revokeDevice并等待真实状态结果。
2. 桌面保留原型“更多→删除设备”危险项，设备详情补同入口；手机沿现有“更多→设备详情”进入确认。复用现有弹窗和按钮视觉，展示设备名、ID、服务器与账号、撤销注册及授权会话的影响，本机额外说明暂停自动注册。
3. 独立确认弹窗复用submit与对象离场机制，明确确认才dispatch；取消零API，pending防重复，失败保留错误与重试；成功只依据AccountStore反馈及刷新后列表/本机暂停状态，不写隐藏设备集合。
4. 本机沿core.revoke_self→Profile.stop撤销传输/审批及AccountStore清理controls→UiRuntime观察→MediaStore.updateAccount/stop释放资源，保留remote_revocation=pending的实际提示，不改domain或媒体实现。
5. 增加专门commonTest覆盖来源隔离、确认/取消、失败重试、本机状态和迟到响应；本机仅执行Python源码/AST/内存夹具、LF及Git检查。显式提交自有源码，报告记录SHA和待shared-ui云端验证项，不push或调CI。


## 交付状态（260，2026-12-01）

已完成双端真实设备撤销入口、确认/重试/迟到响应隔离、账号与注册来源复核，新增9个commonTest。本机111项Python源码/AST/内存验证通过，运行及视觉验收待shared-ui云端。实际源码提交 `f3c2d59134f40d0b750d869f95ec4c6d9b497612`；并行提交带入自有15文件，已逐文件核对与验证清单hash一致。完整链路、范围、提交归属与待验项见 `control2/reports/260-device-revocation-ui.md`。
