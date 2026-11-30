# 90：共享正式 Tailnet UI 同步可预览原型

## 交付状态

2026-11-30。design-preview 适配任务85的共享 Tailnet 媒体接口，完成演示会话、媒体 port、演示证据标记及双平台交互用例。修改 design-preview 18 个文件，另更新本报告。旧31组交互定义保留，新增10组双平台媒体交互定义，总计41组；截图门禁从每平台47张提高至56张。8项几何回归及根 workflow 未改。

本机只进行了源码/文件审查、Python静态检查、合同与SHA-256校验及只读diff检查。`python -B design-preview/scripts/preflight.py`通过：Gradle wrapper校验、43份commonMain合同、85媒体接口/演示适配门禁、Python AST、JSON、文本编码和行尾检查均通过。`git diff --check -- design-preview`通过。没有运行Gradle、Node、浏览器、Wasm、应用或Playwright；本报告不把测试定义或静态结果写成测试通过。

## 实施方案与源码核对

实施前读取任务90、CLOUD-ONLY、UI-REQUIREMENTS、报告80/85/86及design-preview全部现存差异。核对85报告列出的13份共享生产文件、当前共源port/store/session/页面逻辑、原型DemoEngine、route discovery、字段定位与QA打包门禁。编辑前目标文件为UTF-8/LF、无BOM或CRLF；完成后再次检查，改动文件仍为UTF-8/LF、末尾换行齐全且无行尾空格。

实现顺序为：先让DemoEngine消费85的真实请求和DTO形状；接入只存在于内存中的Tailnet会话与`MediaPlatformPort`演示实现；按确认后的43份commonMain源更新shared-ui-contract；最后扩充交互、截图和演示证据门禁。原TS诊断流程继续使用`transport_ready`及`media_ready=false`。

## 共源合同与媒体流程

`shared-ui-contract.json`现在覆盖43份`commonMain`文件：报告85中的10份既有文件更新摘要、3份新增生产文件加入合同，原40份中其余30份摘要保持一致。合同保留`shared_ui_commit=3594987a781260e2a8e5f723d8eddb1fb7d583ea`来源标识；当前文件摘要逐一对应本地43份源码。合同文件SHA-256为`c246b6697abb93a9914dda3c4c8205a97e7ef75eefd6beda4b933b87f15b0fc8`。

报告85列出的13个接口文件摘要如下，全部与85报告中的值一致：

| commonMain相对路径 | SHA-256 |
|---|---|
| `kotlin/io/github/chenming0v0/oreach/App.kt` | `a8c61de4ce0c44dc0f9c1219b01c29adbafc8469e6a042a0d129905e04ad5ea8` |
| `kotlin/io/github/chenming0v0/oreach/domain/ConnectionState.kt` | `b0490f97dc3badf78b1415c51379e2eaad4aeebb432bd1ce0e35090463609aed` |
| `kotlin/io/github/chenming0v0/oreach/domain/ConnectionStore.kt` | `35a6dfd3aa6dfb543435042b201a8f4aafb5cba18f07c680a371b3f7148d8b15` |
| `kotlin/io/github/chenming0v0/oreach/domain/EngineJson.kt` | `45a475c57f930f7623a2c483b89406820e5b4261a02a686fe5f338d5e66580c7` |
| `kotlin/io/github/chenming0v0/oreach/domain/MediaPlatformPort.kt` | `dacab800ff3ce932a67038b51f72c994ad763c2ff6add60840a791f98cea86f5` |
| `kotlin/io/github/chenming0v0/oreach/domain/MediaStore.kt` | `b7cc3d1b5f21c01a4ed371cbc0cddf6485ba9b589378501af023c572dd883230` |
| `kotlin/io/github/chenming0v0/oreach/domain/RouteDiscovery.kt` | `8636ee154118b799b17c01a5a9f37de0a8fe6b1807bb25241a7b0c0f777170cf` |
| `kotlin/io/github/chenming0v0/oreach/domain/TailnetApprovalStore.kt` | `e57a4de44cae566a38084d32390f5f0f38ee7b52880240f04fb53427aaad1713` |
| `kotlin/io/github/chenming0v0/oreach/domain/TailnetMediaSession.kt` | `dc2c6873a004df145a63b62ca4b2b21e2ad65406e2013fdb470ce7e7eeab08b2` |
| `kotlin/io/github/chenming0v0/oreach/ui/ConnectionScreens.kt` | `3719abd48ec8b25525943cea95cf6e1a0ba2d6bb3f524397f0b526050d8f5076` |
| `kotlin/io/github/chenming0v0/oreach/ui/DevicesScreen.kt` | `0e59e4188aa601d144e5da311c690d83da362cafbe7cfc8aeea5bf1ac9ba86cf` |
| `kotlin/io/github/chenming0v0/oreach/ui/MediaControls.kt` | `1f57aaadf4339fc35b7eae1e6931db42af770b5e874c81924c44ba50c159f065` |
| `kotlin/io/github/chenming0v0/oreach/ui/TailnetMediaPanel.kt` | `43361fa79b052f933e86e92ed72debcfeb81e56fc8723361357c930a8aea39c6` |

