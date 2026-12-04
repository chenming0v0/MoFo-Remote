# 288：MoFo-Remote(3) 高保真原型全量对照审计

日期：2026-12-02。原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)` 全程只读。本报告是源码、已有云端运行记录和 280 图片审阅索引的只读审计；唯一写入文件为本报告。没有改产品源码、原型、截图、测试、workflow、对照合同或共享 index；没有提交、推送、编译、启动浏览器/应用或设备测试，也没有派生或联系其他代理。

## 结论

**原型全量验收未通过，不能按 100% 交付。** 当前本地候选已经包含 286 手机和 287 桌面视觉改动，但两仓候选 SHA 都没有新的同 SHA 云端预览制品。已有的 52 组三联图是在旧 Oreach/root SHA 上拍摄和审阅，全部标记为 `review-required`、`pixel_pass=false`；12 组仍缺完整三联图。旧云端交互 run 有 55 项失败，其中不少是预览测试选择器/适配器问题，主仓本地 `506f2e6` 已修复相应测试与参考适配器，但该修复尚未有新云端 run 验证。

除视觉证据过期外，已有真实差异仍需先修正或在新图中复核：成功态设备页有 DTO 设备响应却渲染空列表；signed-out 线路页的应用截图显示默认直连，而原型显示暂无线路。扫码登录、系统设置执行、远控动态统计/画质帧率配置、若干手机呈现和触控能力也还没有闭环。D019 与 D025 已明确批准的密码显隐和远程协助流程差异不计为缺陷。

## 审计基线与证据

| 项目 | 本次核对结果 |
|---|---|
| 主仓候选 | `dev` HEAD `506f2e6f14fdb3caaa35717a3cf4cb6cf94c0498`；本地比 `origin/dev=0acf092b8616b517e8f6cdcba02e3738e7107cae` ahead 6。该 HEAD 包含预览交互选择器与参考服务器行适配修复。 |
| Oreach 候选 | `dev` HEAD `2ce189ffc45efb63d8b951960b9d257000363f29`；本地比 `origin/dev=93d54089ed48891df6c08448c60d780b04923979` ahead 3。当前工作树干净。 |
| 286/287 当前 dev 状态 | 手机改动由当前 dev 提交 `9b491f5` 承载，桌面改动由 `060da74` 承载；我比较了两个当前 dev 提交与指定临时 worktree 提交的目标文件树，内容一致。原临时提交 `209aa6c`、`e092024` 本身不是当前 `dev` 的祖先；因此报告以当前 dev 内的等价改动为准。它们尚无当前候选 SHA 的云端截图验收。 |
| 触控 WIP | `.temp/agent-worktrees/oreach-278-20261202` 存在 14 条未提交源码/测试路径；它不属于 Oreach `dev=2ce189f`，不计入本次候选实现或完成率。 |
| 最新主仓视觉云端 run | Push `46665203259` attempt 1，head `0acf092b8616b517e8f6cdcba02e3738e7107cae`，结论 failure；PR run `46665217540` 同 head 也 failure。两者早于主仓 `506f2e6` 和 Oreach 当前 `2ce189f`。截至本次审计，GitHub 没有更新的主仓 prototype run。 |
| 最新 Oreach 相关云端源码 run | `46693871283` 等 Shared UI run 对应 `93d54089ed48891df6c08448c60d780b04923979`，不是当前 `2ce189f`，且不包含主仓预览截图制品。当前候选没有同 SHA 的视觉/交互证据。 |
| 280 图片制品 | run `46665203259` attempt 1、artifact `15501418043`，ZIP SHA-256 `330f93b5000982b2aaf10b4b56c136c533825073022c5986dfea8fa57e271c9a`；1484 项归档 CRC 通过，326 张索引图片 hash 与清单一致。原报告逐张审阅了 52 组三联图，即 156 张 PNG；本次重新核对了报告与 64 项 JSON 索引，没有新增打开图片（本轮新增目视图片数为 0）。 |
| 旧视觉门禁结果 | `64` 组计划中 `52` 组有完整 reference/app/difference，`12` 组不完整（8 组无图，4 组只有 app 图）。52 组均保留 `review-required`、`pixel_pass=false`；图片 hash 正确仅证明制品完整，不代表视觉通过。 |
| 旧交互门禁结果 | 148 项 Playwright 中 93 pass、55 fail。267 任务记录的失败分布：28 项桌面导航选择器、21 项 Android 原生按钮选择器、4 项参考服务器页适配器空候选异常、2 项协助对话标题精确匹配。主仓 `506f2e6` 已修改选择器、适配器和标题断言；须在新 SHA 云端 run 复验，不能把旧失败直接归因于生产 UI，也不能把静态修复视为测试通过。 |
| 原型规范 | 已读取 `MoFo-Remote(3)/注意事项.md`、`index.html`、路由与页面/交互 JS；全部账号、地址、指纹和连接数据均为演示数据，原型部分按钮明确只是 toast/stub。 |
| 既有能力审计 | 270 报告及 JSON、280 报告及 JSON、276/277/278/286/287 报告、`CLOUD-ONLY.md`、当前 `STATE.md`、`DECISIONS.md` 和 `shared-ui-contract.json` 均已复核。 |

64 组索引的可追踪结构为：4 个视口 × 2 个主题 × 2 种登录状态 × 4 个主页面。视口为手机 390×844、手机横屏 844×390、桌面 1440×900、紧凑桌面 960×640；主题为深/浅；状态为 signed-out/success；页面为 devices/assist/servers/mine。逐组文件名、SHA、尺寸和缺图状态见 [280 JSON](<C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/280-prototype-image-review.json>) 的 `groups` 数组。这个 64 组矩阵不含设备详情、登录/服务器弹窗、设置子页、扫码页、首次引导各步骤、连接失败/加载、远控控制面板和键位编辑界面，必须通过 148 项交互、111 张业务图及后续补充的状态证据覆盖，不能把 64 组误称为整个应用的所有页面。

## 全量页面、状态与行为矩阵

“已实现”指源码中存在相应真实流程；只有标成“云端通过”的同 SHA 实际结果才能关闭运行验收。演示原型的静态数据和源码夹具不算正式端运行证据。

| # | 原型页面、状态与证据 | 正式端路径/组件与现状 | 判定、复现与下一步 |
|---|---|---|---|
| 1 | 手机/桌面外壳、导航、窗口缩放和页面切换：`MoFo-Remote(3)/js/app.js:10-85`、`css/shell.css`、`css/desktop.css`。手机四导航，桌面侧栏；远控时手机横屏。 | `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneShell.kt:64-104`；`ui/desktop/DesktopShell.kt:57`；页面列为 `PhoneComponents.kt:366`、`DesktopComponents.kt:496`。 | 主框架已实现。原型 64 组仅覆盖主页面；当前候选没有任何同 SHA 页面截图，窗口 DPI、旋转、弹窗和会话外壳仍待云端复拍。 |
| 2 | 设备空态：`js/pages.js:57-72`；成功列表、在线/离线分组：`js/pages.js:37-78`；示例设备来源：`js/data.js:97-105`。 | `ui/phone/PhoneDevicesPage.kt:35-115`、`ui/desktop/DesktopDevicesPage.kt:50-160`；设备状态投影 `ui/integration/UiProjection.kt:20-31`、`ui/integration/UiModelProjection.kt:20-47`。空态额外入口/视觉和卡片已由 286 的等价改动进入当前 dev。 | **阻断差异。** 在 success 场景、两主题、手机/横屏/桌面/紧凑桌面共 8 张完整三联组中，reference 有设备，app 显示空列表；对应 demo DTO 有注册成功和带设备的 list 响应。重现于旧 run 的 `success/devices`；需追预览 fixture → 业务响应 → `UiSnapshot.account.devices` → `projectDevices()` → Phone/Desktop 模型链。修复数据投影/场景注入，不以改截图或造设备静态列表绕过。精确页面分支见 `PhoneDevicesPage.kt:35-78`、`DesktopDevicesPage.kt:50`，投影见 `UiProjection.kt:20-31`。 |
| 3 | 设备过滤、来源标签、在线/离线折叠：`js/pages.js:10-23,50-78`；顶部“在线/离线”可折叠。 | `ui/phone/PhoneModel.kt:446-447`、`PhoneDevicesPage.kt:116-147`；`ui/desktop/DesktopDevicesPage.kt:113-160`、`DesktopModel.kt:436`。 | 源码已有真实筛选/分组，不是截图矩阵里的逐状态覆盖。需在 148 交互门禁确认不同账号、过滤无结果、在线/离线及折叠后选择仍正确；当前候选同 SHA 未跑。 |
| 4 | 设备详情 online/offline/no-share/本机正在控制：`js/page-device.js:43-85,146-168`；选择连接模式与线路：`js/page-device.js:88-124`。 | `ui/phone/PhoneDevicePage.kt:43-185`、`ui/desktop/DesktopDevicePage.kt:39-237`、`ui/desktop/DesktopConnectModals.kt:88`、`ui/phone/business/PhoneRouteModals.kt:123-155`。 | 主要流程已有真实设备/线路/连接状态入口。64 张图没有设备详情页；需补同 SHA 的详情截图及 online/offline/no-share/返回/已控恢复交互，并验证不可连接状态不会发起媒体请求。 |
| 5 | 服务器页无线路/有线路、默认线路和 RTT：`js/page-servers.js:31-56,94-113`；演示每 4 秒刷新见 `js/app.js:189-199,370-375`。 | `ui/phone/PhoneServersPage.kt:36-75`、`ui/desktop/DesktopServersPage.kt:38`、`ui/integration/UiProjection.kt:33-44`、`ui/phone/PhoneModel.kt:441`、`ui/desktop/DesktopModel.kt:454-458`。 | **阻断差异待新图确认。** 旧 4 组手机/横屏 signed-out 画面中 reference 为“暂无可用线路”，app 却显示“Ornova 直连”、自动线路及测速。先查当前 Oreach 场景初始化与真实 `projectLines()`，再用新 run 判定是 app 状态投影还是 preview 注入。根仓 `506f2e6` 的 `design-preview/reference/adapter.js:10-14` 已给参考端提供 `ok=false` 服务器行，只修参考页面初始化，不会自动修正式 app 路由状态。 |
| 6 | 默认线路选择、测速、官方/自有/Tailscale 线路及服务器添加/指纹确认：`js/modal-route.js:1-128`、`js/modal-auth.js:66-115`。 | `ui/phone/PhoneRouteModals.kt`、`ui/desktop/DesktopConnectModals.kt`、`ui/desktop/DesktopServersPage.kt:38`、`domain/AccountStore.kt`、`ui/integration/UiProjection.kt:33-44`。 | 已有真实 profile、候选线路和 TLS 指纹确认流程；原型延迟值属于虚构数据，不能复用。新增/删除 profile、登录失败、证书指纹不匹配、无候选和 stale RTT 的截图/交互不在 64 三联组内，须由当前 SHA 交互/业务制品确认。 |
| 7 | 三类登录、server detail、logout、我的账号与身份切换：`js/modal-auth.js:17-64,118-154,168-245`。注册在 `js/modal-auth.js:24` 是原型 stub。 | `ui/phone/business/PhoneAuthModals.kt`、`ui/desktop/business/DesktopAuthDialogs.kt`、`ui/phone/PhoneMinePage.kt:26`、`domain/AccountStore.kt`、`ui/integration/UiActions.kt:32-35`。注册策略由 276 接通。 | 注册/设备重命名/最近记录由真实服务层支持，不能继续沿用 270 的旧“未接通”结论。该路径曾在 Oreach `93d5408` 的 Shared UI 240 项云端测试通过；当前 `2ce189f` 新视觉页面改动还没有同 SHA 复验。注册策略 open/invite/closed、失败重试和退出隔离要保留真实服务端结果。 |
| 8 | 「我的」身份显示、账号列表、密码输入：原型 `js/pages.js:80-108`、`js/modal-auth.js:131-154`；规范见 `注意事项.md:13-14,105-111`。 | `ui/phone/PhoneMinePage.kt:26`、`ui/integration/UiPasswordState.kt`、`DECISIONS.md:77-78`（D019）。 | app 默认遮蔽密码，用户主动点击后可查看；这是 D019 的明确决定，优先于原型旧规则，不算缺陷。旧截图中的官方账号名与 app 家庭演示账号名不同，仅凭图片不能判状态错误；核对测试 scenario/profile fixture，未证明错误前不改身份选择。 |
| 9 | 设备名称、详情和重命名入口：`js/page-device.js:127-144`、`js/desktop-shell.js:174`；重命名在原型中也是 stub。 | `domain/AccountStore.kt:289-315`、`ui/integration/UiActions.kt:35`、`ui/phone/business/PhoneRouteModals.kt:155`、`ui/desktop/business/DesktopDeviceDialogs.kt:50`。 | 276 已复用现有 PATCH API，按 profile/token/设备资格验证并刷新投影。已列入 93d SHA 的 Shared UI 云端覆盖；当前 SHA 未复验截图。验收需确认修改后的设备名同步到设备列表、收藏与最近，跨 profile 不串改。 |
| 10 | 协助伙伴查询、官方/转交/直连不同路线、输入验证码：`js/assist.js:47-150,185-216`。 | `ui/phone/PhoneAssistPage.kt:30-140`、`ui/desktop/DesktopAssistPage.kt:34-153`、`ui/integration/UiActions.kt`、`domain/AccountStore.kt`/会话审批流程。 | D025 批准以真实账号来源、请求和本机明确审批代替演示六位验证码，属于已批准业务差异；不要恢复假验证码。真正请求/批准、拒绝/过期、不同 profile/服务器应看同 SHA 148 项交互和云端双端结果。 |
| 11 | 本机设备 ID、允许远控、复制、最近/收藏：`js/assist.js:57-91,153-183,218-267`；原型 ID/验证码为假数据。 | `ui/phone/PhoneAssistPage.kt:81-139`、`ui/desktop/DesktopAssistPage.kt:46-95,125-177`、`domain/DeviceLibrary.kt:43-72`。276 实现清除最近、单条移除、收藏保留。 | 已有真实监听/复制/审批；最近、收藏和名称同步已实现。286/287 已调整 ID 折行，复制仍使用原值。当前 2ce 的截图未证实新排版，且横屏 844×390 旧图中协助卡片被底部导航遮挡，需复拍可滚动/小视口状态。 |
| 12 | 统一扫码入口、扫码预览后确认；服务器 QR 与电脑登录 QR：`js/scan.js:1-98`，原型说明 `注意事项.md:18-29` 明确电脑展示码页面尚未完成。 | `ui/scan/ScanScreen.kt:23-58`、`PhoneScanPage.kt:24-42`、`scan/ScanPayload.kt`、`android/scan/AndroidQrCamera.kt`。 | Android 服务器码识别/预览/确认有正式链路；手电筒/相册工具显示不可用，见 `ScanScreen.kt:57-58`、`PhoneScanPage.kt:42`；桌面扫码登录挑战与消费协议仍缺。不能把 server QR 确认冒充电脑账号授权。把扫描授权、拒绝、退出页面停相机、重扫及确认前不写入纳入云端验证。 |
| 13 | 首次引导、页面步骤、打开弹层讲解、跳过/返回/重看：`注意事项.md:31-41`、`js/guide.js:30-110,303-408`。 | `ui/guide/GuideRegistry.kt:468`、`ui/guide/GuideOverlay.kt:117-168`、`PhoneShell.kt:83`、`DesktopShell.kt`。 | 生命周期和双端真实挂载已有实现；`93d5408` 的 240 项 Shared UI 测试含 GuideLifecycle。当前候选无同 SHA 引导录屏/逐步骤图片；首次/重看、弹窗目标、目标缺失和手机远控引导必须通过新 SHA 验收。 |
| 14 | 外观、线路、常规和安全设置：`js/desktop-pages.js:17,185-220,341-345`、`js/modal-misc.js:145-153`。 | `ui/desktop/DesktopSettingsPage.kt:31-84`、`ui/phone/business/PhoneSettingsModals.kt:71-77`、`ui/desktop/DesktopModel.kt:327-333`。287 已将桌面自启/防休眠改成“未接入”状态。 | **产品能力缺口。** autostart/no-sleep 目前明确未接入；autoMeasure、autoRelay、lockAfter、mute、privacy 等控件仍保存 UI 偏好或被禁用，未形成对应系统/传输行为。要达到可用完成度需逐项接真实平台/settings port、状态回填、重启/会话结束恢复；不能为了截图把开关画成成功。系统主题为历史选择而保留的“跟随系统”与原型两选项差异需由同 SHA 图片复核。 |
| 15 | 登录/测速/连接/错误与 loading modal：`js/core.js:131-148`、`js/modal-route.js`、`js/modal-auth.js`、`js/page-device.js:156-168`。 | `UiRuntime.kt`、`UiActions.kt`、`PhoneModal`/Desktop modal、`ConnectionStore.kt:272-320` 和各页面 `notice/busy` 投影。 | 旧 148 run 的多数失败是预览测试 harness/adapter 定位问题；506f2e6 有静态修复。账号错误、离线、拒绝授权、连接超时、取消、loading 收尾是否完全符合用户可见状态仍需同 SHA 交互通过，不能只凭 selector 修复结论关闭。 |
| 16 | 远控连接中/画面/退出/后台与连接计时：`js/session.js:1-320`、`js/phone-session.js:1-175,313-372,460-569`。原型连接画面与统计是模拟。 | `domain/ConnectionStore.kt:272-320`、`ui/session/RemoteSessionScreen.kt`、`ui/integration/UiFormalRemoteMount.kt:27-85`、Android/Windows 媒体 ports。 | 正式媒体挂载和 Moonlight 解码链已集成，但旧真实媒体 run `46660930296` 基于 Oreach `71ee673` 且整体失败；其中帧数只能证明旧 SHA曾有实际解码/呈现，不是当前候选通过，也不证明 120 FPS。对当前 `2ce189f` 缺正式 Android/Windows 媒体、输入和 stop/reconnect 同 SHA 证据。 |
| 17 | 线路、画质、fps、码率、帧率/RTT/丢包统计：`js/session.js` 的控制中心与画质操作（`A['ss-line']`、`A['ss-set']`、`A['ss-bitrate']`）；手机版 `js/phone-session.js:175-313`。 | `ui/session/RemoteControlCenter.kt:266-299`、`RemoteSessionContract.kt:35-51,67-75`、`ui/integration/UiRemoteProjection.kt:49-50`。投影当前返回空 `RemoteStatistics()`，配置 action 默认 null；媒体启动配置在 `android/.../MediaState.kt:37`、`desktop/.../SharedMediaBackend.kt:81` 固定为 1280×720、30fps、8000kbps。 | **产品能力缺口。** 当前统计显示待采集，动态质量/fps/码率控件不可用；原型的 144/90/60/30 帧和自定义码率不能以 UI 状态冒充生效。媒体主线需提供真实统计采样、设备/解码器支持范围、配置 action 和远端生效回执，并以真实硬件场景验帧率；120 FPS 当前无证据。 |
| 18 | 手机触控、双指缩放、3D 指针捕获、平板多点：`js/phone-session.js:135-167,175-310`、`js/keymap.js:1-379`。 | `ui/session/RemoteSessionContract.kt:47-51`、`RemoteMediaSlot.kt:8-20`、`ui/session/RemoteSessionScreen.kt:330-357`、`android/media/AndroidRemotePlatform.kt:22`。 | 当前 dev 中 tablet/pinch capability 未启用，Android `pointerCaptured=null`，因此不能把键位设置项存在等同为运行能力。278 的实现仍在独立未提交 worktree，不计入本次 dev；完成后须经过源码审查、同 SHA 云端 instrumentation 和两指缩放后坐标命中/失焦释放验证。 |
| 19 | 手机全屏、音量、小窗/PIP、返回设备页后恢复：`js/phone-session.js:175-313,372-569`。 | 全屏在 277 已实现：`android/.../MainActivity.kt`、`AndroidMediaPort.kt:102-135`，并由 `UiActions.kt:138-140` 与 `UiFormalRemoteMount.kt:70-77` 区分本地呈现/远端输入。Android 本会话音量仍无 owner 句柄；`RemoteSessionModels.kt:186`、`RemoteOperationPanel.kt:547-549` 显示 PIP/最小化不可用。 | 全屏有代码实现，但观看态/旋转/暂停/停止/系统栏恢复仍需当前 SHA 云端证据；会话音量、应用内小窗和系统 PIP 是真实功能缺口。不能通过系统全局音量或重建 Surface 假装符合会话控制。 |
| 20 | Windows 设备列表、控制中心、媒体窗口、最小化/恢复、窗口按钮：`js/desktop-pages.js`、`js/desktop-shell.js`、`js/session.js`。 | `ui/desktop/DesktopShell.kt:57`、`DesktopRemoteWindow.kt`、`desktop/media/shared/SharedMediaSurface.kt`、`WindowsMediaPlatformPort.kt`、`DesktopInputMapper.kt`。 | 源码链存在，正式 Windows 窗口焦点/最小化/输入释放/画面资源回收仍需真实 runner 和同 SHA 远控结果。VDD runner 检查曾因测试签名策略拒绝真实设备验收；这不能由普通浏览器截图代替。 |
| 21 | 文件、终端、应用、消息等更多入口：原型 `js/pages.js:91-108`、`js/modal-misc.js:74,145`、`js/desktop-pages.js:214,271-345`；`modal-misc.js:145` 定义 stub toast。 | 正式端对应 Device/Tools 页面把未接功能返回 Unsupported 或标注不可用；如 `ui/phone/PhoneDevicePage.kt:102`、`ui/desktop/business/DesktopDeviceDialogs.kt:116`、`ui/session/RemoteOperationPanel.kt:473`。 | 对照时逐项区分 demo toast 与正式能力。原型 stub 不构成已有生产协议；正式按钮不得假成功。全应用发布范围若要求这些工具可用，应单独建立真实权限/执行/回执合同及云端测试；在产品范围明确前只列为产品缺项，不混成纯视觉问题。 |
| 22 | 主题资源、背景图、头像、glyph、磨砂/阴影/字体/动画：`index.html:7-18`、`css/tokens.css`、`css/components.css`、`css/motion.css`、`js/data.js:1-16`。 | `ui/theme/PrototypeImages.kt`、`PrototypeGlyph.kt`、`PrototypeTransitions.kt`、`PhoneComponents.kt`、`DesktopComponents.kt`；D025 主题与原型来源见 `DECISIONS.md:118-122`。 | 270 已校验三项正式图片资源与原型字节一致，Shared UI 的 `PrototypeAssetsTest` 有旧 SHA 通过证据；这不能证明排版像素一致。286/287 对手机标题/横屏边距、桌面内容列和 ID 可读性做了静态修正，必须同 SHA 重拍并比较。 |

## 已知差异和阻断项

| 优先级 | 触发状态与用户影响 | 精确位置/原型证据 | 分类与修复/验收 |
|---|---|---|---|
| P0 | success 设备场景却无设备，用户会误以为账号/注册没有设备。旧 8 组三联图在手机/横屏/桌面/紧凑桌面、深浅主题都复现。 | 原型 `MoFo-Remote(3)/js/data.js:97-105`、`js/pages.js:57-78`；app `PhoneDevicesPage.kt:35-78`、`DesktopDevicesPage.kt:50`、`UiProjection.kt:20-31`、`UiModelProjection.kt:20-47`；三联图路径见 280 报告第 13、57、61、68、75、82、88、94、100、106 行索引。 | 产品数据映射/预览 fixture blocker，不能作为纯视觉差异。用真实带设备响应复现并核对 `account.devices` 进入投影；之后在新 SHA 重跑 success/devices 全 8 组与设备列表交互。 |
| P0 | signed-out 时应用显示 Ornova 直连及自动测速，和无登录/无可用线路状态不符，会误导用户认为有线路可拨号。旧手机/横屏两主题共 4 组复现。 | 原型 `MoFo-Remote(3)/js/page-servers.js:31-56,94-110`；正式 `PhoneServersPage.kt:36-75`、`UiProjection.kt:33-44`、`PhoneModel.kt:441`。预览参考 adapter 当前本地修正在 `design-preview/reference/adapter.js:10-14`，只生成禁用服务器行。 | 核对正式端 scenario/profile/route 初始化和 app 侧数据后，以新云端图确定是否仍有该差异；将登录线路状态与默认 route 投影修到无登录时“暂无可用线路”，除非实际登录源确实提供可用候选。桌面/紧凑服务器 8 组无图，不能外推。 |
| P1 | 设置页对用户显示设置能改变偏好，但多项没有系统/远端行为；尤其自动测速、自动中继、结束锁屏、被控静音、防窥。 | 原型 `MoFo-Remote(3)/js/desktop-pages.js:17,185-220,341-345`；正式 `DesktopSettingsPage.kt:48-84`、`DesktopModel.kt:327-333`、`PhoneSettingsModals.kt:71-77`、`RemoteControlCenter.kt:340-347`。 | 分别实现并确认真实平台接口、状态回填和会话结束恢复；缺接口的开关继续明确不可用。不能把原型 localStorage 的 toggle 当生产实现。 |
| P1 | 远控统计与质量/FPS/码率设置缺少数据或作用于真实会话；用户看不到真实 FPS，也不能确认设置生效。 | 原型 `MoFo-Remote(3)/js/session.js` 控制中心/码率动作及 `js/phone-session.js:91-99,175-310`；正式 `UiRemoteProjection.kt:49-50`、`RemoteControlCenter.kt:267-299`、`RemoteSessionContract.kt:35-51,67-75`。 | 媒体 owner 提供真实采样和配置响应；验证 120 FPS 必须用硬件解码/呈现的同一 session 指标，保留缺值为待采集。当前任何本机静态结果都不能关闭该项。 |
| P1 | 手机 pinch、pointer capture/3D 与 tablet 多点没有在当前 dev 中启用；设置字段存在会造成“选项存在但无效果”的体验。 | 原型 `MoFo-Remote(3)/js/phone-session.js:135-167`、`js/keymap.js`；正式 `RemoteSessionContract.kt:47-51`、`RemoteMediaSlot.kt:8-20`、`AndroidRemotePlatform.kt:22`。 | 当前 278 工作树不计入 dev。审查整合后运行 Android 云端 instrumentation，验证缩放坐标、双指动作、第三指/取消、捕获失败/恢复及按键释放。 |
| P1 | Android 本地音量、手机小窗/PIP仍不可用；全屏仅有代码改动，没有本候选云端生命周期证据。 | 原型 `MoFo-Remote(3)/js/phone-session.js:175-313,372-569`；正式 `RemoteSessionModels.kt:186`、`RemoteOperationPanel.kt:547-549`、`UiFormalRemoteMount.kt:70-77`、`AndroidMediaPort.kt:102-135`。 | 音量需要与当前媒体 session 绑定的 AudioOutput owner，PIP 需要同 Surface 生命周期的进入/恢复合同。先完成真实能力，后跑观看/控制、暂停、旋转、后台恢复、stop/reconnect 云端场景。 |
| P2 | 286/287 修复后的排版可能还有小视口溢出、底部遮挡、字体/磨砂/间距差异；旧图无法验证新版本效果。 | 280 旧差异见报告第 57-107 行；手机 286 提交树现由 `9b491f5` 承载，桌面 287 提交树现由 `060da74` 承载。 | 先对 64 组同尺寸重拍，再按原门槛复审。重点复核 844×390 协助卡片滚动、390px 标题 pill、横屏边距、908dp 桌面列宽/820dp 内容、长 ID 折行和 dark/light 对比。 |
| P2 | 电脑快速登录扫码尚无桌面挑战/确认/消费闭环；手机相册/闪光灯工具不可用。 | 原型 `MoFo-Remote(3)/注意事项.md:18-29`、`js/scan.js:31-98`；正式 `ScanScreen.kt:23-58`、`PhoneScanPage.kt:42`、`ScanPayload.kt`。 | 桌面扫码需一次性 challenge、手机解析预览/用户确认、过期/重复消费拒绝；工具按钮须接真实功能或保持明确不可用。原型明确电脑展示码未做，不能把其假码页面列成已实现功能。 |
| 已批准差异 | 协助从验证码改为明确批准；密码默认遮蔽并由用户主动查看；身份来源顺序按 D019/D025。 | `DECISIONS.md:77-78,118-122`；原型旧规则 `MoFo-Remote(3)/注意事项.md:13-14,95-103`。 | 按当前已批准合同验收；这些差异不得被视觉“完全照抄原型”回退。 |

## 100% 完成定义与当前完成率

100% 表示**同一候选 root SHA 和 Oreach 来源 SHA**满足所有以下条件：

1. 保持 148 项交互、111 张业务截图、64 组三联图门槛，不减少必需测试类、场景、图片、尺寸、哈希或像素标准；148 项全部通过且 0 failure/error/skip，111 张业务图全部产出并经 manifest/hash 校验，64 组每组均有 reference/app/difference 三张原图并完成逐组目视和 pixel gate。
2. 每个图片、测试 XML/日志和包内 source manifest 都能绑定到相同 run、attempt、root head SHA、gitlink/Oreach 来源 SHA；Oreach 共享源码与锁定 UI 合同逐字节一致；新视觉图不得引用旧 `0acf092` 或 `f3c2d59` 的来源冒充新版本。
3. 全量矩阵内的页面、登录/未登录、空/有数据、加载/错误、设置、协助、设备、服务器、扫码、首次/重看引导、手机横竖屏、桌面/紧凑视口、深浅主题和远控会话交互均由真实正式状态驱动。列表数据、身份和线路要与业务响应一致；可见控件必须真正工作，或按已批准范围明确禁用。真实 Android/Windows 专属动作由 GitHub-hosted 测试验证。
4. 280 的阻断差异全部复现并修复或经新证据确认是旧预览注入问题；286/287 修正后的原图逐组确认；所有有影响的差异都有文件/行号、复现状态与修复/验收记录。D019/D025 已批准行为作为比较基线。

按“当前候选 SHA 的有效验收证据”计算，不拿源码行数或旧 run 冒充通过：

`完成率 = min(同 SHA 通过交互数 / 148， 同 SHA 通过业务图数 / 111， 同 SHA 通过三联组数 / 64， 功能矩阵通过值)`。

`功能矩阵通过值`仅当矩阵中所有必需真实行为完成并有相应证据时为 1，否则为 0。当前主仓候选 `506f2e6`、Oreach 候选 `2ce189f` 没有同 SHA prototype run/artifact；因此本次严格最终验收为 **0%**（148/111/64 三个当前 SHA 分子均为 0，功能矩阵仍有 P0/P1 缺口）。这是最终验收证据完成率，不表示已写代码为零。

历史进度单列，避免错误混算：旧 `46665203259` 的 148 项为 93/148 pass、55 fail（62.8% 旧 SHA 执行通过率）；旧 64 组三联组已有 52/64 完整图片并完成人工审阅（81.25% 旧 SHA 审阅覆盖率），但 52 组全部 pixel_pass=false，故旧 SHA 视觉通过数为 0/64；当前候选的 111 张业务截图通过数为 0/111。旧 ZIP 中 326 张图的 hash 完整不改变这些结论。

## 下一步优先级

1. 先解决 P0 设备列表投影和 signed-out 线路状态，再按当前主仓 `506f2e6` + Oreach `2ce189f` 的准确 source SHA 运行完整云端 prototype workflow。保留 148/111/64 原门槛，并检查 240 项共享 UI、生产平台、Android/Windows 媒体和错误路径的相应终态。
2. 下载并核验新 run 的 run/attempt/head/Oreach SHA、artifact digest、归档 CRC、图片 manifest/hash；确保 64 组三联图和 111 业务图都来自同次候选。补齐 12 组缺图，再人工复审全部 64 组，而不是只复拍旧有 52 组。
3. 基于新截图复核 286/287 的手机/桌面修复及协助竖向滚动、signed-out 线路投影和成功态设备数据。测试失败若定位在 reference adapter、选择器或正式产品代码，要分别归类，不能放宽断言。
4. 同时按 P1 独立补齐设置真实执行、统计/质量帧率/码率、手机音量/PIP、扫码登录和触控任务；每个工作仍先有持久化任务书，并把产品改动与浏览器视觉修复分开验收。
5. 只有所有功能矩阵项、148/148、111/111、64/64 和来源/hash/pixel 门槛在同候选 SHA 满足后，才把完成率更新为 100%。

## 本次审计核验

- 读取任务 288 指定文件及全部只读源路径，检查主仓/Oreach HEAD、`origin/dev`、286/287 指定 worktree 与 278 独立工作区状态；只读查询 GitHub Actions 最近 run/attempt。
- 读取 280 JSON 全部 64 组状态，确认 52 完整、12 pending；核对 run/artifact 来源和旧报告的图像 hash/CRC 结果。原始图片的 156 张逐图审阅记数继承 280，本轮未新增图片视图。
- 比较 286/287 worktree 提交与当前 `dev` 对应提交的目标文件树，确认当前 dev 已含等价改动；未把独立 worktree commit ancestry 当作集成证据。
- 使用只读 Git、`rg`、`fastctx view` 和 GitHub run metadata 检查。未本机运行浏览器、Playwright、Gradle、Kotlin、Java、Android、Windows 媒体或编译命令，遵守 `control2/CLOUD-ONLY.md`。
