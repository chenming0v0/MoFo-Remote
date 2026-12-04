# 240：高保真 UI 真实状态、动作合同与正式根入口（A组）

完整读取本任务、control2/CLOUD-ONLY.md、UI-REQUIREMENTS.md、reports/227-prototype-parity-audit.md及D019/D022/D023/D024。用户要求按照 C:/Users/HEI/Desktop/MoFo-Remote(3) 高保真原型100%还原并补齐现有实现，原型只读。已明确授权继续实施与提交。所有shell fastctx on hei1491，不开/联系子代理，不联系主代理线程；压缩后重读任务。

## 工作树与并行边界

本任务唯一源码写入根是 C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui，分支codex/prototype-parity-20261201。主代理已从Oreach dev 7d7339c建立并将43个UI WIP逐字节提交为53cd29d，可恢复原貌。主 Chenova-Oreach 中43个原件不得改。所有报告和任务写 C:/Users/HEI/Desktop/MoFo-Remote(2)/control2。

CLOUD-ONLY：禁止本机gradle/cargo/rustfmt/npm/java/javac/adb/cmake、应用、媒体、模拟器；只源码编辑、Python文件/AST/hash、Git/GitHub只读编排。不要推送/调度CI，由主代理统一处理。主代理继续解码云端；237 Android测试和239 Tailnet在主Oreach，238独立CF；241在同UI工作树但只改公共视觉/组件，绝不能越界覆盖它。

独占范围按227的A组：app/src/commonMain/.../domain/**/*.kt、App.kt；ui/phone/PhoneModel.kt、PhoneShell.kt；ui/desktop/DesktopModel.kt、DesktopApp.kt、DesktopShell.kt；androidApp/.../MainActivity.kt；desktopApp/.../DesktopWindow.kt；可新增ui/integration/*.kt。可新增定向commonTest到ui/integration子目录。不能修改B/C业务页面及弹窗文件、session/keymap/scan/guide、theme、PhoneComponents/DesktopComponents/DesktopIcons、Gradle、引擎、native解码或ABI。跨范围需在报告列调用者改动与精确接口，主代理后续B/C/D/E接线。

## 实施目标

1. 先完整理解旧OreachApp的AccountStore/ConnectionStore/TailscaleStore/MediaStore装配、生命周期与安全存储，用其真实状态给PhoneUiState/DesktopModel供数。禁止重新造一套账号/会话/测量协议，禁止用delay、Random、固定样例伪造成功。新安装没有有效身份就是未登录，样例仅显式preview注入；本机ID、设备、候选线路及延迟由实际store投影，路由ID必须保留。
2. 定义清晰、模块化的共享动作合同和两个model适配器：官方/自建/TS登录登出，profile新增/删除/选择，身份偏好，HTTPS/设备不同测量与线路选择，协助监听/批准/取消，连接/停止/真实媒体授权与统计，输入/观看模式，主题/密码主动查看/清理与平台窗口动作。应复用现有domain已实现能力；未支持的动作有明确不可用结果，不能提示虚假成功。保存原型布局与字段表达，避免几千行继续增长。
3. 接入正式Android/Windows根和shell，窗口按钮调真实平台生命周期/最小化/最大化/关闭/拖动；Android保留真实surface和MediaProjection/输入回调。root参数新增要同步自己范围内调用方；preview调用适配在报告列出。PhoneRemoteScreen/guide具体回调稍后D/E实现，先提供可用挂载契约，不伪装会话已闭环。
4. 修DesktopModel弹窗31个普通var为可观察状态（保持调用者字段兼容），让输入/下一步/等待/错误/勾选能通知Compose。PhoneSession保留Control/View模式并传给动作合同，不能丢观看语义。
5. 生命周期必须取消旧observer/连接，切身份清空密码，依旧按profile加密留存；主题复用三态持久化，初始深色。路由选择用于下一连接，当前切换必须明确重连，不保留“修改标签即画面无中断”成功文案。
6. 修改前在本任务追加具体方案，核对源码和diff/LF。编写临时Python静态/调用流夹具复现旧假成功与新实际动作映射；有价值的Kotlin合同测试供云端运行，本机不执行。不要只用全文grep作为全部证明，不降低原门槛。
7. 显式暂存自己拥有文件并提交UI分支（英文前缀+中文标题/详细正文），不push。完成报告 control2/reports/240-ui-real-state-and-entry.md：SHA、准确修改路径、实际已接功能、动作API精确签名、B/C/D/E/G调用者逐文件改动清单、云端验收项。报告必须让后续代理不需问你就能接线。

务实：以当前真实实现为准，不扩展原型明确未做的功能，不把静态验证写成运行通过。完成范围后及时交接，主代理继续各组，别无限扩大任务。

## 240 实施方案（2026-12-01，修改前记录）

1. 已核对 UI 工作树为 codex/prototype-parity-20261201，起点 53cd29d；八个入口/模型文件均为 LF，初始 Git diff 为空。保留 241 的公共视觉文件范围。
2. 在 ui/integration 拆出共享运行时、动作合同、真实状态投影和两端适配器；复用 AccountStore/ConnectionStore/TailscaleStore/ControlSessionStore/TailnetApprovalStore/MediaStore/DeviceLibrary/ThemePreferences，不增加协议。统一启动、观察、轮询和释放，旧 OreachApp 同步复用装配。
3. 模型默认空身份/空设备/空候选，实际路由 ID 保留；将旧模拟连接、测量、登录等待改为真实动作或明确不可用。保留 B/C 当前字段与方法签名，后续页面尚需替换的直接赋值/示例文案逐文件记录。桌面表单字段改 snapshot 状态。
4. 接正式 Android/Windows 根与共享运行时，保留平台媒体 surface/权限/input 路径；增加会话/引导挂载合同，观看模式在请求与输入控制全程保留。窗口按钮接真实关闭/最小化/最大化及标题栏拖动。
5. 复用三态主题持久化与 D019 密码主动读取/清空规则；身份、配置、线路选择与会话生命周期保持独立。连接中选择线路仅作用下次连接，立即切换必须显式停止后重连。
6. 临时 Python 解析/调用流夹具与定向 commonTest 校验路由标识、真实投影、观看态、旧假成功路径移除和状态字段；本机不编译或运行 Kotlin。最终检查范围/LF/diff，仅暂存本组文件提交，不 push；交付精确 API、后续 B/C/D/E/G 文件接线清单与云端验收项。

## 240 交付记录

- A组实现提交：`4dd9306a74e225e2f4dfe842a4ec3e2804bcbabf`；本组18个文件，未推送、未调度CI。
- 完整接口与B/C/D/E/G逐文件接线清单：`control2/reports/240-ui-real-state-and-entry.md`。
- Python token/调用流夹具、31个可观察字段、真实route ID链、LF/diff及主仓43文件哈希检查通过；7项commonTest已提交，Kotlin编译与运行等待统一云端验收。
- B/C仍需替换页面直接赋值和固定成功文案；D/E使用UiMounts挂完整会话/引导；主代理按报告继续集成。
