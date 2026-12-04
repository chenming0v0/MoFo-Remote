# 任务153：预览共源合同同步与官方线路正向交互

日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；根仓分支 `dev2`。

## 执行结果

根仓预览合同已与当前 Oreach `commonMain` 字节同步，45个路径逐项一致，缺失0、额外0。任务149与150的独占范围均明确禁止改动 `commonMain`；当前45份源码摘要与 review147 逐项一致。聚合 SHA-256 为 `cb48ba05bc5f052bd692097b46486417701d978f861bd2391c6755bec95914f8`，按 `commonMain/kotlin` 相对路径的 POSIX 字符串升序连接路径字节与文件字节后计算。`verify_contract.py` 和 `preflight.py` 的排序键已固定为相同的相对 POSIX 路径，使 Windows 与 hosted Python 得到一致摘要。

与旧合同相比只有3份摘要变化，逐项对应 report146 中的当前 Oreach diff；其摘要也与 review147 记录相同：

| commonMain 文件 | 旧合同 SHA-256 | 当前 SHA-256 | 对应改动 |
|---|---|---|---|
| `domain/AccountStore.kt` | `a9d0a1c5e16ea973f7f92ad614eb4cda3e398564c3453931987dbf762068d649` | `267c03bcbb699c7caa713eb0e9050a7391c3fb71520899e62f0d7f6b671fa979` | report146：profile地址/信任配置更新、密码显隐版本、取消时继续完成本地凭据与配置清理。 |
| `domain/EngineJson.kt` | `45a475c57f930f7623a2c483b89406820e5b4261a02a686fe5f338d5e66580c7` | `cd4c5884b8ced995eaaa11700dea7d55491ec4c8fe53f19be88eff4a9724526a` | report146：`Notice` 增加远端诊断代码。 |
| `ui/Components.kt` | `a315f8295b505c0a624037c3a6b727249b71e5e7e0d46e61e01cd3ccab067b72` | `30622d9ea1965a4ed6ce5c189360e7bf03e8aa558d3d398f971678ad5dea407a` | report146：操作提示展示远端诊断代码。 |

下表为最终合同全部45项：

