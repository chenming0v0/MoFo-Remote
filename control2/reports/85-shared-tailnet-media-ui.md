# 85：共享四导航消费真实 Tailnet 媒体批准

## 实施前方案与依据

2026-11-29，工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，实现仓库 `Chenova-Oreach` / `dev2`。完整读取任务85、CLOUD-ONLY、UI-REQUIREMENTS、报告71/74/75/79/80，并核对共享端口、连接/媒体/身份store、四导航、真实79 routes/connect及tailnet_media模块。

现有共享层只允许官方/自建媒体，TS仍为transport_socket；79的媒体状态不进入旧status。79初次connecting回包不含完整身份，get/sessions后续提供完整真实身份；active期限随保活刷新，不能据此重复领取owner。

1. 复用MediaPlatformPort和MediaStore，在MediaAuthorization尾部增加有默认值的来源与Tailnet身份描述，保留所有原参数和平台方法；TS不填写虚构profile或公钥。新增描述仅为Rust校验材料，可信owner仍由平台86领取与保留。
2. 独立Tailnet DTO/批准模块解析真实connecting、pending、accepted、active与终态；连接层按session/route/peer/role/登录代次核对并轮询get。只有本机明确请求/批准后才交媒体平台；首帧门控沿71。
3. 接正式设备/线路/远程协助，查询media_session及默认TCP批准端口46980。30秒选线到期、消费或刷新后重新选择并确认，不自动回退旧确认。取消用真实cancel，未知session的连接等待由disconnect中断；旧回包按请求代次隔离。
4. 新增明确host监听/停止和审批入口，sessions只查询、不自动监听/批准；展示真实peer名称、stable ID、用途、revision、期限及来源。账号身份优先级与线路选择保持独立，沿现有卡片和四导航结构扩展。
5. 新增common测试源码覆盖真实DTO形状、明确同意、取消、旧session隔离、期限与重复消费、终态、无假首帧和原平台兼容。仅执行Python静态解析/文件/hash与只读diff检查，编译和测试runner交云端。

修改前共享范围diff --check通过；共享文件为UTF-8/LF，无BOM/CRLF。基线和源码副本：`C:/Users/HEI/.fastctx/world/conversations/codex-ade684cb/scratch/baseline85.json`、同目录`original/`。仅写commonMain/commonTest及本报告，不写Git，不联系或派遣代理，不执行本机应用编译运行；design-preview及hash合同由主集成方按最终报告同步。

## 交付状态

共享范围实现与静态审查完成。共修改10个既有共享生产文件，新增3个生产文件和4个测试文件，另交付本报告。66个共享Kotlin文件解析通过，新增29个测试源码，原94个测试源码逐字节保持，合计123个测试方法。**Kotlin类型编译、123个测试的实际执行、平台86联调及真实媒体首帧仍待主流程统一云端验收。**

开工Oreach HEAD为`4718c933675d7b92d342798798b84c5232621e64`。只读核对79真实代码和当前86平台接缝；未写平台、FFI/core、manifest/lock、workflow或design-preview。未Git写入、联系/派遣代理、执行本机编译或应用/媒体/测试runner。


## 实际交互与生命周期

- 我的设备原在线/离线分组加入真实Tailnet peer卡片，显示实际名称、stable ID及路径；点击进入同一个远程协助流程。身份展示仍由原AccountStore/Identities决定，官方 > 自建 > TS、手动置顶与退出回退逻辑没有改变。
- 正式媒体查询发送`requested_grant=media_session`、`tailscale_network=tcp`和实际填写的端口（默认46980）。保留真实route ID、30秒期限、设备RTT及未测语义。TS媒体route在发起前标记已消费；过期/消费/刷新后的旧显式选择不会自动回退。新线路必须再次点击确认，`connect`才发送`user_confirmed=true`。
- 初次`media_pending/connecting`解析79真实简略Entry；后续每2秒读取本次`tailnet_media get`，不会让旧`status=idle`覆盖TS。完整view严格核对source/grant/protocol/transport、role、session/route、peer ID一致性、revision、generation及节点/登录代次/地址绑定。允许active在lease登记前仍为media_pending；只有media_authorized/active进入平台。
- host独立监听按钮发送真实listen，登录和收件箱周期查询都不会listen或accept。用户核对peer名称、stable ID、会话、来源、用途与期限后确认；accept携带原session/revision/peer、expected_grant=media_session和user_confirmed=true，完全不经过control_plane审批。reject/cancel/stop分别走79同名操作。
- rejected/cancelled/expired/closed保留真实终态及错误；终态/版本变化关闭旧确认。取消已知会话只传本次session_id；初始connect尚无session时用disconnect打断并等待迟到请求退出。请求代次挡住旧get；本地cancelled标记先撤销本次同意，cancel返回busy也不会消费随后到达的批准。查询失败触发撤销和平台停止。
- Active保活更新expires_at只更新连接view，不替换平台正在使用的MediaAuthorization实例，也不会二次start/领取owner。普通账号退出不撤销TS；TS真实退出触发停止，后续get的节点或登录代次变化也被拒绝。
- MediaStore沿71的interrupt与撤销并发、start join、media.stop、Closed、release顺序。TS撤销改为精准cancel，busy保留相同授权和资源供重试。首帧/Streaming判据和输入门控的MediaState.kt逐字节未改；批准、配对及start返回都不当作呈现。
- 四导航顺序、主题token、渐变/磨砂FeatureCard、身份弹层和80双列语义保持；新增监听/批准卡片位于远程协助原审批区之后。全局提示包含TS待批准请求，媒体挂载仍在导航分支外。

