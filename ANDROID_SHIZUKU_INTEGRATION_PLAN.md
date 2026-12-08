**MoFo-Remote：Android ↔ Android 互控与 Shizuku 接入研究计划**

研究日期：2026-12-07（北京时间）。实施更新：2026-12-08。用户已批准实施并扩展为普通无障碍、Root、Shizuku、Dhizuku 四种来源的统一特权管理，提供手动选择及无障碍自动恢复。0.5 Beta 2 继续加入 Root/Shizuku 特权截屏、中文文本提交和用户开启的后台接收连接。

实现与验证记录见 [Android 特权管理与远程输入](Chenova-Oreach/engine/host/android/privileges.md)。本地编译、R8、相关 JVM 回归及 Compose 离屏页面检查已完成；设备权限、实际系统注入、双机串流和厂商后台恢复仍需真机验收。下文保留研究阶段的来源与边界，后续新增实现以接入记录为准。

**结论：可行，推荐在 Oreach 已有的 Android Sunshine 被控端后面增加 Shizuku 输入后端。** 现有代码已经具备 Android 采集、编码、Moonlight 客户端、GameStream 输入传输和无障碍操作基础。最有价值的移植内容是权限服务、触摸事件组装、键盘映射与生命周期处理；整套引入另一个 Sunshine 应用会重复现有媒体和账号体系。

实施后的基本使用方式是：被控手机启动 Shizuku，向 Oreach 授权；控制手机通过已有账号和线路连接；Root/Shizuku 路径使用已授权的特权镜像，普通无障碍与 Dhizuku 路径由被控手机完成系统录屏授权。**仅作为控制端的手机不需要 Shizuku。** 两台手机互换角色时，各自在成为被控端时准备所需权限。

**1. 找到了哪些项目，能借用什么**

GitHub 查询使用 `gh api` 的仓库搜索、代码搜索、分支、提交和文件内容接口，并对照实际实现。名称检索覆盖“易联屏”“易连屏”“屏易联”“屏易连”、`connect-screen` 和 `Sunshine Shizuku`。

| 来源 | 本次核对版本 | 已确认内容 | 接入价值 |
|---|---|---|---|
| [taowen/connect-screen][G01] | `7177ee30c323c9c8b690e105c6df0c05e91fe877`，`main` | README 使用“安卓屏连”，同作者官网仓库描述为“屏易连官网”；`app-mirror` 包含 Sunshine C++ 核心、Android 触摸／键盘适配和 Shizuku | 主要对照源码，按功能抽取 |
| [nightmare-space/sunshine_android][G02] | `7e39e83f4db7dfd86e15b5ba2bb24115b1d0aa45` | README 明确说明从“屏易联”中提取 Sunshine，并链接原 Gitee `connect-screen` | 确认项目来源关系；本次未找到根许可证，不作为直接复制来源 |
| [nanaoniiiii/sunshine][G03] | `dea01cd63902a00d8aab44ea2eb7e13be71a611f` | Android Sunshine；`InputBroker.kt` 有多指状态、坐标映射、键盘映射；原生构建说明采用 Sunshine v0.23.1 | 作为第二个实现参考，重点看事件组织和回收 |
| [RikkaApps/Shizuku-API][G04] | `5ab1d6f844ca6d24fff691bdaa3bc44c308ce1ca` | 官方 API、Provider、UserService、权限和 Binder 生命周期说明 | 接入依赖与生命周期设计的主要依据 |

`sherylynn/connect-screen` 也被检索到，但它的默认分支是 `feature/force-screen-off-v1.3.3`，另有 `sunshine` 分支。默认分支的代码不能直接当成完整 Sunshine 移植版；本计划采用上表的明确快照作为依据。

屏易连的输入链路可以从三个位置直接确认：

- [ServiceUtils.java][G05] 用 `ShizukuBinderWrapper` 包装 Android `input` 系统服务，取得 `IInputManager`。
- [SunshineMouse.java][G06] 接收 GameStream 触摸事件，组装 `MotionEvent`，再调用 `injectInputEvent(event, 0)`；无 Shizuku 时存在无障碍手势回退。
- [SunshineKeyboard.java][G07] 将 Windows virtual key 映射到 Android `KeyEvent`，再通过同一输入服务注入。