| commonMain Kotlin 相对路径 | SHA-256 |
|---|---|
| `kotlin/io/github/chenming0v0/oreach/App.kt` | `90665249711d070c8b93d4eb6aad526ef44d017de8103c3c49eda8435a23af7f` |
| `kotlin/io/github/chenming0v0/oreach/EnginePort.kt` | `c6f336557f5818c0f04bba18aab6f42c48b5b9b129c8a1d1c3db476ec3b3aa81` |
| `kotlin/io/github/chenming0v0/oreach/domain/AccountControl.kt` | `732bfbc82b76f7670c7abdf3b35e4e98ffc6509a4cc01fdb49d21053e8cd45e7` |
| `kotlin/io/github/chenming0v0/oreach/domain/AccountState.kt` | `b55b849c7d317b6c026bcc252a15737a2676e9787a96ed6eea261dedf98485f4` |
| `kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt` | `267c03bcbb699c7caa713eb0e9050a7391c3fb71520899e62f0d7f6b671fa979` |
| `kotlin/io/github/chenming0v0/oreach/domain/BackendClient.kt` | `8ebc57ba4307179ccabf4144a01592d794304b5523d0a4c9b4eba7de90bae147` |
| `kotlin/io/github/chenming0v0/oreach/domain/ConnectionState.kt` | `b0490f97dc3badf78b1415c51379e2eaad4aeebb432bd1ce0e35090463609aed` |
| `kotlin/io/github/chenming0v0/oreach/domain/ConnectionStore.kt` | `35a6dfd3aa6dfb543435042b201a8f4aafb5cba18f07c680a371b3f7148d8b15` |
| `kotlin/io/github/chenming0v0/oreach/domain/ControlPlaneClient.kt` | `050a643e9f358eaf3b62e4ea9de8762eb435d0e57ec0395a09ea1b8b30409aef` |
| `kotlin/io/github/chenming0v0/oreach/domain/ControlPlaneModels.kt` | `126a93a2f3d70bdb665acc3ac5f46ea7f679fc75703b6c0ba979fed738ec8a77` |
| `kotlin/io/github/chenming0v0/oreach/domain/ControlSessionStore.kt` | `186f201e211a014f71955c0820f5b24bfc17381a657e4144ae8e7f22642634a5` |
| `kotlin/io/github/chenming0v0/oreach/domain/DeviceLibrary.kt` | `57856d75fc1e9f0fde204c7cbfe4120d66bd48b866a937c923b499a8ab07a57e` |
| `kotlin/io/github/chenming0v0/oreach/domain/Devices.kt` | `6c0ed6c090297cd1d833fe6ebc1c6910e6b2e3ec195db55f72f6782e41d3f626` |
| `kotlin/io/github/chenming0v0/oreach/domain/EngineJson.kt` | `cd4c5884b8ced995eaaa11700dea7d55491ec4c8fe53f19be88eff4a9724526a` |
| `kotlin/io/github/chenming0v0/oreach/domain/Identities.kt` | `eb37102ce72640bd2d140e064845be5a2d95c136390646cda8e30357ea9319e5` |
| `kotlin/io/github/chenming0v0/oreach/domain/Latency.kt` | `e129ab987e6890dd89a6f2375afa2e77b56384cde0ccf8c0145be3eb1cb4308f` |
| `kotlin/io/github/chenming0v0/oreach/domain/MediaPlatformPort.kt` | `dacab800ff3ce932a67038b51f72c994ad763c2ff6add60840a791f98cea86f5` |
| `kotlin/io/github/chenming0v0/oreach/domain/MediaState.kt` | `7738ab77e31b5ed1905afb37a603679ad06a08c7de89f936a5f033597043856e` |
| `kotlin/io/github/chenming0v0/oreach/domain/MediaStore.kt` | `b7cc3d1b5f21c01a4ed371cbc0cddf6485ba9b589378501af023c572dd883230` |
| `kotlin/io/github/chenming0v0/oreach/domain/PasswordDisplayResult.kt` | `627ac084448962a902d0a46f09cfbc9fb4390f362b233ddc4933e0997245685d` |
| `kotlin/io/github/chenming0v0/oreach/domain/PeerTrustStore.kt` | `a12b6e7430d3d46cf08557553760225eac24131eb9ed8dbc59829f4d122fc736` |
| `kotlin/io/github/chenming0v0/oreach/domain/Preferences.kt` | `b53415a32e60c9f6d2445fab19d3fc5a3b7377535e8d2983b822f3f8788cb596` |
| `kotlin/io/github/chenming0v0/oreach/domain/RouteDiscovery.kt` | `8636ee154118b799b17c01a5a9f37de0a8fe6b1807bb25241a7b0c0f777170cf` |
| `kotlin/io/github/chenming0v0/oreach/domain/Routes.kt` | `850bbd3dc8054c5d1eeba8859682b773b60731d28cf309643c5b1416afd550df` |
| `kotlin/io/github/chenming0v0/oreach/domain/ServerProfiles.kt` | `f1e1b031d3619199dfb7a946170c3849b21a14fe7555f9f509df38c3d9a84309` |
| `kotlin/io/github/chenming0v0/oreach/domain/TailnetApprovalStore.kt` | `e57a4de44cae566a38084d32390f5f0f38ee7b52880240f04fb53427aaad1713` |
| `kotlin/io/github/chenming0v0/oreach/domain/TailnetMediaSession.kt` | `dc2c6873a004df145a63b62ca4b2b21e2ad65406e2013fdb470ce7e7eeab08b2` |
| `kotlin/io/github/chenming0v0/oreach/domain/TailscaleState.kt` | `2b15024313f7b7d700dcc6c07af61968c470a6b61dde1166fe526b7896a12ad3` |
| `kotlin/io/github/chenming0v0/oreach/domain/TailscaleStore.kt` | `e550dbaa8a32a62b90e9a1902b1ea90c678fabd7be75501b05b0284a7943c0fa` |
| `kotlin/io/github/chenming0v0/oreach/ui/AccountScreen.kt` | `398b23463bc67d3e46436e6eac5b42767170f3616e27808f71e64a9ca6f454b9` |
| `kotlin/io/github/chenming0v0/oreach/ui/Components.kt` | `30622d9ea1965a4ed6ce5c189360e7bf03e8aa558d3d398f971678ad5dea407a` |
| `kotlin/io/github/chenming0v0/oreach/ui/ConnectionScreens.kt` | `3719abd48ec8b25525943cea95cf6e1a0ba2d6bb3f524397f0b526050d8f5076` |
| `kotlin/io/github/chenming0v0/oreach/ui/ControlSessionsPanel.kt` | `99174f068bbb8c06afb9895f6131b04f657f7e5df8e3d3052c915025e942f1e3` |
| `kotlin/io/github/chenming0v0/oreach/ui/DevicesScreen.kt` | `0e59e4188aa601d144e5da311c690d83da362cafbe7cfc8aeea5bf1ac9ba86cf` |
| `kotlin/io/github/chenming0v0/oreach/ui/FeatureCard.kt` | `0aef0417ec3ec7d1bf8162e1db1b9dd9fd5c6bee85d29c88b460360c3fa4e416` |
| `kotlin/io/github/chenming0v0/oreach/ui/MediaControls.kt` | `1f57aaadf4339fc35b7eae1e6931db42af770b5e874c81924c44ba50c159f065` |
| `kotlin/io/github/chenming0v0/oreach/ui/MineScreen.kt` | `21def493d38dc48b382441a7b15ead3982f153e3e553715454a9162feba1d679` |
| `kotlin/io/github/chenming0v0/oreach/ui/Navigation.kt` | `af68425cd6a5ae45171d695b752e998980aea896e6a13d4fa91318d63095f447` |
| `kotlin/io/github/chenming0v0/oreach/ui/PasswordVisibilityState.kt` | `0b15de94e628b1dbede0fef49840c947964d2b20466ebe7eb75f5ff384820b6b` |
| `kotlin/io/github/chenming0v0/oreach/ui/RouteCard.kt` | `8161cf8f70950ebef85dfdf8b96f3ce1d7e51f7b1e8e11933a7f999aeed75479` |
| `kotlin/io/github/chenming0v0/oreach/ui/SavedDevices.kt` | `c973681f02a50688dd35c548db4443e0831e71f172951cce7ba53825db68e710` |
| `kotlin/io/github/chenming0v0/oreach/ui/SettingsScreen.kt` | `f793a86d0e1636c3783d7ed8bb8eb3aee39e18765291b9ff6acb1e72540b0ad9` |
| `kotlin/io/github/chenming0v0/oreach/ui/TailnetMediaPanel.kt` | `43361fa79b052f933e86e92ed72debcfeb81e56fc8723361357c930a8aea39c6` |
| `kotlin/io/github/chenming0v0/oreach/ui/TailscalePanel.kt` | `9394b69172a1c886cbb448452f226b5aedddf31d5dee6748e49ae2daacc5a5ef` |
| `kotlin/io/github/chenming0v0/oreach/ui/Theme.kt` | `31807642de4c6e1cd0b250e168f22d9a88d3caa9f3a9baf1c3033adc1de4d006` |

