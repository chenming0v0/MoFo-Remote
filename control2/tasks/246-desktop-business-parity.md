# 246：桌面业务、弹窗和菜单按高保真原型接真实动作（C组）

## 授权、必读与执行环境
用户已授权持续完成、提交及子代理实施；任务全文保存在本文件，压缩后重读。先完整读取control2/CLOUD-ONLY.md、UI-REQUIREMENTS.md、reports/227-prototype-parity-audit.md、reports/240-ui-real-state-and-entry.md、reports/241-ui-prototype-assets-glyphs.md、D019/D022/D023/D024。参考C:/Users/HEI/Desktop/MoFo-Remote(3)只读，重点注意事项.md、js/desktop-*.js、modal-*.js、assist.js及CSS。

唯一源码写入根C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui（codex/prototype-parity-20261201）。主Chenova-Oreach原43个UI WIP不得动。报告主仓control2/reports/246-desktop-business-parity.md。所有shell fastctx on hei1491。禁止本机编译、应用/媒体运行、npm/gradle/java/cargo/adb、模拟器；可Python文件/AST/调用流验证。不要push、调度CI、开子代理或联系其他代理。先在本任务追加具体方案，读源码及diff/LF后修改。

## 独占范围
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop下DesktopDevicesPage.kt、DesktopDevicePage.kt、DesktopAssistPage.kt、DesktopAssistModal.kt、DesktopServersPage.kt、DesktopSettingsPage.kt、DesktopModals.kt、DesktopConnectModals.kt、DesktopPopovers.kt、DesktopModel.kt、DesktopShell.kt、DesktopApp.kt。允许新desktop/business/*.kt与commonTest/.../ui/desktopbusiness/*.kt。禁止修改DesktopGuide.kt（主代理）、DesktopRemoteWindow.kt（D）、DesktopComponents/DesktopIcons/theme（F完成供复用）、phone、domain/integration、Gradle、平台/native/ABI。

A组已完成模型/根真实装配，接口详240报告。D组仍处理远控，主代理后续接根挂载；保持UiMounts等根合同。手机B组独立并行。

## 实施目标
1. 完整完成240报告第5节C组逐文件清单。所有输入、步骤、勾选、等待/失败实时可观察。登录、TS浏览器/Auth Key、自建信任/保存/登录/删除、身份选择/登出用UiAction并观察结果。删除对投影列表副本写入和固定成功toast、示例凭证/伙伴表、计时连通，不降低原验收。
2. 真实设备用trustKey UI key和did区别，profile隔离；Discover后确认原始route.id再Connect，Control/View完整；只在媒体首帧成功呈现完成。取消Stop、重连PrepareReconnect后再确认新票据。服务器HTTPS和设备RTT分开、过期/待测准确。
3. 本机ID、监听、审批沿真实domain；剪贴板只复制实际值、粘贴真实凭证复用解析。D019主动密码显示/隐藏、关闭/切账号清除，禁止快照/日志包含密码。收藏动作ToggleFavorite真实SavedDevice。平台设置只有真实结果才显示成功；无接口明确Unavailable。
4. 按原型修普通菜单锚点：在实际触发按钮记录bounds，菜单贴触发项、视口避让、滚动/resize后更新或关闭，外点/Escape关闭；不得屏幕右下固定定位。可以在DesktopModel/Shell及业务范围新增状态/注册helper。保持窗口按钮与WindowDraggableArea实际动作。
5. 使用现有desktop.guide注册弹窗/菜单/页面目标，不改DesktopGuide；保留完整引导。主题三态持久化；真实版本来自构建信息，移除写死“已是最新”。页面保留原型尺寸/结构/图像裁切（桌面empty .36、详情 .58）。DesktopServersPage局部背景改PrototypeRouteBackground，接241公共错峰和PrototypeModal进出，阅读scripts/ui/prototype-assets/README.md准确API。拆长弹窗到business内，不再新建一套页面。
6. 按实际已实现能力把审批入口与等待/错误可达，不把UI假成功换成全部禁用。验证码、电脑码等无后端契约部分精确报告，不虚构API。
7. 临时Python调用流/状态夹具验证：输入状态、失败保留表单、真实凭证和route传参、watch禁输入、菜单边界；适当Kotlin回归供云端。本机只静态，务实报告真实问题与真实未闭环项。审查原功能未被破坏。
8. 显式只暂存本组文件，提交UI分支英文前缀+中文标题+详细正文，不push。最终报告SHA、所有路径、真实实现和API变更、静态证据、云端矩阵、主代理需要集成的准确事项。

## 实施方案（246执行补充，2026-12-01）
- 已核对工作树分支与A/F基线，读取页面、模型、共享运行时和原型布局；记录本组源文件换行与主仓UI WIP哈希，不触碰并行D/B修改。
- 将989行弹窗分为business内认证、自建档案、账号密码、选线、设备/收藏和审批模块。统一可观察busy/error，失败保留表单；只由UiResult和共享快照更新完成状态。弹窗按对象身份离场清理，立即清密码/密钥，保留PrototypeModal进出动画。
- 官方登录按真实Official profile；Tailscale等待真实loginUrl并打开浏览器、观察loggedIn；自建复用normalizeOrigin/normalizeFingerprint及JSON解析，粘贴真实公开凭证，显式核验信任后SaveProfile再对返回档案Login。检查仓内未发现独立导入凭证解析器，不另造服务端API。
- 设备、收藏、协助来源明确选择profile，trustKey仅作UI键，did用于真实查询。Discover后展示当前目标候选，明确确认原始route.id；取消Stop，重连PrepareReconnect并重新选线。媒体组件保持授权时挂载，进度覆盖层留至Streaming+firstFrame，避免等首帧才挂载造成死锁。
- 本机监听与审批接现有domain入口，通知显示真实待审批/错误；D019密码由账号弹窗独占UiPasswordState，关闭/换身份立即隐藏。主题Light/Dark/System走持久化动作；版本使用实际engine info并准确标注来源。
- 菜单用实际按钮bounds、布局测量和可测试的视口避让函数定位；滚动/缩放跟踪或关闭，外点/Escape关闭。保留guide目标，使用F组背景、裁切、错峰动效。
- Python静态AST、路由/表单/菜单边界夹具以及供云端执行的Kotlin测试；检查diff、旧演示残留、源文件换行和主WIP哈希。只提交本组文件，不push、不运行本机构建。