这证明“Android 上的 Sunshine 接收 Moonlight 输入，再通过 Shizuku 控制手机”已有公开源码实现。是否能在 Oreach 的发布包、目标系统和具体机型上正常工作，还要由后续集成与真机验收确认。

**2. 咱们已有的基础与实际缺口**

本地研究基线为：

| 仓库 | 提交 | 分支 |
|---|---|---|
| MoFo-Remote | `6858f724e4e9b98259a830982d6b0095892c0a79` | `dev` |
| Chenova-Oreach | `369df70c995fa9fa77e66e2d1548e09890b45a45` | `dev` |
| Chenova-Ornova | `8830b2d0ba60a302b7210c35381030bc01700234` | `dev` |
| Chenova-Onexus | `2d535a1b64635546772883502edfc478daa15392` | `dev` |

以源码为准：Oreach 的部分 README 仍写着“骨架阶段”，与目前已经存在的实现不一致。

| 已有位置 | 当前实际行为 | 对接 Shizuku 时需要处理的事 |
|---|---|---|
| [AndroidCaptureControls.kt][L01] | `allow_input` 由 `RemoteAccessibilityService.current != null` 决定 | 改为查询已选输入后端，避免 Shizuku 可用但被判定为只能观看 |
| [HostCaptureBridge.kt][L02] | 直接构造 `AccessibilityInputBridge`；统一持有授权、媒体代次、采集几何与停止流程 | 在这里引入输入后端接口，沿用现有会话和几何约束 |
| [CapturePreparation.kt][L03] | `raw_keyboard=false`、`touch=false`、`requires_accessibility=true` | 按实际可用后端生成能力；录屏授权与输入授权分别判断 |
| [input_android.cpp][L04] | `pointerId != 0` 被拒绝；普通键盘被拒绝；仅接受左键触摸模拟；JNI 只传有限字段 | 扩展 Android 内部 JNI 输入接口，保留触点 ID、按下／抬起、修饰键等信息 |
| [AccessibilityInputBridge.kt][L05] | 单指手势、拖拽、滚动、返回／主页；普通可编辑节点的文本替换 | 保留为已有设备的基础输入后端，独立管理其手势回调 |
| [ClientInputMapper.kt][L06] | `capabilities.touch=true` 时已经能够收集多个触点 | 手机控制端已有多指入口，重点是让能力协商与主机实现一致 |
| [media-client/native/input.c][L07] | 已有 `LiSendTouchEvent`；必须同时满足 offer 的 `touch` 和 GameStream feature flag 才走原生触摸 | 同时打通两处能力声明，不能只改 Kotlin 布尔值 |
| [capabilities.rs][L08] | `InputCapabilities` 使用严格字段集合；有 `raw_keyboard`、`touch`、`requires_accessibility` | 首版复用已有字段；后端名称保存在 Android 本地状态中 |
| [media-client/native/callbacks.c][L09] | 本地光标是否显示，部分依赖 `requires_accessibility` | Shizuku 模拟触摸时也要正确显示本地光标，不能用虚假的无障碍标记维持 UI |
| [HostNativeEvents.java][L10]、[media_manager/events.rs][L11] | 输入失败会成为 `BackendEvent::Error`，管理器随后停止媒体 | 首版明确沿用终止／重连流程；不中断画面的热降级需要单独设计 |
| [pairing_android.cpp][L12] | 原生 PIN 配对入口返回 false，通过已授权会话登记客户端证书 | 继续复用账号授权、设备身份和既有证书交换 |
| [androidApp/build.gradle.kts][L13] | `minSdk=24`、`targetSdk=37`；release 开启 R8；发布 ABI 为 arm64 | 外部参考项目 targetSdk 34 的成功经验不能代替本项目发布构建验证 |