合同门禁现在除逐项比对43份SHA外，还核对`MediaAuthorization`原八个位置参数顺序及末尾默认字段、`TailnetMediaIdentity`、真实`TailnetMediaSession`解析、`TailnetApprovalStore`、`ConnectionStore.acceptTailnet`、MediaStore撤销路径、TCP/46980 route和明确确认调用。它也检查预览适配确实接入这些接口，避免仅刷新摘要掩盖接口变化。

演示client route使用`requested_grant=media_session`、`tailscale_network=tcp`、默认端口46980和30秒有效期。拨号必须再次提交`user_confirmed=true`；Tailscale请求不带`profile_id`或`expected_peer_public_key`，route验证后即消费。预览只提供Tailnet媒体流程，官方/自建媒体route显示为不可用，不会落入没有对应演示会话的拨号分支。

`DemoTailnetMedia`接收`sessions/listen/get/accept/reject/cancel/stop`，并经共享UI触发操作：登录后`sessions`为空，不会自动listen或accept；host点击监听后才出现待审申请；host确认前显示peer名称、stable ID、会话、revision和期限；client由带“演示伙伴”标记的控制项模拟远端明确批准或拒绝。Connecting使用79的简略DTO，后续状态补齐完整身份与generation。到期、取消和拒绝返回对应终态。

演示MediaPlatform沿共享`MediaStore`的start/interrupt/stop/release生命周期工作。client只进入`waiting_for_frame`，host只进入`awaiting_permission`；`media.snapshot`固定`frames_presented=0`、`audio_frames_played=0`、呈现时钟为空，`media.events`始终为空。所有DTO轨迹都带`evidence_kind=prototype_demo`、`demo=true`、`real_media_evidence=false`；打包门禁拒绝缺少这些标记或出现非零帧、音频帧、播放状态及媒体事件。演示批准和媒体授权不会生成首帧或真实媒体证据。

状态示例（以下仅列关键字段，ID和地址为演示值）：

```json
{
  "sessions_result": {"source":"tailscale","sessions":[]},
  "listen_result": {"source":"tailscale","protocol":"oreach-tailnet-media/1","listening":true,"address":"100.64.0.1:46980"},
  "client_pending": {"source":"tailscale","grant":"media_session","media_ready":false,"session_id":"demo-session","route_id":"demo-route","peer_id":"demo-tailnet-peer","peer_device_id":"demo-tailnet-peer","peer_name":"演示 Tailnet 工作站","role":"client","state":"pending","status":"media_pending","protocol":"oreach-tailnet-media/1","transport":"tailscale","revision":2,"generation":1,"current_node":"demo-node","local_generation":1,"local_ip":"100.64.0.1","peer_ip":"100.64.0.2","expires_at":1890000120},
  "client_active": {"source":"tailscale","grant":"media_session","media_ready":false,"session_id":"demo-session","route_id":"demo-route","peer_id":"demo-tailnet-peer","peer_device_id":"demo-tailnet-peer","peer_name":"演示 Tailnet 工作站","role":"client","state":"active","status":"media_authorized","protocol":"oreach-tailnet-media/1","transport":"tailscale","revision":4,"generation":1,"current_node":"demo-node","local_generation":1,"local_ip":"100.64.0.1","peer_ip":"100.64.0.2","expires_at":1890000065},
  "media_snapshot": {"phase":"waiting_for_frame","statistics":{"frames_presented":0,"audio_frames_played":0,"last_presented_monotonic_us":null}}
}
```

旧TS诊断响应仍为`status=transport_ready`、`source=tailscale`、`transport=tailscale`、`media_ready=false`。既有TS用例改从远程协助页的高级诊断表单查询线路，因为85将设备卡入口改成远控申请；测试仍检查缺端口拒选、有效TCP诊断线路及`transport_ready`，交互组数不变。输入定位也按当前远控卡与诊断卡的重复设备/端口字段顺序更新。

## QA定义与静态结果

`qa/tailnet-media.spec.mjs`新增每平台5组：client申请并pending后取消、消费route后刷新并重新选择/确认/批准、client拒绝、client批准到期、host明确listen并批准、host拒绝。测试断言request DTO、host稳定peer绑定、终态、空sessions、媒体port调用、等待首帧/系统权限状态及零帧/零音频/空事件。配合原31组，共41组；`verify_qa.py`要求41份逐动作记录，其中40组应用Canvas交互，原外框用例仍要求双平台截图。新增9种媒体截图场景，使每平台门禁从47增至56。