## 官方线路正向回归

`qa/control-plane.spec.mjs` 在现有 `sizes` 双视口循环中增加一项官方线路场景，分别用于 Windows 1440×900 与 Android 390×844：先在远程协助页设置官方演示设备并查询线路，再切换到“服务器”，通过现有 `RouteCard` 真实 Canvas 点击选中“官方演示服务”，断言可用状态和服务器 HTTPS 演示耗时 `6.25 ms`，并保存 `official-route-selected` 截图。随后返回远程协助并拨号，检查 UI 状态从 `awaiting_approval` 到 `connected`，连接请求与响应携带同一 `route_id`、`source=official` 和 profile `demo-official`。

该路线的 DTO 明确要求 `evidence_kind=prototype_demo`、`demo=true`、`real_media_evidence=false`；6.25 ms 字段的目标是服务器 HTTPS 请求，设备加密 RTT 在未发送探测前仍显示“待测速”。该演示场景不访问真实服务器或媒体，不产生真实网络或媒体证据。自建路线、Tailscale路线、未登录与身份优先级场景继续保留。

原基线41组交互/40组 Canvas 场景新增每视口1组，Playwright 配置预期为43组/42组；运行门禁以41/40为最低数，unexpected、skipped、flaky仍须为0。几何回归维持8项。必需截图清单由每视口57张增至58张，新增官方线路选中图；打包器对Windows和Android共用同一清单。密码与Auth Key敏感测试仍关闭 trace、video、失败截图；截图 helper 继续检查敏感文本，`package_preview.py finish` 继续递归扫描结果、trace和嵌套ZIP。

