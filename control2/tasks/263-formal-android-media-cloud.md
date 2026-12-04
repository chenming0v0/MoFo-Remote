# 263：正式 PhoneApp 远控根的云端真实双端验收入口

用户授权继续实施；252报告已全文审阅并关闭。你熟悉252正式挂载，现在本任务解决实际验收缺口：现有CloudMediaRouteActivity仍挂旧OreachApp，七轮host-pair能验证底层媒体却不能证明新的PhoneApp→PhoneRemoteScreen生命周期。请读最新252/253/258报告、CLOUD-ONLY、本任务和实际代码，压缩后重读。

唯一源码工作树 C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach（dev，已合入252与258，最新主代理71ee673修共享编译，后续HEAD会继续前进）。原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读；.local/wt/ui保留历史不要改。260代理正在commonMain的设备撤销接口/业务页；262在主仓design-preview。禁止写这些范围或联系代理。主代理修OCR/云端编译。

先写实施方案、读源码逻辑、核对LF/diff。新增正式PhoneApp的独立真实云端路径，保留现有七轮旧入口全部回归，不拿旧入口冒充正式根通过。可以在debug CloudMediaRouteActivity增加明确测试extra选择正式根（默认保留旧路径），正式分支复用MainActivity的LocalUiRemotePlatform/rememberAndroidRemotePlatform、真实AndroidMediaContent与captureControls、back处理。测试不注入假登录/批准/首帧；沿已存在临时Onexus的真实prepareProfile、注册、请求、批准和媒体。正式流程使用真实UI点击进入协助/选择来源/选线/明确请求/明确批准，保持media generation/peer/profile检查。

至少一个完整正式client/host场景接入真正host-pair cloud runner：请求/批准/真实首帧/输入回环，打开控制或键位编辑时释放输入且Surface owner存活、停止回收并第二次连接。可复用现有30秒场景的媒体/输入断言，记录evidence root=PhoneApp与实际路径，不能只在日志写根名或构造假状态。需要新UI测试选择器时优先现有公开文案/可访问语义，不修改commonMain业务文件；若无法安全完成，报告具体缺口，不绕过UI直接dispatch制造成功。

允许修改androidApp/src/debug/**的专用云端媒体入口、新androidTest媒体辅助/独立场景，以及tests/media/app/android/**的suite/验证/来源记录和media-control2.yml内host-pair场景清单；与当前253测试代码复用时保留其键盘修复和注册诊断。不得改platform生产/MainActivity/domain/native/ABI，不能改其他workflow/jobs或主代理OCR。先查实际清单，确保新用例纳入精确数量而不是放宽旧断言。云端当前71ee673运行无需取消；本轮不push、不dispatch。

本机只Python AST/文件/归档/静态/内存夹具，禁止gradle/cargo/java/npm/adb/媒体/应用/模拟器。编写临时脚本验证实际测试接线、旧七场景仍完整、真实UI门槛和失败证据，不能拿静态当通过。不要开子代理。显式stage本任务范围专业中文commit，报告control2/reports/263-formal-android-media-cloud.md记录SHA、文件、真实后续云端命令和仍缺的验证；主代理审阅后统一云端运行。


## 实施方案

已完整读取252/253/258报告、CLOUD-ONLY和本任务，追踪CloudMediaRouteActivity、CloudMediaUi、ProductionHostDeviceHarness、客户端PixelCopy输入回环、PhoneApp协助/来源/选线/批准文案与host-pair runner。独占文件当前无diff，LF检查通过；260的commonMain修改保持原样。

1. debug入口新增明确PhoneApp extra，默认继续OreachApp。正式分支复用生产平台CompositionLocal、AndroidMediaContent、captureControls和PhoneBackController；增加只读组合/输入选项证据，不替换UiMounts或业务动作。
2. 复用真实prepareProfile/注册与253键盘、超时诊断；新增正式UI辅助，通过公开文案/可访问节点点击协助、监听、来源、真实候选、连接及二次批准，保留peer/profile/role/generation核验。引导通过真实按钮关闭。
3. 新增独立formalPhoneAppCaptureInputAndRestart场景，两次均要求真实首帧、30秒PixelCopy、递增nonce帧、点击与文字回环。正式客户端打开操作面板时检查持有输入释放、原View/Surface与授权保留且继续呈现；停止通过正式UI，由host验证旧授权/采集/端口回收，再开始第二次连接。
4. host-pair清单追加第八轮，旧七轮原样保留；新case明确选择正式双端测试，精确要求两个客户端通过与每轮独立证据。runner离线验证root、实际挂载、UI路径、会话绑定、两轮回环/释放/停止；来源摘要包含测试和正式链路源码。
5. 编写临时Python AST/LF/内存与归档夹具验证真实接线、精确八轮、缺少任一正式证据必失败；不运行本机编译/媒体、不推送或调CI。显式暂存本任务文件并专业中文提交，报告SHA、准确路径行号和后续真实云端命令及未验项。
