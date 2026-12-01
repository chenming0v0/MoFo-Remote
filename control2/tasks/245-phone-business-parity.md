# 245：手机业务页按高保真原型接真实动作（B组）

## 授权、必读与执行环境
用户已授权持续完成、提交及子代理实施；所有指令以本任务文件持久化，压缩后重读。先完整读取control2/CLOUD-ONLY.md、UI-REQUIREMENTS.md、reports/227-prototype-parity-audit.md、reports/240-ui-real-state-and-entry.md、reports/241-ui-prototype-assets-glyphs.md、D019/D022/D023/D024。参考原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读，尤其注意事项.md、js/pages.js、assist.js、modal-auth.js、modal-route.js、modal-misc.js及对应CSS。原型视觉100%按现有设计，保留四导航和交互结构。

唯一源码写入根C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui（codex/prototype-parity-20261201）。主Chenova-Oreach原43个WIP不得动。报告写主仓control2/reports/245-phone-business-parity.md。所有shell只用fastctx on hei1491；禁止本机编译、应用运行、npm/gradle/java/cargo/adb及模拟器；可Python文件/AST/调用流夹具。不要推送、调度CI、开子代理、联系其他代理。先在本任务追加具体方案并检查源码/diff/LF，再改。

## 独占范围
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone下PhoneDevicesPage.kt、PhoneDevicePage.kt、PhoneAssistPage.kt、PhoneServersPage.kt、PhoneMinePage.kt、PhoneModals.kt及PhoneModel.kt。可新增phone/business/*.kt与commonTest/.../ui/phonebusiness/*.kt。其他范围禁止修改：PhoneShell/PhoneComponents/PhoneScanPage归主代理或其他组；theme、session/keymap、domain、integration、Gradle、平台入口、native/ABI均不改。C组并行写desktop业务/模型/shell，主代理做guide/scan/根挂载，D组session/keymap。需要共享接口补充在报告列精准签名，优先复用240合同。

## 实施目标
1. 完整完成240报告第5节B组逐文件接线。登录、登出、自建保存/信任/登录/删除、TS浏览器/Auth Key、身份置顶、三态主题、协助监听/审批、真实选线路、设备发现/连接/取消全部消费UiSnapshot与UiAction；accepted不是业务成功，等待/error按真实store状态展示。去除delay、示例凭证、固定成功toast和向投影副本写入；不要以隐藏入口代替已实现能力。
2. 设备UI key是SavedDevice.trustKey，did是真实设备ID；profile隔离；route.id原样传，不拼样例ID。连接前Discover，等候选，确认选中真实route再Connect，View保留。已连换线路仅下次生效；立即切换须先停止再确认新route。
3. 本机ID/许可只读真实hostProfile、listeningUntil；剪贴板读取真实文本，导入复用现有凭证解析/信任，不虚构协议。复制只复制实际数据。协助按已有domain的会话批准链实现，验证码/电脑扫码授权没有接口时明确能力缺失，不能模拟通过。审批入口必须可达。
4. D019主动密码查看/隐藏，切身份/登出/离页清除；不放共享快照、不记日志。TS浏览器URL用LocalUriHandler打开实际登录URL，失败可见，不计时登录。
5. 注册GuideTargetIds到页面与弹窗实际控件。新增phone.guide扩展将由主代理提供，签名@Composable fun Modifier.guide(id:String):Modifier，包io.github.chenming0v0.oreach.ui.phone；使用同包扩展即可，主代理持有PhoneGuide.kt。至少WELCOME_LOGIN、LOGIN_*、HOME_*、DEVICE_*、PICK_*、SERVERS_*、ROUTE_*、ASSIST_*、ME_*、ACCOUNT_*。重复列表只注册首个可见代表目标，避免同ID相互注销。
6. 接241精确裁切（empty .36、phoneDetail .38）、Modifier.prototypeEnter及弹层离场；读取scripts/ui/prototype-assets/README.md实际API。拆分PhoneModals长文件到business边界内，禁止产生第二套页面。版本信息使用项目实际构建信息，未有更新检查不写已最新。保留原型明确未展开功能的边界。
7. 编写有价值的Kotlin合同测试供云端，并用临时Python静态/调用流复现真实动作参数、失败不关闭/不提示成功、密码清理、route保持、复制实际数据等。不要只靠全文grep证明完成；务实，只修现实路径。核对原有能力未退化。
8. 显式暂存仅本组文件、提交UI分支（英文前缀+中文标题+详细正文），不要全量stage，不push。最终报告列SHA、路径、已实现、共享接口缺口、实际验证、后续云端场景与明确剩余项。

## B组实施方案（2026-12-01）
1. 已完整读取必读报告、决议、原型业务 JS 与对应样式；七个独占文件无原有未提交改动且均为 LF。以当前共享合同为准，保留既有页面与控件。
2. 拆分 PhoneModals 到 business 下认证、服务器、账号、线路、协助与设置组件；统一弹层退出及表单 pending/error，真实快照满足条件才结束登录。保存配置先取得实际 profile，再登录，失败保留表单。
3. 官方/自建/TS 登录退出、信任编辑、三态主题、置顶、实际复制粘贴全部走现有动作及 domain 校验；密码仅页面主动读取，导航和身份动作前清空。实施期间主代理已提供 parseScanServerCode(raw: String): ScanServerCode，组合凭证导入复用此共享解析器；手工输入继续复用 normalizeOrigin/normalizeFingerprint，未知内容明确报错。
4. 设备/协助以 SavedDevice 保留 profile，Discover 完成后选择原始 route.id，用户确认再连接；保留 View，取消调用 Stop，立即重连用 PrepareReconnect 后再确认。协助加入来源选择、监听和可达的官方/自建/TS 审批收件箱。
5. 将 guide ID 绑到实际控件，列表只绑首个代表；接 .36/.38 裁切、prototypeEnter、PrototypeModal 退出；版本读取 APP_VERSION。
6. 新增 phonebusiness 定向 Kotlin 合同测试供云端，Python token/AST/调用流与场景夹具检查失败保留、参数隔离、route保持、密码清理和真实复制；核对主仓43文件哈希，显式仅提交本组文件并交付245报告。
