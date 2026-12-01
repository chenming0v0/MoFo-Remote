# 279：平板多点触控端到端能力评估

## 先行方案与文件所有权

日期：2026-12-02。依据任务279、最新 STATE、CLOUD-ONLY、报告270的 T3/C01，以及 DECISIONS D007/D025。

1. 先核对278已审阅整合与当前 dev，记录共享工作区和并行任务的路径范围；在指定新 Oreach worktree 审查冻结输入合同、Android client/host、Windows host 与 Onexus/Ornova 传输。
2. 区分 pointer ID、有序事件和多指保持状态的表达能力，与同一采样批次边界、实际平台注入、系统接收证据。只有当前合同及实现满足任务门槛，才进入产品接入；不足则交付精确 no-go 与 ABI/host 后续任务草案。
3. 以 Python 静态解析及内存事件序列检查 ID、指间隔离、同时活动状态与释放顺序；不把内存模型或 accepted_count 当成远端 OS 执行证据。
4. 交付前复核 LF、限定路径 diff、冻结文件及源码工作树状态。报告单独限定路径提交，不推送；云端编译和运行由主代理统一安排。

唯一 Oreach 工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-279-20261202`，分支 `codex/oreach-android-tablet-touch`。创建时最新 `dev` 为 `c9a966a562b96baf2f4cf9802bc492d61c7203df`，工作树干净。初读 `dev=5de3ddb`；创建前主代理整合了携票 STUN、其重复导入修正及 Windows 解码统计，实际基线按创建时最新 HEAD 固定。这些增量未改变 touch DTO、冻结 ABI、Android 输入或两端 host 注入。

278源提交 `240fc36eb9bf92ec022015bb503b4773c25dbbf1` 已作为 `5de3ddbfe104904f236e14eec0771c2c59b6a52d` 整合，两个提交的 stable patch-id 均为 `e50a4f1b824b83ff7a0ce3274c8c10c1dc4e10fd`；STATE 明确记录278已审阅整合。新基线包含该提交。

本任务写入所有权仅为父仓 `control2/reports/279-android-tablet-touch.md`；临时脚本和下载的上游源码在 fastctx scratch。产品源码、冻结 ABI、C 结构布局、锁文件、vendor 不写入。后续任务草案收录于本报告，不占用其他任务编号。

初读父仓 HEAD 为 `506f2e6f14fdb3caaa35717a3cf4cb6cf94c0498`，有多项既存暂存/未暂存/未跟踪文件（含 Oreach/Ornova gitlink、STATE、276–293相关任务/报告及 design-preview 合同）；Oreach主 checkout 干净。当前并行291负责设备投影，292负责Windows OCR证据，293负责Android host-pair测试取证；本报告路径独占，且不修改它们的源码/测试/报告。未联系或派生其他代理。

## 结论：当前双端多指接入 NO-GO

279能力评估完成，C01平板多点触控功能仍未完成。当前基线不能满足 Android 客户端分别控制 Android/Windows host、两个以上独立触点同时保持按下并被系统真实接收的门槛。本任务只交付报告和后续任务草案，不开启 tabletMode，不提交产品代码。

冻结 v1 **已有触点 ID、触摸动作和有序事件，能表达多个触点同时活动的增量序列**。确定阻断在当前执行端：Android native 拒绝非零 ID，JNI不传 ID，Kotlin只维护一个 stroke；Windows产品能力固定 `touch=false`，受控 Sunshine 配置关闭 native touch。另有合同缺口：有序整批入队不等于原始 MotionEvent 采样批次到远端的原子注入；v1没有最大触点数和逐触点生命周期能力协商。

因此不能将本结论写成“没有 touch 协议”，也不能由有 `pointer_id` 推导双端已支持。现有 C ABI 通过 JSON bytes 传入输入请求，现有字段未显示出必须修改 C 结构布局的理由。下文提出版本化语义设计任务，由主代理和合同 owner 审阅后确定是否需要新 schema/入口；279不修改冻结内容。

## 源码证据索引

下表所有 Oreach 路径均相对于唯一隔离基线 [oreach-279-20261202](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-279-20261202>)；行号对应 `c9a966a`。跨仓和上游引用另外标明。

| 项目 | 精确源码位置 | 实际行为与判断 |
|---|---|---|
| 触点 ID、动作 | `engine/media-api/src/input.rs:25`、`:66` | `pointer_id: u32`；Down/Up/Move/Cancel/CancelAll/Hover/HoverLeave已存在。 |
| 输入批次 | `engine/media-api/src/input.rs:80`；`contracts/media-v1.md:116` | `media_id/generation/events`，每批1–32项；整批预校验、全部接受或拒绝。 |
| 字段验证 | `engine/media-api/src/validation.rs:189`；`engine/media-client/native/input.c:11` | 检查批长、坐标、动作、代次及能力；没有多指状态机或同一采样帧合同。 |
| C入口 | `engine/native/include/oreach_media_v1.h:454` | `oreach_media_client_input_v1(handle, request_json, accepted_count, error)`；JSON封装，不存在按触点固定的 C payload 布局。 |
| 管理器接受 | `engine/core/src/media_manager/requests.rs:123` | 认证租约、generation、客户端角色、路由和Surface有效后提交；校验 accepted_count 等于批长。 |
| Android客户端 | `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/client/ClientInputMapper.kt:93`、`:111` | 用 `getPointerId(index)` 编码；down登记ID，move按ID过滤，up只移除对应ID。现有直接触摸分支已有多指编码。 |
| 原生发送和回退 | `engine/media-client/native/input.c:60`、`:72` | `touch=true` 且上游feature有效才逐事件调用 `LiSendTouchEvent`；否则退化为一个鼠标，另一个ID在首指活动时被忽略。 |
| Android native注入 | `engine/host/android/native/input_android.cpp:6`、`:35`、`:48` | `pointerId!=0`直接报告unsupported；接受0时只传kind/x/y/action；`get_capabilities()`返回0。 |
| Android JNI/壳 | `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/HostCaptureBridge.kt:161` | `input(mediaId, epoch, kind, x, y, action, text)`不含pointer ID或contact列表。 |
| Android无障碍执行 | `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/AccessibilityInputBridge.kt:22`、`:95`、`:145`、`:175` | Event无ID；单一pressed/x/y/stroke，每次Builder仅addStroke一次；`touch=false`。不能同时维护两个触点。 |
| Windows能力及配置 | `engine/host/windows/src/lib.rs:25`；`engine/host/windows/src/config.rs:132` | `input_capabilities`固定`touch=false`；生成`native_pen_touch = disabled`。 |
| Windows能力发布 | `engine/host/windows/src/worker.rs:194`、`:479` | 普通能力和准备完成后的offer都使用上述函数，均未发布多点能力。 |
| 正式平板入口 | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiFormalRemoteMount.kt:80`；`androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaContent.kt:53` | tabletModeAvailable=false；Android内容只消费touchMode/pinch等选项，没有独立tablet输入模式。 |
| 278画面缩放所有权 | `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/client/AndroidMediaView.kt:135`、`:151` | 本地pinch开启后第二指接管画面，先ReleaseAll；不能同时记为远端双指发送。 |