## 供86消费的精确共享接口

包名均为`io.github.chenming0v0.oreach.domain`。`MediaPlatformPort`所有方法、`MediaPlatformState`字段和`OreachApp`参数保持原签名；仅MediaAuthorization末尾增加两个带默认值字段，原八个位置参数顺序和类型不变：

```kotlin
enum class MediaAuthorizationSource { ControlPlane, Tailscale }
data class TailnetMediaIdentity(
    val currentNode: String,
    val localGeneration: ULong,
    val localIp: String,
    val peerIp: String,
    val peerName: String,
)
data class MediaAuthorization(
    val routeId: String, val profileId: String, val sessionId: String,
    val peerDeviceId: String, val peerPublicKey: String,
    val role: MediaRole, val generation: ULong, val expiresAt: Long,
    val source: MediaAuthorizationSource = MediaAuthorizationSource.ControlPlane,
    val tailnet: TailnetMediaIdentity? = null,
)
```

1. 官方/自建沿原ControlPlane默认值，tailnet=null；TS传source=Tailscale、tailnet真实view、peerDeviceId=stable peer ID，**profileId=""、peerPublicKey=""**，不填builtin:tailscale或临时公钥。builtin:tailscale仅沿已有SavedDevice来源标签使用，不进入授权或审批JSON。
2. source/tailnet是共享展示与匹配材料，不是授权能力；86继续从同Engine实际route取得79的不可伪造TailnetMediaOwner、lease/binding并保留Rust owner。普通JSON没有创建lease路径。
3. 只读核对当前`Chenova-Oreach/desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaBackend.kt:23`及`Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaBindings.kt:35`仍把原八项映射到现有FFI binding；当前`engine/ffi/src/assembly/tailnet.rs:122`从真实view核对来源，并要求profile/publicKey为空，与本轮输入一致。86无需为两个新增展示字段新增FFI参数；平台仍须完成自身源校验、owner保留和stop/release验收。
4. TS expiresAt是79估算的Unix秒展示期限，会随真实保活更新。平台以Rust lease有效性为准；共享不因expiresAt变化重建平台owner。首次start仍只在完整media_authorized后调用。
5. onUiDetached继续要求Application级所有者取消未完成connect（auth=null也处理），并在有TS auth时撤销本次session、停止/join/注销后释放owner。common不持原生句柄。

新增共享业务入口：`TailnetApprovalStore(engine, connections, scope, nowMillis=Clock...)`，公开state/updateTailscale/refresh/listen(port="46980")/stop/requestApproval/cancelApproval/confirmApproval/reject/cancel；`ConnectionStore.canApproveTailnet()`供界面可用性；内部acceptTailnet只由明确确认调用。`ConnectionState.tailnetSession`默认null；原LinkPhase未增加枚举项，沿Connecting/MediaAuthorized/Idle/Failed显示，避免破坏旧平台穷举when。

## 实际请求合同

| 操作 | 请求/读取 |
|---|---|
| routes | 原sources和target，media_session、include_tailscale、tailscale_port、tailscale_network=tcp；真实route限30秒 |
| connect | route_id、target_device_id、bind_addr、requested_grant=media_session、user_confirmed=true；TS不发送expected_peer_public_key/profile_id |
| tailnet_media sessions | `{ "op":"sessions" }`；仅读取收件箱，按当前登录代次丢弃旧回包 |
| tailnet_media get | `{ "op":"get", "session_id":"本次会话" }`；固定本次route/peer/role与完整身份 |
| tailnet_media listen | `{ "op":"listen", "port":46980 }`；实际用户可改端口，只在显式按钮调用 |
| tailnet_media accept | op/session_id/expected_revision/expected_peer_id/expected_grant=media_session/user_confirmed=true |
| tailnet_media reject | op/session_id/expected_revision/expected_peer_id |
| tailnet_media cancel | op/session_id；核对返回为同绑定终态 |
| tailnet_media stop | op=stop；stopped=true才清除监听状态，busy保留停止中供重试 |
| media.snapshot/events/stop | 沿71现有schema/context/ULong合同与真实首帧门控 |

