# 252：正式远控根挂载及平台画面选项

用户授权持续实现。先完整读CLOUD-ONLY、任务243/250、报告243/250/240，以及本文件；压缩后重读。唯一源码工作树C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui。原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读，按phone-session/session/keymap原型复用已交付组件。主代理正在修云端prepare，B/C在phone/desktop业务页和model/shell，G在主仓design-preview；禁止写这些范围。

你已完成243（1499e05），主代理已全文审阅并关闭该轮。250（73b1848）已实现UiInputSender真实media.input序列，98物理键映射、target/generation、观看与释放；先读实际源码，不沿用243报告里的旧占位结论。

独占可改：app/.../ui/integration/**（除与B/C任何共同文件修改先在报告说明）、新增commonTest/.../ui/remotemount/**；androidApp/.../MainActivity.kt、androidApp/.../media/**；desktopApp/.../DesktopWindow.kt、desktopApp/.../media/**；app/.../ui/session和keymap仅必要接口修正。不要改domain、native、ABI、Gradle、PhoneShell/DesktopShell/DesktopApp（并行代理），不要改主Chenova-Oreach。默认UiMounts在integration层替换为完整PhoneRemoteScreen/RemoteWindow，保留参数兼容，正式平台注入真实surface，预览可沿用兼容默认。

目标：把243根实际挂上；RemoteInputEvent正确接250输入合同，callback身份稳定，按session/mediaId/generation顺序，旧释放不串新会话；相对坐标只基于真实远端尺寸转换，无尺寸禁该能力。完善手机/Windows内容槽RemoteSurfaceOptions（编辑/弹层/失焦禁止原生输入并释放持有键，但保持画面所有者；touch/tablet/right/pinch只有真实实现才声明能力）。观看不可恢复成授权控制。能力按真实platformState投影，停止保留根直到资源释放。KeymapStorage用SecretStore持久化并完成load后构造state，失败可重试；引导已读沿现有store。真实采样缺字段传null，不拿配置冒充FPS。窗口最小化/恢复/全屏只接真实现有能力。保留冻结接口和已有真实媒体测试入口。

先追加实施方案、读源码并检查diff/LF。所有shell fastctx on hei1491；禁止本机编译/媒体/应用/adb/npm/gradle/cargo/java及模拟器，不调CI，不push，不开子代理，不联系运行代理。编写临时Python静态/内存夹具及必要Kotlin定向测试供云端；实事求是，只修真实可触发问题。显式stage本任务范围，专业中文提交，报告control2/reports/252-formal-remote-mounts.md记录SHA、接口、实际接通链路与剩余云端项。任务可完整实施，不仅审计。


## 实施方案（2026-12-01）

已全文读取本文件、CLOUD-ONLY、243/250任务与243/250/240报告，并追踪最新UiInputSender、UiRuntime、两端Surface/mapper/生命周期与冻结媒体schema。独占范围当前无已有diff，全部LF；已记录源码哈希和HEAD。B/C业务页/model/shell的在途修改保持原样；本轮integration修改仅挂载与远控桥接，不改B/C调用合同或共同业务文件。

1. 在integration层将UiMounts默认手机/桌面会话槽替换成PhoneRemoteScreen/RemoteWindow；保留UiMounts、UiSessionMount现有参数，新增可选平台CompositionLocal注入，不修改PhoneShell/DesktopShell/DesktopApp。媒体内容始终按authorization挂载，加载键位或停止等待不移除Surface。
2. 新增真实UiSnapshot→RemoteSessionInfo/Runtime/Statistics投影及稳定会话桥。按sessionId/mediaId/generation绑定，Channel单消费者顺序dispatch已有UiAction.SendInput；旧目标释放不能落入新会话。物理键用RemoteKey.name、鼠标用协议名称；相对位移只用认证offer中的实际display尺寸，缺尺寸关闭3D相对能力。反馈使用真实UiResult与媒体notice。
3. 通过平台CompositionLocal注入Android/Windows内容槽及真实窗口能力。Android保持既有三参数AndroidMediaContent兼容入口，正式入口消费options并在禁输入/失焦时释放mapper；Windows独立Surface区分宿主窗口焦点和媒体窗口焦点，禁输入只排空mapper，保持Canvas/owner。touch/right等按已实现能力分别暴露，tablet/pinch无实现保持禁用；不修改native/ABI/decoder或构建脚本。
4. 新增SecretStore KeymapStorage版本化JSON，完整Profile存取，load完成后构造KeymapState，失败可重试；加载状态期间保持画面槽稳定。操作指南使用现有SecretGuideSeenStore的REMOTE记录，写入前合并当前已读集合。观看授权永不提供恢复控制动作；配置与采样保持分离。
5. 添加commonTest/ui/remotemount定向测试，覆盖事件转换/队列与旧目标、权限和能力投影、真实尺寸、存储往返/失败、根内容槽。临时Python源码/AST/LF/文件与内存夹具复现关键路径；本机不执行Kotlin、构建或媒体。
6. 复查独占diff、显式暂存并提交UI分支，不push/调CI；报告记录SHA、准确路径行号、兼容接口、实际接通调用链、静态证据及云端待验项目。