既有输入链路已经传输触摸和键盘事件，首版预计集中修改 Oreach。Onexus 和 Ornova 可继续承担当前账号、授权、发现、直连和中继职责；Shizuku 不提供公网发现或 NAT 穿透能力。

**3. 推荐的技术接法**

推荐组合：**官方 Shizuku API + 专用 UserService + Oreach 输入后端接口 + 按需移植上游事件处理代码。**

```mermaid
flowchart LR
    A[控制手机上的 Oreach] --> B[现有 Moonlight 输入发送]
    B --> C[已有认证会话和媒体线路]
    C --> D[Android Sunshine 输入入口]
    D --> E[JNI 与 HostInputRouter]
    E --> F[Shizuku InputUserService]
    E --> G[AccessibilityInputBridge]
    F --> H[Android 系统输入服务]
    G --> H
```

每个会话只激活一个输入后端。视频继续沿用现有 MediaProjection、MediaCodec、Sunshine 和 Moonlight 链路，Shizuku 服务只接收本机转交的输入任务。

| 做法 | 评价 |
|---|---|
| 整体移入屏易连 `app-mirror` 或另一个 Sunshine APK | 会引入另一套 Activity、设置、媒体生命周期、PIN 配对和第三方组件，合并成本高 |
| 在主应用内使用 `ShizukuBinderWrapper` 包装 `IInputManager` | 与屏易连最接近，适合验证调用路径；主应用仍要处理隐藏 API 限制与系统接口兼容 |
| 使用 Shizuku UserService 承载输入注入 | 推荐。隐藏 API、输入队列、按键状态和清理集中在独立服务中，应用保留会话授权与 UI |

官方文档明确：UserService 以 Shizuku 的 shell／root 身份运行，进程中没有普通应用的非 SDK API 访问限制；但它也不是普通 Android 应用进程，不能照搬 Activity 或常规 Service 的 Context 用法。[G04]

拟新增模块应保持职责集中：

| 模块 | 职责 |
|---|---|
| `ShizukuConnection` | Binder 到达／死亡、授权状态、UserService 绑定、版本与 UID 查询 |
| `HostInputBackend`、`HostInputRouter` | 统一激活、事件提交、几何更新、暂停、释放和关闭接口；每次会话选择后端 |
| `ShizukuInputBackend` | 将本次会话已校验的事件交给专用服务，处理失联与失败 |
| `IHostInputService.aidl`、`InputUserService` | 受限的本机 Binder 接口、单线程输入执行、系统注入与释放 |
| `AndroidTouchState`、`AndroidKeyMap` | 多指状态、Android 事件组装和 virtual key 映射 |
| `HostControlPermissionState` | 向页面提供“Shizuku 可用／无障碍可用／仅观看”等状态 |

这些文件放入现有 Android `media/host` 及其 `input` 子包。AIDL 放入 `androidApp/src/main/aidl`；不把 Android 权限类塞入公共 KMP domain 或 Rust 协议层。

**4. 权限到底如何申请**

这里有两个独立的系统授权：Shizuku 决定能否注入输入；MediaProjection 决定能否共享屏幕。

1. 被控设备安装并启动官方 Shizuku。非 root 设备上，Android 11+ 可通过系统无线调试在手机本机启动；较旧系统通常需要电脑通过 USB ADB 启动。非 root 模式重启手机后需要重新启动 Shizuku。[G04]
2. Oreach 收到 Shizuku Binder 后检查授权；用户点击“授权 Shizuku 控制”，通过 `Shizuku.requestPermission()` 申请本应用使用权限。
3. 授权成功后绑定专用 UserService，检查系统输入接口是否可用、远端是否拥有 `INJECT_EVENTS` 权限，再报告服务就绪。系统实际拒绝注入时，要报告具体原因，不能把 Binder 调用完成当成操作成功。
4. 被控会话建立时，按现有流程申请系统录屏。Android 14+ 的 MediaProjection 授权 token 只允许用于一次会话创建，恢复新会话仍需遵守系统授权要求。[G14]
5. 输入后端选择顺序为：已授权且就绪的 Shizuku → 已启用且可映射的无障碍 → 仅观看。

