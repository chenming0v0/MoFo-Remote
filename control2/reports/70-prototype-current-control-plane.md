# 70：共源原型适配当前真实控制面 UI

## 实施前方案与行尾检查

工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；根分支 `dev2`，读取时根 HEAD `5fde4c7`、Oreach HEAD `53ce0c2`（包含共享 UI 提交 `3594987`）。已完整读取任务70、CLOUD-ONLY、UI-REQUIREMENTS、report61、report64、原型README及引用的report47，并核对当前共享控制面、账号、连接、审批、线路、TS源码和真实core DTO。

1. 保留全部 commonMain 共源编译与任务64 Canvas命中、键盘输入、滚动/语义稳定证据。入口按显式演示平台注入 LocalDevice。
2. 演示接口按当前合同拆分：backend仅账号；control_plane负责注册、设备分页、租约、profile会话与审批、退出/撤销；routes签发目标/profile/期限绑定的不透明ID；tailscale负责初始化、登录状态、peer与测量。保留手动邀请及原错误场景。
3. 更新当前正式UI的控件文字和表单定位，保留原17组功能及双平台各29张截图，补充审批、选线、TS登录/优先级及profile隔离的真实UI点击场景和脱敏DTO证据。演示网络状态只能由EnginePort响应驱动，验收不写应用内部状态。
4. 加入当前共享合同静态同步门禁、截图/测试门禁与适用的临时复现校验。编译及浏览器运行仅由主集成方提交后在GitHub Actions执行；本轮交付准确命令与待验清单。

写范围：`design-preview/**`、必要时`.github/workflows/prototype-control2.yml`，以及本报告。所有shell通过`fastctx on hei1491`。不执行Git写入、提交、推送、联系或派遣代理。

修改前 `git diff --check -- design-preview .github/workflows/prototype-control2.yml` 通过。76个文本源/配置基线中，仅原有`design-preview/gradlew.bat`为CRLF（82行），其余UTF-8/LF，无BOM/孤立CR；保留bat行尾。哈希基线：`C:/Users/HEI/.fastctx/world/conversations/codex-2a37f0e0/scratch/baseline70.json`。任务64已有修改直接延续。

## 实施结果

已完成原型源码、正式UI交互用例与交付门禁适配，并完成本机静态检查。原17组测试及每平台29张截图功能全部保留；新增双平台各7组，共31组、每平台47张指定截图。**31组执行结果、Wasm编译和实际截图仍待主集成方整合提交后在GitHub验证。** 本轮没有触发旧提交、生成成功运行声明或可运行交付包。

工作期间发现并只读核对了共享区后续媒体UI变更：设备卡改为直接进入远控、详情另设按钮；诊断与邀请监听折叠到高级入口；routes增加`requested_grant`，审批增加`expected_grant`，App增加可选媒体port。原型继续编入当前全部共享源码，并已适配这些入口与字段。未修改共享区；`shared-ui-contract.json`记录最终核对的40个共享文件字节摘要，包含后续媒体UI的工作区内容。主集成方必须将这些内容一起整合；之后共享源码再变动时，preflight会列出变动文件，要求先重新核对原型。

### 改动

- Main显式注入`LocalDevice`，Windows/Android分别使用演示名称和实际平台参数。默认深色、四导航、主题偏好、渐变/磨砂实现仍来自正式commonMain。
- backend只处理账号HTTP登录/验证/退出；设备分页改为`control_plane.list`，原cursor原值传递断言保留。注册、status、sessions、监听、批准/拒绝/关闭、退出/撤销按profile隔离。
- 分拆`DemoControlPlane`、`DemoDevices`、`DemoSessions`、`DemoRoutes`、`DemoTailscale`、`DemoConnection`；演示Kotlin单文件最大121行。设备ID按Ornova的`SHA256("ornova/device/v0\0" + public_key)`生成，账号/实例/会话为16字节hex，账号token使用a1_加43字符格式。虚拟公钥与设备摘要互相一致，不生成真实私钥。
- routes每次返回新ID，绑定目标、注册代次/TS登录代次、30秒有效期和grant；连接只接受所选ID。控制面显示awaiting_approval后模拟伙伴批准；probe回包绑定route/session/peer和毫秒时间。TS只进入transport_ready、media_ready=false。
- TS初始化与授权URL保持未登录；正式Auth Key输入动作后返回演示Running身份和peer。测量区分未测、成功、过期、不可达。退出清除peer，置顶身份通过正式store回退。
- 当前媒体入口可显示media_session线路查询结果，但不注入媒体平台port。正式“请求远程控制”按钮不可用，测试实际点击后确认没有connect/media调用；保留真实平台未装配提示。原型不生成Streaming/首帧/媒体成功证据。
- 保留任务64的几何计算、Shadow DOM穿透命中、语义稳定等待、真实滚轮、backing field焦点与值验证。更新新版输入顺序与高级入口展开；设备卡中的详情子按钮独立点击。长页面滚轮上限48次，连续3次不动仍失败；单组上限360秒、retries=0；workflow上限90分钟。
- 只读脱敏`demo-dto.json`与`interactions.jsonl`配对保留。finish要求31组结果无失败/跳过/flaky、两平台指定图齐全、30组应用真实Canvas/键盘证据和1组外框证据；不接受未脱敏凭据。BUILD-INFO包含共享合同与证据类别。

