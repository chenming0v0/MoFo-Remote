# 420：父集成公共当前流控制器与输入代次闸门

状态ACTIVE，父集成独占。用户授权持续实施和temp工作树；本任务不派发、不联系运行代理。
R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。固定基线3fe448a0ac2fbef4ee32a7c67818c4ab6b8cf0a7，执行树R/.temp/agent-worktrees/oreach-420-current-controller，分支codex/current-stream-input-controller。
先读design/stream-change-v2.md尤其§4.5及11、CLOUD-ONLY、406报告与实际CurrentStream*、StreamConfigurationOwner/Store、UiInputSender/UiRemoteInputBridge/UiRuntime/UiActions和RemoteSession*调用；修改前核diff/LF。压缩后重读。

## 方案与独占范围

公共domain和UI integration/session实现：保留唯一owner/StateFlow；完整目标/attempt/选项在首次await前冻结，单笔Mutex，明确平台启用开关默认关闭。先真实status核版本/能力/身份，再pause等待在途、内部ReleaseAll、唯一change与原key轮询；只接受严格真实回执Applied。旧端Unsupported零change/零ReleaseAll。保存下次始终只改next。准备拒绝保留旧媒体；提交后超时/身份错乱/取消不得假恢复，发原media.stop并保留真实回收。
输入在事件入队时capture target/epoch，真正Engine.request前同Mutex核token；暂停推进epoch并等待原在途，resume只同目标代次且owner未停止；旧排队输入丢弃不触发通用stop。本地异常不伪造引擎status，给currentChange单独本地错误与owner完成方法。
接入明确“应用当前流”动作/进度，保留“保存下次”语义。UI只展示实际结果，不把已提交/首帧当Applied，不把配置帧率当实测。StreamChangeResult扩展时修全仓穷举调用，源兼容默认参数。
只写app公共domain、ui/integration、ui/session及相应commonTest，父根任务/报告。416独占phone/desktop/theme与ConnectionState，禁止触碰；395/411/412和396/397正在各自native/core/平台实现，先不改其路径，完工复审后父另做准确生产输入点/FFI/锁/工作流装配。

## 验证与集成

必要真实Kotlin回归源码覆盖在途等待、旧队列token、同目标resume/停止/新会话、Unsupported零副作用、freeze跨await、重复change/严格三回执/超时/取消/二次切换、saveNext隔离。本机仅Python源码/静态/mock，编译格式/Gradle/Rust/应用/浏览器/媒体/OCR全在云端；禁止clean/reset--hard/rm-rf。
UTF-8/LF，精确git add与commit --only、英文前缀专业中文正文。控制器在所有输入路径与平台观察/FFI装配完成前不启用。父完成整合后同SHA云端验收并更新根源类名单和gitlink；保留现有WIP。