引入 API 依赖不会把普通 APK 变成系统应用，也不会让应用自行获得 root。ADB 模式通常是 UID 2000；root 模式是 UID 0，应通过 `Shizuku.getUid()` 查询。`INJECT_EVENTS` 不能作为普通运行时权限，靠 Manifest 声明或应用自己的 `requestPermissions()` 获得。[G04][G15]

系统无线调试初始化可能要求输入 Android 自己的配对码；这是启动 Shizuku 的系统步骤。Oreach 的远控连接仍然采用“同账号登录即可控制；跨账号使用对方账号和设备验证码”，不增加 Sunshine PIN 或另一轮设备配对。

授权 UI 应区分：未安装、未启动、待授权、已拒绝、服务绑定中、就绪、输入被系统拒绝、连接已失效。授权被拒绝后提供已有无障碍入口或仅观看，不反复自动弹窗。录屏与 Shizuku 授权页面串行显示。

MediaProjection 保持现状意味着本方案首版仍需要被控端完成录屏授权。免录屏弹窗、锁屏后持续采集、重启后无人值守，是另外的特权采集与保活工作，不能由“Shizuku 输入已接入”推导为已经支持。

**5. 需要真正做完整的输入行为**

**事件与 JNI。** 当前 `input(mediaId, generation, kind, x, y, action, text)` 无法表达完整多指与原始键盘输入。应新增类型明确的 Android 内部 JNI 方法或完整事件结构，分别保留触摸、鼠标、键盘和文本字段；继续使用已有 GameStream 事件，不另造网络 shell 通道。JNI 方法与 release R8 keep 规则同时更新。

**触摸。** 首版至少实现稳定的双指缩放，并按 Android 指针上限管理触点：保持远端 `pointer_id` 到本地合法 ID 的映射、整次手势固定 `downTime`、正确构造 `ACTION_POINTER_DOWN/UP` 的 index。处理 `cancel`、`cancel_all`、窗口失焦和断连。屏易连代码存在 `pointerId % 10` 映射，Oreach 的协议允许更大的 ID，应使用显式映射，避免不同触点被合并。[G06][L07]

**键盘与系统导航。** 保留按下、抬起、修饰键和扩展标志，维护按住的键集合。当前 Oreach 把 `0x1b` 用于“返回”、`0x5b` 用于“主页”，Shizuku 后端应保持这个约定，防止直接套用上游 Escape／Meta 映射后让工具栏失效。物理 Esc／Meta 与系统导航的进一步区分可在需要时独立扩展。

**文本。** 原始键盘与任意 Unicode 文本提交是两种能力。参考项目 `InputBroker.text()` 使用 `KeyCharacterMap.getEvents()`，不能据此宣布中文、emoji 等全部可直接注入；scrcpy 文档也说明 SDK 键盘字符支持有限。[G08][G16] 首版的 Shizuku 后端先开放真实键盘事件，直接文本能力在实现完整文本提交通路前声明为 false。选择无障碍后端时保留现有普通编辑节点的 `ACTION_SET_TEXT`。如果要追加直接中文文本提交，应单独选择并验证 IME 或剪贴板粘贴方案。

**坐标。** 复用 [DisplayInputGeometry.kt][L14] 的采集区域、视频缩放和黑边映射。Shizuku 不会自动修正坐标；遇到未知采集区域仍应停用输入。服务注入目标使用真实来源显示 ID；MediaProjection 用于编码的虚拟显示 ID 不能直接当成被控应用所在显示 ID。首版继续操作默认显示。

**输入顺序。** UserService 使用有界队列和单个执行线程。连续 move 可合并，down、up、cancel、按键和释放事件必须保序。不要每个事件启动一次 `adb shell input` 或 `sh -c` 子进程；官方也明确指出逐条 shell 命令的进程创建和文本通信代价。[G17]