### DTO对照

| 当前正式调用 | 演示实现与核对字段 | 证据 |
| --- | --- | --- |
| backend POST `/v0/auth/login` / GET `/v0/account` | URL、HTTP方法、各profile独立token；access_token、Bearer、expires_at秒、account_id/username/created_at | 正式账号表单输入、登录注册与退出隔离断言 |
| control_plane register | source.profile_id/url/fingerprint?/certificate_pem?、token、display_name/platform；返回profile/source/origin/instance/account/device.identity_key/registered/expires_at/lease/listening_until/polling_until/sessions/error | localDevice平台与名称、首次注册、刷新复用 |
| status / sessions / list | profile_id；list可带cursor；status公开快照、sessions.items、list.items/next_cursor，online/accepting_sessions/lease_expires_at | 原分页/租约过期断言，注册与会话刷新 |
| listen / stop_listening | profile_id、120秒窗口；返回lease_expires_at/heartbeat_after_seconds/listening_until | 点击开启、查看收到请求、停止窗口 |
| accept | profile_id/session_id/expected_revision/expected_peer_public_key/user_confirmed/idempotency_key/bind_addr，兼容默认diagnostic_echo及当前expected_grant | 弹层取消不发送accept；确认后验证版本、公钥、profile、session及grant |
| reject / close | reject的revision与幂等键；close的reason=user_cancelled；按会话profile修改 | 官方为当前服务器时拒绝自建请求，官方sessions仍空；关闭原因可见 |
| logout / revoke | profile_id，revoke另带device_id；logged_out或revoked，注册退出返回remote_revocation=pending | 自建退出后官方可刷新、置顶回退；不宣称远端撤销完成 |
| routes | target_device_id/sources/include_tailscale、TS端口/网络/邀请可选；当前媒体入口可带requested_grant | route_id、available、source/profile_id/target/path/grant/expiry与latency对象严格对应；HTTPS失败项遵循当前core的self_hosted来源 |
| connect(route_id) | route_id/target_device_id/bind_addr及可选pin；不把profile或token混入拨号 | 实际选择ID进入请求；awaiting_approval→connected；TS为transport_ready |
| connect(invite) / listen / probe | 保留手动邀请合同与缺省公钥修复；probe返回message/rtt_ms，选线时附route/session/peer/target=device/measured_at | 原连接、错误、取消、18.42ms演示RTT与目标变更清除断言 |
| tailscale | initialize/snapshot/login_interactive/login_auth_key/logout/ping；Snapshot含logged_in/display_name/login_url/backend_state/local_addresses/peers；Measurement扁平字段path/rtt_ms/measured_at/measurement_state/derp_region/target_ip | 真实输入Auth Key、授权URL不当作登录、peer测速、缺端口拒选、UDP/TCP及退出 |

routes的generated_at/expires_at与测量时间为Unix毫秒；注册、租约、会话与监听期限为Unix秒。6.25ms/18.42ms/24.75ms均为明确标记的演示值。

### 已执行静态检查

1. 14个预览Kotlin和3个Gradle KTS共17文件经tree-sitter解析，ERROR/缺失节点为0。此为语法检查，Kotlin类型与Compose/Wasm编译留在云端。
2. `python -B design-preview/scripts/preflight.py`通过：Wrapper摘要、共源引用、当前共享UI合同、Node/npm/Binaryen配置、Python AST、JSON与行尾检查。
3. 全部QA MJS、preview.mjs、boot.js经`node --check`通过；workflow YAML解析、ubuntu-24.04、contents:read及90分钟上限检查通过。
4. 对比HEAD保留原两spec的17组声明及原29截图名；新增测试声明31组，截图名47个/平台。没有skip/fixme/only，原断言改为新版字段与控件并补充结果核对。
5. 临时Python文件夹具重放交付证据门禁：有效夹具通过；非Canvas点击、非可信指针、缺真实键盘事件、未脱敏密码均被拒绝。夹具只用于文件校验，位于scratch，不能作为浏览器运行或截图证据。
6. 7组虚拟公钥、fingerprint和设备ID的base64/sha256核对通过；主题、导航、FeatureCard、Preferences与起始基线一致。任务64的geometry.mjs原样保留。
7. 修改文本UTF-8/LF、无BOM/尾随空格、末尾换行；原gradlew.bat保留CRLF。限定范围`git diff --check`通过。