### 冻结输入合同与“同时”的精确含义

- ID 3 down → ID 9 down → 两个ID各自move → ID 3 up → ID 9继续move → ID 9 up，是合法的重叠多指状态序列。逐触点增量消息可以用于真正多点；关键是接收端保留整个活动触点集合，而非每次制造独立的单指tap/drag。
- 客户端一个 ACTION_MOVE 可生成同一JSON批次内的两条move。`input.c:81`逐条发送后，`[[move3, move9]]`与`[[move3], [move9]]`在触点消息层不可区分。原始eventTime/downTime、动作索引及同一采样边界没有继续传递；host不能凭这条链重建原始MotionEvent帧边界。Android客户端的actionIndex只用于选择稳定ID，这一步已有实现。
- `contracts/media-v1.md:116`保证整批接受和本地事件顺序；`:129`明确accepted_count不证明远端OS执行。`InputCapabilities`（`engine/media-api/src/capabilities.rs:38`）只有touch布尔值，没有最大并发数、持续接触、独立取消或采样帧能力。`touch=true`并未单独协商“两指以上”的上限与行为。
- 原始采样批次不能保留，不独立证明“重叠多指绝对不可实现”；当前两端host没有兑现多指已经足以判定NO-GO。后续合同任务需要明确是保留增量多指语义，还是要求原始采样帧完整保留，不能在279自行把整批入队解释成原子OS注入。