**权限与会话收尾。** 应用在事件入队前沿用 `media_id`、`generation`、授权租约和几何 revision 校验；重新绑定服务后，旧队列和旧回调不得恢复输入。服务绑定使用稳定 tag 与 version，并选择 `daemon(false)`。监听应用 owner Binder 和 Shizuku／UserService Binder 的死亡，正常关闭先释放触点、鼠标按钮和按键，再解绑、销毁服务。[G04][G15]

专用 AIDL 只暴露输入、几何、探测和关闭等明确操作。进入系统调用前校验应用调用者与当前会话，再正确处理 Binder calling identity；网络端不能获得 `executeCommand(String)` 之类的通用命令入口。若服务突然死亡，旧 Binder 无法完成抬起，应清空本地待执行事件并停止会话，恢复后的释放处理与实机“无卡键”验证一起完成。

**能力协商。** `touch=true` 与 Sunshine 的 pen/touch feature flag 要同时接通；`raw_keyboard` 只在实际键盘后端就绪时开启；Shizuku 输入不再固定要求无障碍。现有客户端已经支持这些字段。纯粹增加 Shizuku 后端不需要修改 v1 JSON 字段集合，可以用已有 `permissions` 列表表达权限名称、在 Android 本地状态表达后端类型。

`requires_accessibility=false` 会影响现有本地光标判断，必须同步核对光标声明和显示。若采用“鼠标模拟触摸”，接收画面通常不会出现 Android 鼠标指针，需要继续提供控制端本地光标。[L09]

**首版的降级边界。** 会话开始时自动选择可用后端。会话中 Shizuku 停止、权限失效或真实注入失败，按现有错误路径停止该次媒体会话，释放输入并说明原因；用户重连时重新选择 Shizuku、无障碍或仅观看。录屏授权按新会话重新取得。

当前 host offer 在 prepare 时生成，客户端缓存输入能力，`BackendEvent::Error` 会停止媒体。因此首版不在已协商多指／键盘的同一会话中悄悄切到能力更少的无障碍后端。如果后续要做“画面不断、输入自动降级”，需要增加可协商的运行时输入状态通知，更新双方能力与 UI，再验收旧客户端兼容；这部分单独排期。[L11][L15]

**6. 哪些上游内容值得移植，哪些会增加负担**

| 内容 | 处理决定与原因 |
|---|---|
| Shizuku 官方 API、Provider、UserService 示例 | 作为接入基础；屏易连使用的 API／provider 版本为 `13.1.5`，实施时核对并固定实际采用版本 |
| 屏易连触摸、键盘与输入服务调用 | 保留出处，移植必要映射与事件组织，适配 Oreach 会话／几何／释放接口 |
| `nanaoniiiii/sunshine` 的指针状态与事件缓冲组织 | 作为补充参考；其全局 singleton 和多客户端策略不直接替代 Oreach 的单会话所有权 |
| Sunshine 核心、RTSP、RTP、编码器、音频内录 | Oreach 已有实现，首版继续使用现有版本与构建入口 |
| 上游 PIN、局域网发现、Web 管理、独立应用 UI | 与本项目账号和设备授权体系重复，移植输入代码时剥离这些依赖 |
| DisplayLink `.so`、OpenXR、Termux-X11 和上游附带的 Shizuku APK | 与本轮无线远控输入目标无关；避免引入额外体积、许可和升级维护 |
| 屏易连 `AcquireShizuku.fixRootShizuku()` | 它会尝试停止 Shizuku 并以 ADB 身份重启；Oreach 应适配当前授权状态，不复制这种改变用户全局服务状态的逻辑 |
| 参考项目的后台白名单／AppOps／自动启用无障碍逻辑 | 不作为输入接入的默认动作；先通过明确的权限入口和生命周期处理完成首版 |

屏易连当前 `app-mirror` 为 `minSdk=28`、`targetSdk=34`，另一 Android Sunshine 项目 README 要求 Android 10+；Oreach 的 `minSdk=24`、`targetSdk=37` 应保持由本项目需求决定。UserService 中的隐藏接口仍存在 Android 版本和厂商差异，需要按实际方法签名适配，不能把“没有隐藏 API 限制”理解为“所有版本接口相同”。