可复现静态脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-2a37f0e0/scratch/validate70.py`。
结果及文件哈希：`C:/Users/HEI/.fastctx/world/conversations/codex-2a37f0e0/scratch/validation70-results.json`。
临时解析器只解压于该scratch的`parsers/runtime`，未安装到项目。

### 云端命令与待验

主集成方先提交本轮原型和当前共享UI后续改动，更新根gitlink；以下为交接命令，本轮未执行：

```bash
gh workflow run prototype-control2.yml --repo chenming0v0/MoFo-Remote --ref dev2
gh run list --repo chenming0v0/MoFo-Remote --workflow prototype-control2.yml --limit 5
```

GitHub job在design-preview目录依次执行：

```bash
python3 -B scripts/preflight.py --require-clean-source
python3 -B scripts/prepare.py
bash ./gradlew --no-daemon --stacktrace wasmJsBrowserDistribution collectPreviewDependencies
python3 -B scripts/package_preview.py stage
cd qa
npm ci --no-audit --no-fund
npx --no-install playwright install --with-deps chromium
npm test
cd ..
python3 -B scripts/package_preview.py finish
```

验收要求为31/31无跳过/flaky；Windows1440×900与Android390×844各47张指定图，全部带水印；逐动作命中/输入证据与DTO请求结果一致。人工检查中文字体、默认深色/浅色、四导航、磨砂渐变、线路/审批弹层、手机长表单可达性。此轮本机未运行应用、浏览器、Gradle、Playwright或媒体。

当前共享区仍有其他任务更新，最终提交前需再次运行preflight并核对其列出的变化；不要只改哈希绕过新的DTO或UI变化。本次不触发旧commit验收，不把run46247583329的3通过/14失败算入本轮结果。

| 证据种类 | 当前交付状态 |
| --- | --- |
| 演示数据/DTO | 源码及静态核对完成；有脱敏运行记录采集代码 |
| 正式共源UI真实交互 | 31组真实Canvas/键盘用例已写入；云端执行及47张/平台截图待验 |
| 真实网络/媒体 | 本轮未执行；HTTPS、Ornova、tsnet、音视频/输入控制需对应云端集成验收，不由原型替代 |

### 预期测试与截图清单

原每平台8组：四导航/设备/分页/收藏；双身份/置顶/注销隔离；线路弹层拒选；未登录/登录/刷新重置；失效/空态/主题；邀请/直连/诊断/目标变更；超时/取消；邀请/身份/账号错误。加1组双平台外框，共17组。

新增每平台7组：监听/明确批准/关闭；拒绝请求profile隔离；route_id选线/审批等待/probe绑定；刷新与过期不回退；TS URL/三身份优先级/置顶回退；TS peer/缺端口/网络/隧道；TS过期与不可达。合计31组。

文件名前缀分别为`windows-`和`android-`，扩展名`.png`；每图附同名`.aria.yml`：

```text
dark-devices
offline-devices
device-details
dark-mine
identity-dialog
identity-fallback
route-dialog
route-disabled-official
route-disabled-self
route-disabled-tailscale
signed-out
account-login
stale-identity
empty-devices
light-devices
theme-dark-devices
empty-config
dark-assistance
invitation
connecting
diagnostics
latency-cleared
timeout
cancelled
expired
identity
account-error
self-only
preconnected
control-pending
control-confirmation
control-accepted
control-closed
control-rejected
route-selected
route-awaiting
route-probe
route-expired
tailscale-login-url
tailscale-pinned
tailscale-fallback
tailscale-only
tailscale-peer
tailscale-port-required
tailscale-transport
tailscale-stale
tailscale-unreachable
```

外框另有`dual-platform.png`与`gallery-mobile.png`。正式交付保留`results.json`、trace、`interactions.jsonl`、`demo-dto.json`、Playwright报告和BUILD-INFO逐文件摘要。

### 精确修改路径

本轮共30个文件（含本报告），以下为完整路径；任务64已有改动在这些文件中继续保留。未列入的共享UI、旧失败索引及geometry.mjs未由本轮修改。

- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/README.md`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/shared-ui-contract.json`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/qa/accounts.spec.mjs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/qa/control-plane.spec.mjs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/qa/evidence.mjs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/qa/interactions.mjs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/qa/playwright.config.mjs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/qa/preview.spec.mjs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/qa/tailscale.spec.mjs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/scripts/package_preview.py`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/scripts/preflight.py`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/scripts/verify_contract.py`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/scripts/verify_qa.py`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/src/wasmJsMain/resources/index.html`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/src/wasmJsMain/resources/preview.mjs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/BrowserBridge.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoAudit.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoBackend.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoConnection.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoControlPlane.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoDevices.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoEnginePort.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoFixtures.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoJson.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoRoutes.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoSessions.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoTailscale.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/Main.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/.github/workflows/prototype-control2.yml`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/70-prototype-current-control-plane.md`

无Git写入、提交、推送、联系或派遣代理；所有shell均经fastctx on hei1491。
