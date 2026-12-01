# 416：按375真实原图修复正式UI与Tailnet门控

辰林要求严格对照高保真原型、继续推进，明确授权temp工作树与子代理。本任务是375完成审图后的正式源码实施，375 owner已关闭。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，原型P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先全文读CLOUD-ONLY、reports/375-prototype-post-repair-followthrough.md全部325行、402/406报告、相关正式源及原型HTML/JS/CSS；先写R/control2/reports/416-prototype-production-gaps.md方案/owner/基线/写集/LF。固定基线dc900a0e5c7e79733f580f946cfe52a2ec3be6d4，树R/.temp/agent-worktrees/oreach-416-prototype-gaps，分支codex/prototype-production-gaps。

375精确两轮根781b489/Oreach eb4a2fc；push46746413318/artifact15545239148，PR46746428828/artifact15544812495。原图/ARIA/DTO在C:/Users/HEI/.fastctx/world/conversations/codex-c8a179ec/scratch/375-46746428828-artifact-15544812495（push对应同目录命名），截图索引在R/.temp/agent-worktrees/root-375-prototype/design-preview/qa/cloud-images-375.json。64组192原图已逐张目视，两轮PNG相同；本轮按你改动查看相关原图与P对应源码，不能只按口述猜尺寸。没有本机浏览器，图片只读看现有云端PNG。

具体待修：1 ConnectionState.canStart把Tailnet有效候选错误绑定direct_udp=false，实际点击已选路却connect0；保持源/目标/grant/过期/明确确认，不能把demo direct_udp伪造true。2 正确连接按钮在Wasm语义未暴露disabled，七项toBeDisabled失败；检查正式PhoneButton/Desktop按钮的Semantics合并与clickable顺序，修真实组件语义和行为，不改QA来跳过disabled。3 PhoneMiniButton内fillMaxSize让手机服务器名称/说明消失，参考是右侧短按钮；修手机行宽并核所有调用。4 PhoneMinePage横屏16px边距对参考居中760px/42px。5 桌面协助输入/按钮width参考320/120而当前weight/180；settings首行下移约25px；空态玻璃卡渐变/blur/saturate；设备顺序/离线图/列表行高等375逐组明确差异，按P实际规则修能复现的正式布局/样式，不改已批准业务差异D019密码显隐、D025明确审批或真实浏览器系统能力不可用。

独占写集：app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ConnectionState.kt；ui/phone/{PhoneComponents,PhoneServersPage,PhoneMinePage,PhoneDevicePage}.kt；ui/desktop/{DesktopComponents,DesktopDevicesPage,DesktopAssistPage,DesktopSettingsPage,DesktopDevicePage,DesktopConnectModals}.kt；ui/phone/business/{PhoneBusinessContract,PhoneRouteModals}.kt仅门控/disabled必要引用；ui/theme现有tokens/组件仅有具体原型样式差异才改，先在报告精确列文件。必要UI设备投影排序仅已有ui/integration/UiModelProjection.kt且只排序/显示，不碰MediaStore/UiActions/UiInputSender/CurrentStream*/engine/native/平台。相关已有commonTest类可补必要回归。根preview/QA/原型/像素阈值/manifest不可写；父集成正整合375 QA及405夹具，写集互斥。

先核dc900相对旧eb4是否已有修复，不回退370连接前设置、391路径及402重连生命周期。新增字段/类如需required_test_classes由报告给精确delta，勿改根合同。别把尚无证据的一次Auth Key不发请求认定busy竞态、添加重试或削弱断言；若静态能确定实际问题必须临时复现，否则把需要新run捕获的具体状态交报告。

临时Python脚本须从实际源码/ARIA/DTO/原图几何复现canStart false、按钮语义树/禁用行为、MiniButton占宽及各明确布局；核旧路径/所有MiniButton调用/两平台深浅和四尺寸约束。补真正Kotlin回归供云端，测试目标可用/不可用/过期Tailnet与onexus源隔离、源语义与布局不回归；模型不等于浏览器。只修现实可见问题，不能用截图存在当像素通过。交精确仍未达成的原型差异，不说视觉100。

本机只Git/GitHub读取、Python文件/hash/静态/mock及现有云端图片查看；禁Node/npm/浏览器/截图执行、Java/Gradle/Kotlin、应用/媒体/Cargo等全部编译。临时脚本放自己fastctx scratch。禁止派生/联系代理、push/dispatch/cancel、clean/reset--hard/rm-rf。精确git add/commit --only，小提交、英文前缀专业中文标题正文/注释、UTF-8/LF。父仓只指定报告不提交。交完整SHA、准确文件/原图路径/复现和修复、新旧回归、同SHA云端待验与剩余差异。压缩后重读。