**7. 后续实施顺序与验收点**

以下为获得实施授权后的计划。工期按一名开发者、已有构建环境及两台可用真机估算，首版约 **7–12 个开发日**；厂商权限差异和发布构建问题是主要不确定项。

| 阶段 | 具体工作 | 可验收结果 | 估计 |
|---|---|---|---|
| P0：冻结边界 | 选定引用源码、登记许可；确认 JNI 事件字段、后端选择和退出行为；检查当前分支及 CRLF | 一份与当前代码一致的接口清单；不调整账号协议 | 0.5–1 日 |
| P1：权限与最小注入 | 接入 API／provider，Manifest Provider、AIDL、R8；实现 `ShizukuConnection` 和受限 UserService | 被控端授权后能报告服务状态，真实设备接受一次点击和返回／主页操作 | 1–2 日 |
| P2：接上正式会话 | 输入后端抽象；修改 `allow_input`、HostCaptureBridge、能力声明、JNI 和释放逻辑 | A 手机通过现有账号／线路控制 B 手机，输入经过正式 GameStream 路径 | 2–3 日 |
| P3：补齐输入质量 | 多指、键盘修饰键、滚动、坐标与黑边、光标；失联／重连／权限变化处理 | 双指缩放、拖拽、键盘、旋转和重连行为符合本计划 | 1.5–2.5 日 |
| P4：完成后集中验证 | 先静态检查，再由主模型执行获准的相关测试；发布 R8 包与真机复核 | 取得对应机型的真实输入结果和停止／重连记录 | 2–3 日 |

P1–P3 开发中以读代码、语法、类型和 lint 检查推进；上表“可验收结果”是最终验证要求，不表示每个阶段反复运行测试。全部改动完成后统一执行行为测试。

拟修改的主要位置：

| 位置 | 修改内容 |
|---|---|
| [androidApp/build.gradle.kts][L13]、[AndroidManifest.xml][L16]、[proguard-rules.pro][L17] | 依赖、AIDL、受保护的 ShizukuProvider、UserService 与 JNI 保留规则 |
| [AndroidCaptureControls.kt][L01]、[MediaCoordinator.kt][L18] | 权限准备顺序、选择后端、允许输入的判定、状态文案与会话释放 |
| [HostCaptureBridge.kt][L02]、[CapturePreparation.kt][L03] | 输入接口、真实能力、授权／几何／后端失效处理 |
| [AccessibilityInputBridge.kt][L05] | 实现统一接口，保持既有单指和文本能力 |
| [input_android.cpp][L04]、[media_android.h][L19]、[abi_support.cpp][L20] | 完整输入字段、feature flag、缺省能力和 JNI 声明 |
| [media-client/native/callbacks.c][L09] | 核对本地光标声明；仅在接线需要时调整 |
| [ClientInputMapper.kt][L06]、[media-client/native/input.c][L07] | 核对能力开关、多指透传与释放；已有可用部分直接复用 |
| [host/android/NOTICE.md][L21]、[licenses/media/README.md][L22] | 登记实际移植文件、上游版本、原许可和修改说明 |

`HostNativeEvents`、Rust 媒体管理器和严格 JSON 合同在首版主要作为核对边界。只有决定增加运行时能力变更时，才需要扩展事件模型、生成器和双方消费代码。若实际实施涉及后端或公开接口调整，必须在同一任务同步超仓根目录唯一的 `openapi.yaml`。

**8. 有效验证应覆盖什么**

验证的核心是：控制端的动作经过生产网络链路，确实改变被控手机的系统或应用状态。权限显示“已授权”、注入 API 返回 true、媒体首帧出现，都不能单独代替这个闭环。