静态计算核对：原四份spec仍为31组（accounts 10、control-plane 8、preview 7、tailscale 6）；新spec为10组；截图scene清单为原47项加9项媒体场景。8项几何回归源文件与Git状态未变，根workflow未变。以上是源码定义和门禁数字，**不是Playwright或几何测试的运行结果**。

## design-preview文件与SHA-256

以下路径相对`C:/Users/HEI/Desktop/MoFo-Remote(2)/`。共18份design-preview文件：13份修改、5份新增。合同文件摘要亦列在本表。

| 状态 | 文件 | SHA-256 |
|---|---|---|
| 修改 | `design-preview/README.md` | `9160a40cffc484bd8e06a2fdaa1f1b756e2a549ca0e62f3942837e571a1fe327` |
| 修改 | `design-preview/qa/interactions.mjs` | `74a350b64fbca0a267d9ff02920d8b896654724709419ac7dd8be8ac64f95594` |
| 修改 | `design-preview/qa/tailscale.spec.mjs` | `ab3a5f6e1f28ed39f65f5da528774747522390c09caca659bf126f2d5c36f4d3` |
| 新增 | `design-preview/qa/tailnet-media.spec.mjs` | `23dae450622210c3116da3afab84f535087ca41c92ec182df2b52175fa33355c` |
| 修改 | `design-preview/scripts/package_preview.py` | `d2d1a8a67d5d063d135875b9e02232b4a94a16a93f1c380c030c3a36b0ca9380` |
| 修改 | `design-preview/scripts/verify_contract.py` | `189a7ecaa98b78d3fa5b108b092f8221024b8f6942d9e110cb84502f51269fb0` |
| 修改 | `design-preview/scripts/verify_qa.py` | `2bb6471e0b2d84837f2d1eebe0967cf32b609a065894ca6cb9e491adcbac2303` |
| 修改 | `design-preview/shared-ui-contract.json` | `c246b6697abb93a9914dda3c4c8205a97e7ef75eefd6beda4b933b87f15b0fc8` |
| 修改 | `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoAudit.kt` | `aa23766f1aafae6a44667fec51dac81b7afbe8a6a2c43150398acfdadeb7c33d` |
| 修改 | `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoConnection.kt` | `50fc04e70b9409f0082a950b41ac180cc3da3d277865f0e52106609a18e887a5` |
| 修改 | `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoEnginePort.kt` | `9cb7a94e8035abd35055943c8b0f8d3c355b3326796961fb3cf31bb08d361231` |
| 修改 | `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoFixtures.kt` | `48ea391935b618fc76e57ede0c2cac29bfadf5d780c2e28cd83c227d4265c3b3` |
| 修改 | `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoRoutes.kt` | `76165e15657d5890205fab551713ccc06648e84bde4e1a1722f9d91e38ff56a1` |
| 修改 | `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/Main.kt` | `84ccb04f50e0c98e20da4409817af6815c562f51d4434eb038c62626437ee96b` |
| 新增 | `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoMediaPlatform.kt` | `6d7e42e8affa9c3818c2782e672f00e88bf15cf88ad8b940671ce0f8b9caae2f` |
| 新增 | `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoTailnetMedia.kt` | `a68ac2b3f21fdd8e9656b574cdb17f70897c5a988bf58433d653777208937356` |
| 新增 | `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoTailnetPeerPanel.kt` | `0da33ccb4acd635f7c8fe77e8eee61d2fabeee8842ce5856369a87cb247d77c5` |
| 新增 | `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoTailnetSession.kt` | `234ac1a9e72db315ea7d1a1f66a89e19c95f7aeab2750baa7f42cbb13728ca53` |

## 云端待验

主集成方固定最终root SHA与Oreach gitlink后，在GitHub执行design-preview既有流程：preflight clean-source、Wasm构建与依赖收集、8项几何回归、41组Playwright交互、Windows 1440×900和Android 390×844各56张截图、ARIA/trace/脱敏DTO和打包finish门禁。要求41/41无失败、skip或flaky；本地静态检查不能替代这些结果。

实际Tailnet网络、host/client平台owner、系统权限、媒体offer/配对、首帧持续呈现、音频/输入和资源回收仍按85/86交由真正云端双端验收。本文中的批准、peer、地址、状态和media port均为预览内存演示值，不能作为真实媒体或网络通过证据。

实施期间未进行Git写入、提交、推送或workflow触发，也未联系或派生代理。geometry.mjs、geometry.test.mjs及`.github/workflows/prototype-control2.yml`保持原状。