revision/generation采用ULong JSON整数；初始connecting及其早期失败允许缺完整身份，但不能授予媒体。完整view必须`peer_id==peer_device_id`，禁止profile_id/peer_public_key字段；公开peer名称用于展示，授权根仍在Rust。

## 测试源码与静态证据

新增29项common测试，文件位于`Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/`：

| 文件 | 数量 | 覆盖 |
|---|---:|---|
| TailnetMediaDtoTest.kt | 7 | 真实简略/完整DTO、早期失败、旧字段兼容、伪造profile/key及协议/grant拒绝、ULong revision、lease登记前active pending、终态不复活、旧session/route/role/登录代次、无假首帧 |
| TailnetMediaConnectionTest.kt | 14 | TCP默认端口、明确同意、独立get轮询、保活不重复start、30秒过期/旧确认/重复消费、精准cancel/未知session断开、迟到get、旧session隔离、四终态、账号与TS退出隔离、cancel busy保留owner、错误peer/role、取消失败后拒绝迟到批准、查询失败回收 |
| TailnetApprovalTest.kt | 8 | 登录不监听/批准、显式listen和host审批字段/host本地route、终态关闭确认、到期禁accept、真实reject、退出后旧收件箱隔离、stop busy重试、缺host平台禁监听 |
| TailnetMediaFixtures.kt | 辅助 | 依79源码形状构造DTO，平台仅观察生命周期，没有成功呈现事件或帧计数 |

本机实际执行：

- `validate85.py`：完整tree-sitter解析66个Kotlin文件（43 commonMain + 23 commonTest），ERROR/缺失节点0；UTF-8/LF、无BOM/CR/尾随空白、末尾换行及限定git diff --check通过。原测试文件hash全部一致，新增29，合计123个测试方法。
- `review85.py`：源码静态合同核对25项通过，包括原平台方法和构造字段、默认新字段、TS空profile/key、真实79输入/view字段、get/cancel绑定、取消先撤销同意、续期不重启、无自动监听批准及无新增模拟首帧事件。
- AccountStore/AccountState/Identities、MediaState、Routes、ControlSessionStore、Theme、Navigation、FeatureCard、MineScreen、EnginePort等11个保护文件hash与开工相同。
- 本轮17个共享源码/测试及本报告之外没有写入项目文件。开工观察的workflow、构建/发布脚本、虚拟显示器变更及后续86平台变更由其他任务产生，未覆盖、回退或计入本轮。

静态记录均在`C:/Users/HEI/.fastctx/world/conversations/codex-ade684cb/scratch/`：`baseline85.json`、`original/`、`validate85.py`、`validation85.json`、`review85.py`、`review85.json`。静态结果明确compiled=false、tests_run=false。

## 原型shared-ui-contract同步交接

`design-preview`未写。已实际执行Python静态`design-preview/scripts/verify_contract.py`：按预期在13个变更文件处拒绝旧合同，完整输出在`scratch/contract85.log`。这项门禁当前未通过，须主流程完成下述适配与合同同步。当前合同仍保留80的40文件版本；本轮10个已有生产文件和3个新增生产文件需要主集成方核对后更新，最终应包含43个commonMain文件。下面给出逐文件最终SHA-256，**不能只刷新hash跳过DemoEngine/交互适配**。

主流程应先为DemoEngine增加tailnet_media的真实DTO形状与明确演示标记（至少sessions空列表可解析）；若验收媒体申请，需注入独立演示port并展示pending/明确host确认/active/取消与过期流程。旧TS诊断用例继续保持transport_ready/media_ready=false；改过的TS媒体入口文案、设备计数、host卡片和确认弹层需要独立点击验证。原型媒体成功不得用作真实首帧证据。更新合同后运行原preflight/verify_contract，不移除或绕开门禁。

以下路径相对`Chenova-Oreach/app/src/commonMain/`：