| 场景 | 必须观察的结果 |
|---|---|
| 同账号 Android A → Android B | 无 Oreach PIN；完成录屏授权后可点按、滑动、长按拖拽、返回、主页 |
| 双指缩放与交替抬指 | 相册／地图或受控测试页面正确缩放，触点 ID 和 action index 无串位 |
| 键盘与滚动 | 按下／抬起及 Ctrl／Shift 等组合正常；断连后没有遗留按住的键 |
| 旋转、视频分辨率变化、黑边 | 点击位置正确；更新几何前暂停输入；黑边不产生错位点击 |
| Shizuku 不可用，无障碍已启用 | 连接时选择无障碍，保留现有点按／拖拽／文本能力 |
| 两种输入权限都不可用 | 获得录屏权限后能够仅观看，UI 不宣称可以控制 |
| 会话中停止 Shizuku／撤销授权 | 输入立即停止，旧队列失效，按既定策略终止会话；重连时重新判断权限 |
| 应用退出、服务死亡、断网、租约撤销 | 旧世代输入不能继续执行，按键和触点没有持续按住；正常退出完成服务回收 |
| 新会话、重启设备、拒绝后重新授权 | 不复用失效 MediaProjection token；Shizuku 状态与真实设备一致 |
| 小米／HyperOS 等厂商系统 | 单独确认 `INJECT_EVENTS` 与“USB 调试（安全设置）”等厂商开关；错误可解释 |
| Windows → Android、Android → Windows | 新 Android 后端可被已有 Windows 控制端使用；公共输入／光标调整不破坏反向控制 |
| release arm64 包 | R8 后 Provider、UserService、AIDL 和 JNI 仍可用，不能仅用 debug 包判断成功 |

设备安排优先覆盖两台不同厂商的 Android 真机，其中一台为 Android 14+，另一台覆盖 Android 11–13。`targetSdk=37` 是构建目标，不代表已经覆盖每一代系统；应补测手头实际支持的较新系统版本。API24–29 的原有无障碍路径继续保留，Shizuku 增强支持范围按 USB 启动和实机结果记录。

厂商差异有具体依据：scrcpy 官方 README 记录部分小米设备需要额外开启“USB debugging (Security Settings)”才接受输入。Oreach 应在注入被拒时给出相应诊断，不能只看 Shizuku 授权状态。[G18]

性能验收记录同一设备／同一局域网下的输入排队和注入耗时，以及 720p30 等设备实际支持档位的画面响应、丢帧和持续手势表现。先验证一次 10–15 分钟的实际操作，不承诺没有测量依据的延迟数字或任意机型 120fps。

执行遵守仓库约束：行为测试由主模型在全部修改完成后统一运行；依赖与测试使用主检出，不在 worktree 下载第二份依赖。本机不运行会弹出窗口或改变环境的测试。真机操作使用已经允许的设备环境；本轮计划没有授权安装软件、运行 APK、操作手机或触发 CI。

不新增 CI 工作流、job 或检查步骤。若后续需要自动化接线，另交检查内容、成本和价值提案，取得辰林明确“可以添加”后再做；检查不得阻挡释放包生成。来源记录使用仓库、提交、许可证和必要的文件大小信息，遵守项目禁止文件哈希校验的要求。

**9. 开源与发布安排**

- 屏易连仓库根许可证是 GPLv3；复制其代码和修改时保留原版权与许可，记录来源文件和提交。[G19]
- `nanaoniiiii/sunshine` 的仓库许可证也是 GPLv3；需要借用其具体代码时逐文件登记来源。[G20]
- Shizuku API 为 MIT，可按其条件集成并保留版权／许可文本；Shizuku 主程序为 Apache-2.0，本项目首版引导用户安装官方管理器。[G21][G17]
- 按本项目既有 GPLv3／AGPLv3 组合分发规则处理上游部分和自有部分，并提供对应源码。遵守公开许可证即可采用相关代码，设备上的特权由用户通过 Shizuku 授予 Oreach，不需要向屏易连作者申请 Android 系统特权。
- 不沿用参考项目中的 DisplayLink 等二进制授权来推定整仓都能任意再分发。首版只纳入确实使用的输入适配与 API 依赖。

推荐先完成 P0–P4 的输入增强：已有采集与传输 + Shizuku 多指／键盘 + 会话开始时的无障碍回退。取得真机结果后，再决定是否追加不中断画面的权限切换、直接 Unicode 文本提交、特权采集和无人值守能力。