### Android host 的具体缺口

1. `touch_update`只接受ID 0。Android pointer ID属于设备手势生命周期，单指也不应被假定总为0；只去掉该判断仍无效，因为JNI签名`(JJIDDI[B)Z`和Kotlin Event均没有ID。
2. 单一`pressed/stroke/x/y`状态无法表示A保持按下时B按下、A单独抬起后B继续移动。第二个down会被`if (pressed)`忽略；move/up只能作用于唯一stroke。
3. API26+现有实现用`continueStroke`延续一条stroke；API24–25在up时提交整段Path，最长1500ms自动收尾。这两条现行路径都没有多stroke调度。后续须验证公开无障碍API可实际维持的并发与生命周期，不能把非实时轨迹回放宣传为实时多点。
4. 实际能力来自 `HostCaptureBridge.kt:127` 调用 `AccessibilityInputBridge.capabilities()`，其中touch恒为false。`engine/host/android/src/host.rs:255`只是原生能力读取失败后的false回退，不能拿它替代实际执行端证据。
5. `config_android.cpp:36`已设置native_pen_touch=true，但`input_android.cpp:48`的共享pen/touch feature仍为0；同时pen明确unsupported。后续须审查上游共用feature位与Oreach独立能力声明的关系，不能只翻转这一位。
6. 现有几何门控以 `DisplayInputGeometry.kt:11` 和实际捕获准备为准；旧integration文档中“所有API34输入均关闭”的说法不适用于当前源码。多指接入须沿用真实捕获范围/旋转判断。

### Windows host：有可复用上游实现，产品路径尚未启用

锁定 Sunshine revision 为 `738edb646494753fed1a4e4155389ae8e6e11fba`，libvirtualhid revision 为 `dd8153df338c6fb399ea4a048fa97b4c536f12a0`，由 `third_party/media/upstreams.lock.json`确定。