| 文件 | 状态 | SHA-256 |
|---|---|---|
| `kotlin/io/github/chenming0v0/oreach/App.kt` | 修改 | `a8c61de4ce0c44dc0f9c1219b01c29adbafc8469e6a042a0d129905e04ad5ea8` |
| `kotlin/io/github/chenming0v0/oreach/domain/ConnectionState.kt` | 修改 | `b0490f97dc3badf78b1415c51379e2eaad4aeebb432bd1ce0e35090463609aed` |
| `kotlin/io/github/chenming0v0/oreach/domain/ConnectionStore.kt` | 修改 | `35a6dfd3aa6dfb543435042b201a8f4aafb5cba18f07c680a371b3f7148d8b15` |
| `kotlin/io/github/chenming0v0/oreach/domain/EngineJson.kt` | 修改 | `45a475c57f930f7623a2c483b89406820e5b4261a02a686fe5f338d5e66580c7` |
| `kotlin/io/github/chenming0v0/oreach/domain/MediaPlatformPort.kt` | 修改 | `dacab800ff3ce932a67038b51f72c994ad763c2ff6add60840a791f98cea86f5` |
| `kotlin/io/github/chenming0v0/oreach/domain/MediaStore.kt` | 修改 | `b7cc3d1b5f21c01a4ed371cbc0cddf6485ba9b589378501af023c572dd883230` |
| `kotlin/io/github/chenming0v0/oreach/domain/RouteDiscovery.kt` | 修改 | `8636ee154118b799b17c01a5a9f37de0a8fe6b1807bb25241a7b0c0f777170cf` |
| `kotlin/io/github/chenming0v0/oreach/ui/ConnectionScreens.kt` | 修改 | `3719abd48ec8b25525943cea95cf6e1a0ba2d6bb3f524397f0b526050d8f5076` |
| `kotlin/io/github/chenming0v0/oreach/ui/DevicesScreen.kt` | 修改 | `0e59e4188aa601d144e5da311c690d83da362cafbe7cfc8aeea5bf1ac9ba86cf` |
| `kotlin/io/github/chenming0v0/oreach/ui/MediaControls.kt` | 修改 | `1f57aaadf4339fc35b7eae1e6931db42af770b5e874c81924c44ba50c159f065` |
| `kotlin/io/github/chenming0v0/oreach/domain/TailnetApprovalStore.kt` | 新增 | `e57a4de44cae566a38084d32390f5f0f38ee7b52880240f04fb53427aaad1713` |
| `kotlin/io/github/chenming0v0/oreach/domain/TailnetMediaSession.kt` | 新增 | `dc2c6873a004df145a63b62ca4b2b21e2ad65406e2013fdb470ce7e7eeab08b2` |
| `kotlin/io/github/chenming0v0/oreach/ui/TailnetMediaPanel.kt` | 新增 | `43361fa79b052f933e86e92ed72debcfeb81e56fc8723361357c930a8aea39c6` |

## 精确交付文件

以下路径均相对`C:/Users/HEI/Desktop/MoFo-Remote(2)/`，只包含本轮变更：

- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/App.kt`。
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ConnectionState.kt`。
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ConnectionStore.kt`。
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/EngineJson.kt`。
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaPlatformPort.kt`。
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaStore.kt`。
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/RouteDiscovery.kt`。
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/TailnetApprovalStore.kt`。
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/TailnetMediaSession.kt`。
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/ConnectionScreens.kt`。
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/DevicesScreen.kt`。
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/MediaControls.kt`。
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/TailnetMediaPanel.kt`。
- `Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/TailnetApprovalTest.kt`。
- `Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/TailnetMediaConnectionTest.kt`。
- `Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/TailnetMediaDtoTest.kt`。
- `Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/TailnetMediaFixtures.kt`。
- `control2/reports/85-shared-tailnet-media-ui.md`（本报告）。

## 主流程云端验收

整合85共享修改、86实际平台owner装配及79固定core后，在真正GitHub hosted runner执行（相对Chenova-Oreach）：

```bash
bash ./gradlew --no-daemon --stacktrace :app:desktopTest
```

预期保留原94项并执行新增29项，实际JUnit应123项且无失败/跳过。现有`.github/workflows/shared-ui-control2.yml`仅checkout远端ref；本轮禁止Git写入，不能把旧ref的结果计为这次验证。平台构建与79原10项用例按对应任务流程由主集成方统一执行。

原型由主流程先核对并同步shared-ui-contract与Demo夹具，再按80流程云端构建Wasm、执行既有31组交互/8项几何回归及新增媒体状态交互；保留390×844、1440×900截图、真实点击/滚轮/键盘、ARIA和trace。检查四导航、深色/卡片样式、身份优先级、真实peer分组、线路失效弹层及审批弹层可达性。

真实媒体在两个云端节点完成：host显式listen、client新route明确确认、host核对stable peer后accept、双方从pending到authorized、平台唯一owner/真实offer/系统权限、首帧及持续播放；再测reject、pending取消、offer/系统权限中取消、stop busy重试、TS退出/身份代次变化、旧route重复消费及新session重连。真实音频/输入/首帧证据由平台能力和实际呈现反馈给出，UI状态测试不替代。

签名：小辰 / 任务85，2026-11-29。共享实现与静态交付完成；以上云端执行及真实运行证据待主流程整合验收。