**可追溯来源**

以下 GitHub 源码链接尽量固定到本次读取的提交。Android 官方文档与 scrcpy 使用对应文档链接；本文的本地文件链接指向研究时的主检出。

[G01]: https://github.com/taowen/connect-screen/tree/7177ee30c323c9c8b690e105c6df0c05e91fe877
[G02]: https://github.com/nightmare-space/sunshine_android/blob/7e39e83f4db7dfd86e15b5ba2bb24115b1d0aa45/README.md
[G03]: https://github.com/nanaoniiiii/sunshine/tree/dea01cd63902a00d8aab44ea2eb7e13be71a611f
[G04]: https://github.com/RikkaApps/Shizuku-API/blob/5ab1d6f844ca6d24fff691bdaa3bc44c308ce1ca/README.md
[G05]: https://github.com/taowen/connect-screen/blob/7177ee30c323c9c8b690e105c6df0c05e91fe877/app-mirror/src/main/java/com/connect_screen/mirror/shizuku/ServiceUtils.java#L47
[G06]: https://github.com/taowen/connect-screen/blob/7177ee30c323c9c8b690e105c6df0c05e91fe877/app-mirror/src/main/java/com/connect_screen/mirror/job/SunshineMouse.java#L265
[G07]: https://github.com/taowen/connect-screen/blob/7177ee30c323c9c8b690e105c6df0c05e91fe877/app-mirror/src/main/java/com/connect_screen/mirror/job/SunshineKeyboard.java#L143
[G08]: https://github.com/nanaoniiiii/sunshine/blob/dea01cd63902a00d8aab44ea2eb7e13be71a611f/app/src/main/java/com/alkaidlab/sunshine/engine/InputBroker.kt#L125
[G14]: https://developer.android.com/media/grow/media-projection#user-consent
[G15]: https://github.com/RikkaApps/Shizuku-API/blob/5ab1d6f844ca6d24fff691bdaa3bc44c308ce1ca/api/src/main/java/rikka/shizuku/Shizuku.java#L579
[G16]: https://github.com/Genymobile/scrcpy/blob/master/doc/keyboard.md#sdk-keyboard
[G17]: https://github.com/RikkaApps/Shizuku
[G18]: https://github.com/Genymobile/scrcpy#prerequisites
[G19]: https://github.com/taowen/connect-screen/blob/7177ee30c323c9c8b690e105c6df0c05e91fe877/LICENSE
[G20]: https://github.com/nanaoniiiii/sunshine/blob/dea01cd63902a00d8aab44ea2eb7e13be71a611f/LICENSE
[G21]: https://github.com/RikkaApps/Shizuku-API/blob/5ab1d6f844ca6d24fff691bdaa3bc44c308ce1ca/LICENSE
[L01]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidCaptureControls.kt:37>
[L02]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/HostCaptureBridge.kt:63>
[L03]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/CapturePreparation.kt:25>
[L04]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/host/android/native/input_android.cpp:6>
[L05]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/AccessibilityInputBridge.kt:21>
[L06]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/client/ClientInputMapper.kt:169>
[L07]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/media-client/native/input.c:26>
[L08]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/media-api/src/capabilities.rs:36>
[L09]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/media-client/native/callbacks.c:50>
[L10]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/host/android/java/io/github/chenming0v0/oreach/media/host/HostNativeEvents.java:11>
[L11]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/media_manager/events.rs:255>
[L12]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/host/android/native/pairing_android.cpp:6>
[L13]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/build.gradle.kts:23>
[L14]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/DisplayInputGeometry.kt:15>
[L15]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/host/android/native/sunshine_core_adapter.cpp:124>
[L16]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/main/AndroidManifest.xml:15>
[L17]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/proguard-rules.pro>
[L18]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaCoordinator.kt:305>
[L19]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/host/android/native/media_android.h>
[L20]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/host/android/native/abi_support.cpp:89>
[L21]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/host/android/NOTICE.md>
[L22]: <C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/licenses/media/README.md>