- [Sunshine虚拟输入实现](https://github.com/LizardByte/Sunshine/blob/738edb646494753fed1a4e4155389ae8e6e11fba/src/platform/virtualhid_input.cpp#L971)按ID调用place/release/cancel并维护active_touches；cancel_all清理所有接触。Windows [能力探测](https://github.com/LizardByte/Sunshine/blob/738edb646494753fed1a4e4155389ae8e6e11fba/src/platform/windows/input.cpp#L1330)受native_pen_touch开关约束，并检查运行时touchscreen/pen支持。
- 锁定 [libvirtualhid WindowsTouchscreen](https://github.com/LizardByte/libvirtualhid/blob/dd8153df338c6fb399ea4a048fa97b4c536f12a0/src/platform/windows/windows_backend.cpp#L2654)创建系统synthetic pointer设备；按contact ID保留槽位，逐点更新后把整个活动contact数组交给注入API（`:2861`）；释放一指后压缩槽位时保留其他ID。具备重叠触点实现基础，仍需运行时创建、注入失败及真实窗口接收验证。
- `scripts/media/patches/libvirtualhid-mit-input.patch:52`改用windows-sendinput后端并去除驱动依赖，但保留`supports_touchscreen = synthetic_pointer_available(...)`。`engine/host/windows/CMakeLists.txt:20`关闭驱动/broker产物，**不能据此认定Windows缺少系统触摸注入**，也没有证据要求先引入驱动。
- 当前确定的产品阻断是`touch=false`与`native_pen_touch=disabled`。解除时必须基于真实设备创建/注入能力，正确报告失败，并取得两点同时态及全释放的Windows窗口证据。只改两个布尔值不足以通过任务验收。

上述上游只下载固定SHA的相关源码到scratch供只读分析，未构建、安装、执行或修改vendor。

## Onexus/Ornova与输入传输

只读核对 Onexus `76209326b6fea38a13630ea4af0454fd004111ef`、Ornova `1c2c613f3a61eea277e22368598407875ee8a011`，两者工作树干净。

- Onexus [sessions.rs](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/api/sessions.rs:81>)处理media_session授权/候选，[media_lease.rs](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/api/media_lease.rs:27>)维护已批准双方的租约与撤销。`server/src/api/input.rs`是HTTP JSON校验辅助，不能误认成远控触摸注入服务。
- Oreach `engine/core/src/media_connection.rs:17`将已认证media route交给媒体管理器，`engine/core/src/media_manager/requests.rs:123`接收本地media.input；`engine/media-client/native/input.c:62`调用Moonlight输入接口。
- 固定 [Moonlight InputStream.c](https://github.com/moonlight-stream/moonlight-common-c/blob/b618ef257573b49d779ed8bf47ff1f46deca7154/src/InputStream.c#L1418)在CTRL_CHANNEL_TOUCH发送单触点消息，保留pointerId；move/hover允许被更新覆盖，down/up等状态变更使用可靠ENet标志。消息没有Oreach原始批次ID或MotionEvent时间。
- Oreach `engine/media-transport/src/udp_proxy.rs:87`、`:187`只将原始GameStream UDP按wire_media_id/channel封装转发。Ornova [media.rs:122](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/transport/media.rs:122>)保留DATAGRAM包边界，允许标准栈丢包；[media_driver.rs:79](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/transport/media_driver.rs:79>)交给Quinn发送。UDP包边界不是触摸采样批次边界，QUIC DATAGRAM也不额外提供全局触点排序保证；输入的可靠/顺序语义继续由上游输入通道负责。

当前缺口不在Onexus缺一个touch API，也不能靠Ornova转发更多包修复Android JNI丢ID。后续优先补输入合同与host，不另造一条后端HTTP触摸通道。

## 定向验证与结果

临时脚本：[279_touch_abi_fixture.py](<C:/Users/HEI/.fastctx/world/conversations/codex-d11d19db/scratch/279_touch_abi_fixture.py>)；SHA256 `a7340a7c84f406363e9c67fc91d4c3dd5d3a34b113dfc69d3f656d2882e16668`。结果：[279-touch-fixture-result.txt](<C:/Users/HEI/.fastctx/world/conversations/codex-d11d19db/scratch/279-touch-fixture-result.txt>)；源码hash清单：[279-source-evidence.json](<C:/Users/HEI/.fastctx/world/conversations/codex-d11d19db/scratch/279-source-evidence.json>)。这些为临时审查材料，不属于产品提交。

执行方式：`python <上述脚本绝对路径> C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-279-20261202`（命令行路径需引用空格/括号）。检查包括源码/JSON schema锚点和依照客户端分支写的内存模型；没有运行Kotlin/C++/Rust或远端OS注入。

| 验证 | 关键输入与断言 | 结果 |
|---|---|---|
| ID与顺序 | ID3、9交叠down/move/up/cancel，JSON往返不改次序；活动集合曾同时包含3、9，最终为空 | 通过 |
| pointer index变化 | MOVE数组从`[3,9]`变为`[9,3]`，ID9坐标仍属于9；抬起索引1的ID3后，索引0的ID9继续移动 | 内存模型通过 |
| 指间独立与释放 | 单独up一个ID不移除另一个；取消、失焦、几何变化、Surface替换模型均发ReleaseAll，重复释放不重复发送 | 内存模型通过；源入口已对应 |
| generation与ID复用 | `(media=7,generation=3)`先释放，再切换generation=4并复用ID9 | 内存模型通过 |
| 批次边界缺失 | 同批`[move3,move9]`与分成两批的同序列，进入逐事件发送后完全相同 | 缺口复现 |
| Android host | ID3/9均被native拒绝；ID0/9只有0通过。去掉ID后两个同坐标事件的JNI投影相同 | 阻断复现 |
| Windows门控 | 固定touch=false/native_pen_touch disabled；MIT补丁仍保留synthetic pointer能力 | 静态核对通过 |

客户端释放对应：`ClientInputMapper.kt:51`、`:55`、`:62`、`:76`、`:108`；Surface销毁/移除/失焦对应`AndroidMediaView.kt:127`、`:270`、`:290`。它们证明发送与清理入口存在；当前host不能据此宣称“全部远端pointer已经真实释放”。

首轮临时脚本误要求合同正文出现函数名`LiSendTouchEvent`，实际函数名在实现中；修正该脚本断言后全部检查通过，产品源码未变。审查的18个Oreach文件均为LF，隔离worktree无diff，`git diff --check HEAD`通过。新报告也以LF保存，提交前再次检查。

本机只做源码/文档、静态解析、Python内存模型和Git操作；未运行Gradle/Java/ADB/模拟器、Android/Windows应用或媒体，未推送/dispatch。本次没有双指真实设备证据；按任务进入no-go分支，不用静态结果关闭D007/C01。

## 后续任务草案（交主代理审阅排期）

以下是可独立分派的任务草案，未在279实施。顺序为A合同决策 → B/C平台注入 → D客户端接线与双目标验收。每项从届时最新dev建立独立`.temp` worktree，先记录方案/owner/LF与diff，限定路径提交；主代理统一整合和云端执行。

### A：多指输入合同与新版本ABI设计

目标：在保留现有v1事件与既有输入验收的前提下，冻结可核验的多指生命周期和能力语义。owner为媒体合同/输入负责人；审查范围`contracts/media-v1.md`、`engine/media-api/src/{input,capabilities,validation}.rs`、schema及生成工具、`engine/native/include/oreach_media_v1.h`、`engine/media-client/native/input.c`和上游输入映射。第一阶段只提交设计/RFC与测试向量，不直接解冻代码。

交付要求：

1. 明确定义同一会话/代次内的ID作用域、DOWN/POINTER_DOWN/MOVE/POINTER_UP/UP/CANCEL语义；新指加入后旧指保持，抬一指后剩余指继续，ID复用仅在先前生命周期结束后；取消/失焦/旋转/Surface替换/重连必须释放全部旧指，拒绝旧代次事件。
2. 能力区分原生多指与鼠标回退，声明最大同时触点数（至少2）、支持的持续/逐指取消方式及适用OS/API/捕获范围；touch布尔值不能单独作为多指验收条件。
3. 明确增量事件是否满足目标。若要求保留同一采样帧，提出版本化请求（候选名`TouchFrameV2`，尚未冻结）：会话/代次、单调序号、采样时间和几何版本、完整contact状态或明确changed/active集合、帧结束/取消语义。给出顺序、丢包/合并、拥塞、部分失败与重连处理，不得假定现有JSON批次能自动穿过LiSendTouchEvent。
4. 给出兼容矩阵：v1↔v1保持既有输入；新端遇到不支持的新能力时禁用tablet并报告unsupported，普通鼠标模式仍按旧合同工作；不得静默将多点请求降成一个鼠标后标记成功。
5. 说明公共JSON schema、私有Android JNI与公共C ABI各自需变更的部分。新语义不必然要求改C布局；若新增入口需独立版本/协商，不在v1结构尾部直接追加字段。涉及D025冻结media-client或上游格式的修改先交主代理及owner审阅。
6. 设计验收必须含ID重排、双指重叠/独立抬起、逐指cancel/cancel_all、输入队列拥塞与全部释放、断线/代次更换、受控端异步拒绝，以及原鼠标/键盘/文本行为。accepted与OS applied明确区分。

### B：Android host真实多指注入

前置：A决定语义及允许的接口范围。owner独占`engine/host/android/native/{input_android.cpp,media_android.h,config_android.cpp}`、`androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/{HostCaptureBridge.kt,AccessibilityInputBridge.kt}`及必要的新模块。现有293拥有的debug/instrumentation文件须由主代理在293交付后再明确移交。

将ID/动作/触点集合贯穿Sunshine平台hook、JNI和Kotlin队列；按每个media/generation建立触点状态，不能只去掉非零ID判断。用可验证的多stroke持续调度，让A/B同时存在、分别移动/抬起；保留未移动触点的保持状态。系统拒绝、回调取消、服务失效、权限撤销、几何变化、stop/重连时清理全部触点并等待必要回调，失败进入输入错误事件。

分别审查API24–25轨迹提交与API26+续接能力，云端使用真实Android系统接收MotionEvent的测试Activity记录actionMasked/actionIndex、pointerCount/ID及轨迹；若公开API不能满足某一平台的完整生命周期，交明确能力限制和替代方案，不把它算作全目标完成。保留现有捕获几何和授权门控，能力只在实际可用后发布。

### C：Windows host原生多点能力探测与启用

前置：A决定语义。owner独占`engine/host/windows/src/{lib,config,worker,process,observation}.rs`中证据要求的最小集合，以及`tests/media/windows-host/**`内定向系统接收夹具；具体与292/294的边界由主代理安排。

优先复用锁定Sunshine/libvirtualhid的synthetic pointer实现。先验证设备创建、最大触点数、连续接触、独立抬起/取消和系统错误处理，再由真实结果发布offer能力并启用native_pen_touch。核对共享pen/touch feature不能把仅笔能力误判为多指。驱动关闭不作为否决理由；无需先改vendor、许可证或驱动安装路径。

云端交互Windows的普通目标窗口必须采集实际WM_POINTER/触摸信息，记录两个以上同时活动ID和各自移动/释放轨迹；显示丢失、锁屏、撤销、断线、重连及注入失败均要完成全部释放。仅serverinfo/accepted_count/发送计数增长不构成成功。

### D：平板模式接线及双目标端到端验收

前置：A合同审阅完成，B/C的真实能力与系统接收检查通过。owner范围包括`UiFormalRemoteMount.kt`、`UiRemotePlatform.kt`、`RemoteMediaSlot.kt`、`RemoteSessionContract.kt`、`AndroidMediaContent.kt`、`AndroidMediaView.kt`、`ClientInputMapper.kt`和定向instrumentation/云端证据harness，实施前按最新基线重新列出精确文件清单。

将tablet作为独立raw touch模式，只在已协商多点能力时可用；普通TOUCH/鼠标回退保持原义。与278本地pinch、pointer capture、键位层明确手势所有权，切换先释放旧模式输入。逐指跟踪稳定ID，移动索引变化不串指，抬一指不清空其他指；保留取消、失焦、旋转、Surface替换和代次切换的全释放。

验收必须覆盖Android客户端→Android host及Android客户端→Windows host两个目标：两指以上同时按下、独立画线/拖动、一指抬起后另一指继续、取消/失焦/旋转/Surface更换、延迟/拥塞/断线重连及旧代次拒绝。记录客户端事件、对端系统触点、真实绘图结果和延迟统计；使用同一源码SHA的云端构建/运行证据，并保留所有旧输入/媒体场景门槛。新增instrumentation只在云端实际通过后计完成。

## 交付与Git状态

Oreach隔离worktree保持`c9a966a562b96baf2f4cf9802bc492d61c7203df`，无产品改动、无产品提交。本任务提交范围仅为父仓`control2/reports/279-android-tablet-touch.md`，以限定路径commit交付；本报告的提交SHA由最终交付消息和`git log -- control2/reports/279-android-tablet-touch.md`获取。工作树保留供主代理复核，不推送。
