# 276：接通注册、设备重命名与最近记录管理

依据 `control2/reports/270-prototype-remaining-capabilities.md` T1/C08/C09/C12。目标是把原型已有真实后端能力和本地库操作接入正式双端UI，不改Onexus/OpenAPI，也不重做260设备撤销。

## 当前基线与边界

Oreach远端`origin/dev=f3c2d59134f40d0b750d869f95ec4c6d9b497612`，本地已含Windows门禁0c381f2、文案fedc01b、Android正式根021fbf2、Windows媒体输入dfd1359；Android debug/androidTest/tests/media/app/android有272在途未提交修改，禁止改写或提交其路径。主仓媒体/浏览器工作正在并行，限定本次所有提交文件清单。先读STATE、D025、270报告、本任务、CLOUD-ONLY及相关AccountStore/DeviceLibrary/UiAction/UiProjection/Auth/Device/Assist源码，检查LF与当前diff；源码结构若与任务快照不同，以当前源码为准并记录。

严格 CLOUD-ONLY：本机仅源码、文档、Python静态/AST/内存夹具与Git。不可运行gradle、Kotlin、Java、Node、应用、adb、设备或媒体。不得改冻结ABI、OpenAPI、后端、共享窗口/Android MediaPort挂载文件。不得开嵌套代理、不得clean/reset。commit必须`git commit --only -- <完整自有路径>`。

## 必须完成

1. 注册：复用现有`BackendClient`及profile capability的`registration_mode`，在两端给出open/invite/closed真实界面；成功注册返回登录表单，不等同已登录或设备已注册。失败码/无效邀请码/重复名/网络失败保留表单并说明可恢复状态。提交/离页清除密码、邀请码；不写共享snapshot或日志。使用真实profile API，不加模拟成功。
2. 设备重命名：用现有`PATCH /v0/devices/{device_id}`、当前有效账号token，验证profile/账号与可操作设备身份。双端确认后执行；成功刷新投影、收藏/最近名称，失败留表单可重试。保持本地名称与服务端display_name来源清晰，不通过重新注册替代。
3. 最近记录：给`DeviceLibrary`增加整库清除和单条移除/忘记操作，清除`lastConnectedAt`同时保留收藏身份；再次成功连接可恢复最近记录。持久写入成功后再显示成功；存储读取/写入失败必须保留已有数据，避免错误路径覆盖整库。
4. 为纯业务规则增加有意义的commonTest，覆盖open/invite/closed与注册后未登录、失败重试/敏感字段清理、profile隔离的重命名、clear/remove后的收藏与再次连接回写、存储失败不丢库。必要时拆新commonMain业务文件，保持模块化。UI轻量复用现有模式。

范围以任务270 T1路径为基础；开始时列出互斥实际文件。T1可改AccountStore、DeviceLibrary、EngineJson、UiContract/UiActions及双端Auth/Device/Route/Library UI、DesktopAssistPage与定向commonTest；不改其余。若确需与Android MediaStore/RemoteMount等共享范围，报告给主代理，先完成不冲突部分。

## 验证与交付

先将当前方案写在报告，记录基线SHA、目录LF/diff。代码完成后按真实执行路径复核：账号profile/token来源、后端请求和响应校验、权限拒绝/失败、持久状态与刷新流程、旧UI动作回归。编写Python源码级合同/文本/身份隔离/错误分支内存复现；commonTest只提交到云端执行，不能本机跑编译。保持测试不与实现镜像，注重可复现现实错误。

写`control2/reports/276-account-device-library.md`，说明逐项完成、真实调用链、修改路径、验证证据与未完成云端项。先在Oreach子仓用`git commit --only`提交精确实现与测试；报告留在父仓，告知主代理后续按完整父仓路径提交，不要尝试跨仓提交。只提交你全部修改路径。不得推送；等待同SHA云端CI。