## 静态验证

- `cd design-preview && python -B scripts/preflight.py`：退出码0。输出：`Gradle 9.7.0 Wrapper 和分发校验值一致。`、`当前共享UI合同一致：45文件；Tailnet接口、密码显隐与媒体授权合同已核对`、`静态检查通过；共享 Kotlin 文件 45 个，内容摘要 cb48ba05bc5f052bd692097b46486417701d978f861bd2391c6755bec95914f8`。该命令只读取校验值、源码和配置，不启动 Gradle。
- `cd design-preview && python -B scripts/verify_contract.py`：退出码0，输出`当前共享UI合同一致：45文件；Tailnet接口、密码显隐与媒体授权合同已核对`。
- `cd design-preview && python -B scripts/test_verify_qa.py`：7/7通过，覆盖合成Auth Key负例、嵌套trace ZIP递归检查、143录制关闭、41/40最低门槛、8项几何和58张截图清单，以及官方线路正向回归定义与演示证据边界。
- 临时 Python 标准库夹具：用 `Z.kt` 与 `a.kt` 验证相对POSIX路径排序，结果通过，确认 Windows 大小写不敏感的 `Path` 比较不会改变合同摘要。
- 根仓本轮限定 `git diff --check`：退出码0；Oreach 三份摘要变化文件的只读 `git diff --check`：退出码0。
- preflight 同时完成 `design-preview` 下 Python AST、JSON、UTF-8、LF、BOM及尾随空白扫描，全部通过。任务目标文件也为 UTF-8/LF，无BOM、CRLF、裸CR或尾随空白。
- `cd design-preview && python -B scripts/preflight.py --require-clean-source`：退出码1。wrapper与45文件合同均通过后，在 gitlink 一致性检查停止；根仓 HEAD `533298ced50a94267721b7778c356dddde1c0189` 记录的 Oreach gitlink 为 `ac7ff0088572f54b6c7a04ffa74317a8f1e9a164`，本地 Oreach HEAD 为 `7e098535ca24a7b35610494f42b936c0c611a193`。Oreach 当前工作树有未提交差异，因此严格 clean-source 与 hosted集成验收仍待最终提交并同步根仓 gitlink。

没有运行 Node、Playwright、Wasm、Gradle、浏览器、应用、媒体、Sunshine/Moonlight、模拟器或驱动。新增浏览器交互及截图尚未在本地运行；43/42为测试定义增量，真实运行统计、8/8几何结果和两平台58张截图待同一新集成 SHA 的 GitHub-hosted `prototype-control2.yml` 验收。workflow还需确认 clean-source、预览打包以及最终交付ZIP递归脱敏通过。未提交、未推送、未触发workflow、未修改 Oreach 源码，也未联系或派生代理。

## 本任务修改路径

- `design-preview/README.md`
- `design-preview/qa/control-plane.spec.mjs`
- `design-preview/scripts/package_preview.py`
- `design-preview/scripts/preflight.py`
- `design-preview/scripts/test_verify_qa.py`
- `design-preview/scripts/verify_contract.py`
- `design-preview/scripts/verify_qa.py`
- `design-preview/shared-ui-contract.json`
- `control2/tasks/153-preview-contract-and-official-route.md`
- `control2/reports/153-preview-contract-and-official-route.md`
