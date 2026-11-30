# 辰夕易达双平台共源预览

工程直接编入 `../Chenova-Oreach/app/src/commonMain/kotlin` 的全部共享源码，通过 `OreachApp(engine, secrets, officialServer, localDevice)` 使用正式页面、状态管理与主题。当前适配共享 UI 提交 `3594987`及工作区后续媒体与密码显隐入口；`shared-ui-contract.json` 记录全部45个共享文件的 SHA-256 和聚合摘要，preflight 在界面或合同变化时要求先同步完整原型合同。

## 体验入口

下载 `Control2 shared UI prototype` 成功产物中的 `oreach-prototype-0.1.0-control2.1.zip`，在允许运行的云端环境解压并执行：

```bash
python -m http.server 4173 --bind 127.0.0.1
```

通过该云端环境的浏览器访问 `http://127.0.0.1:4173/`。Wasm需要HTTP加载。本任务的 hei1491 电脑只做源码编辑及静态检查，禁止启动应用、浏览器、Gradle或Playwright。

Windows应用视口1440×900，Android 390×844；平台参数显式注入「演示 Windows 电脑」/「演示 Android 手机」及windows/android，不按屏宽猜测系统。四导航为我的设备、远程协助、服务器、我的。默认深色、渐变磨砂卡片和主题偏好来自同一共享UI。切换展示平台保留操作；刷新或切换场景恢复各自独立的内存演示数据。

每个视口永久显示「演示数据 · 模拟连接」，独立入口另有顶部演示横幅；应用截图也包含水印。6.25ms服务器耗时、18.42ms诊断RTT、24.75ms TS测量均为演示值。所有接口在内存内响应，不访问演示域名。账号显隐流程只使用合成演示凭据，暂存在每视口独立的内存 SecretStore；默认隐藏、显式查看后可再次隐藏，刷新即清空。Tailscale只显示演示身份名，不提供服务器密码。Auth Key不持久化；DTO及QA证据中的凭据字段脱敏，截图保存前会检查密码仍处于隐藏态。

## 演示场景与操作

| 参数 | 初始状态与操作 |
| --- | --- |
| `success`（默认） | 官方/自建已登录并经正式UI自动注册；官方优先，自建登录时间更新。2在线、2离线，其中1台为租约过期；官方分页再显示平板。 |
| `password-visibility` | 双身份都有独立合成凭据；“我的”默认遮蔽，显式查看后可隐藏并清空，切换身份不串值。 |
| `signed-out` | 两服务已配置但未登录；任意非空演示用户名、密码可登录并注册本机。 |
| `self-only` | 仅自建有效；可在协助页开启两分钟窗口，核对并批准或拒绝演示伙伴请求。 |
| `stale-identity` | 置顶官方令牌验证失败，自动回退到自建。 |
| `devices-empty` | 两账号已注册，但设备列表为空。 |
| `empty` | 无自建配置，保留官方演示登录入口。 |
| `slow` / `timeout` / `expired` / `identity` | 手动邀请分别演示12秒可取消握手、超时、邀请过期、身份不一致。 |
| `connected` | 预置演示诊断连接，可探测、断开。 |
| `account-error` | 登录返回 `invalid_credentials`。 |
| `tailscale-only` | 两账号未登录；手动初始化TS、输入演示Auth Key登录并展示TS身份。 |
| `tailscale-stale` / `tailscale-unreachable` | TS登录后分别展示过期测量、点击测速失败；失败保留登录身份。 |

可分享 `?view=both&scenario=success&theme=Dark`。官方来源 `https://official.preview.example.invalid`；自建来源 `https://home.preview.example.invalid`。未知服务器可保存配置，其接口返回不可用。账号、注册、会话和退出按profile隔离。

点击设备进入正式远控入口；媒体平台未装配时请求按钮不可用。通过「设备详情 / 收藏 / 撤销」查看详情。点击「高级 · 邀请与通路诊断」后，可查询诊断线路并连接；创建邀请需点击「高级 · 创建诊断邀请」。引擎返回30秒有效的不透明`route_id`，UI选择后发送同一ID与目标。刷新后原显式选择失效，需重新选择；连接时演示伙伴在4.5秒后批准诊断请求。只在已连接时探测设备RTT，线路中的服务器HTTPS耗时单独标注。切换展示身份不改变线路。

协助页「开启两分钟协助窗口」会收到该profile的演示诊断请求。「核对并批准」显示正式确认弹层，点击确认后才发出包含revision、公钥、expected_grant、user_confirmed和幂等键的accept；拒绝/关闭只处理该会话的profile。账号退出清除对应注册与会话，显示服务器撤销处理中。

服务器页初始化内置TS后，「使用浏览器授权登录」只显示演示URL，保持未登录。使用任意非空演示Auth Key才能得到演示Running身份和peer。选择peer后展开高级诊断并查询线路，先检查缺端口不可选，再手动填写演示端口`47998`、选择UDP/TCP、刷新线路并连接。结果为`transport_ready`、`media_ready=false`。正式UI仍提示媒体入口待装配。官方 > 自建 > TS优先级、手动置顶与退出回退均由共享store处理。

手动邀请为 `ornova://demo-only/not-a-real-invitation`。保留邀请展示、监听、取消、诊断、最近连接、收藏及错误流程。

## 云端构建

主仓 `.github/workflows/prototype-control2.yml` 使用提交固定的Oreach gitlink。主集成方先提交本轮文件及对应共享源码，再更新gitlink并触发；不能重跑仍引用旧DTO的提交。本轮不执行Git写入或触发旧提交。

固定Kotlin 2.4.21、Compose 1.12.2、miuix 0.9.4、Gradle 9.7.0、JDK21、Node22.14.0。Wasm使用setup-node提供的Node/npm；保留 `FAIL_ON_PROJECT_REPOS` 和限定Binaryen仓库。发布源码依据见 `dependency-evidence.json`。

以下命令只在GitHub Actions执行：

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

## 验收与证据

保留原31组交互及每平台47张截图，新增双平台各5组 Tailnet 媒体流程和每平台1组官方线路正向流程，共43组交互、每平台58张指定场景图。完整文件名门禁见 `scripts/package_preview.py` 的 `REQUIRED_SCREENSHOTS`。测试覆盖：

- 四导航、在线/离线/过期租约、分页、详情、收藏/最近、主题持久化与空态。
- 双账号自动优先级/置顶/退出隔离，登录注册、刷新复用注册、本机平台字段；密码默认隐藏，显式查看后可隐藏，legacy token-only 与 Tailscale 无密码状态分别显示。
- 手动邀请、显式直连、超时/取消、错误、探测、目标变更清除旧RTT。
- 当前控制面监听、审批确认及取消、批准/关闭、跨profile拒绝、自建线路选线拨号、审批等待、测量绑定、刷新/过期后禁止静默回退；官方演示线路在服务器页选中后沿同一 route_id 拨号，状态从等待批准推进到已连接，服务器 HTTPS 演示耗时与设备待测速状态分开验证。
- TS授权URL未登录、Auth Key、peer/端口/网络选择、三身份优先级与置顶回退、transport_ready、过期/失败测量；服务器页共源线路卡可选 Tailnet 路线并保留待测速状态。
- Tailnet 媒体 sessions 空列表、登录不自动监听/批准、TCP 46980 route、client 明确申请与 pending/active/reject/cancel/expiry、host 明确监听与 stable peer 核对/批准/拒绝、route 消费后刷新并再次确认。
- 媒体授权只推进至等待首帧或等待系统权限；演示快照固定0帧、0音频帧、空事件流，并以 `real_media_evidence=false` 隔离真实媒体证据。

所有应用动作都使用任务64的真实Canvas点击/滚轮和键盘输入。Web语义缺少输入标签时按当前正式表单顺序定位，并核对表单、backing field焦点/原生值/共享语义值。每次操作重新读取稳定bbox、检查穿透Shadow DOM后实际命中Canvas，不直接调用语义click或写应用状态。

Compose 1.12.2会将离屏边界裁成零矩形，语义同步最长1000ms。滚动按目标所属诊断/状态列限定可见邻居和轮点；整列离屏时参考列外页面区块，排除另一列。身份选择按列表与完整选项名定位，等账号可选、弹层关闭和首页置顶结果；TS跳转等待折叠状态出现后再展开。长面板上限48次滚轮，连续3次无移动即失败。单组上限360秒，retries=0；workflow上限90分钟。

`interactions.jsonl`包含定位、实际点击/滚轮坐标、Canvas命中和浏览器isTrusted事件；`demo-dto.json`为脱敏请求/响应副本。截图附ARIA，失败保留trace。打包门禁递归检查结果、报告、trace、截图侧车与最终嵌套ZIP中的凭据脱敏，并拒绝失败/跳过/flaky、缺图、缺任一组真实Canvas点击、已记录输入缺少真实键盘事件或演示媒体出现非零帧/音频/事件。颜色检查拦截空白画布，字体、磨砂渐变及两种布局仍需云端截图人工验收。

证据含义：DTO和连接/网络状态为演示数据；Canvas/键盘与正式共源UI状态变化是云端实际交互证据；真实HTTPS、tsnet、Ornova网络握手及音视频/输入控制由其他集成验收提供。

`dist/`包含站点ZIP、sources.zip、BUILD-INFO.json、visual-qa.zip和SHA256SUMS。BUILD-INFO记录根仓/Oreach提交、run/attempt、合同快照及全部源码/站点/QA摘要。三个ZIP保留隐藏文件并含逐文件SHA256SUMS。

最新已取证run `46259483299` 为21通过/10失败。任务80根据完整artifact的10份trace、截图、ARIA及真实动作修复身份弹层同步、跨列滚动方向和TS展开时序；保留原31组并新增10组Tailnet媒体交互后的41组结果与每平台57张截图（含服务器页选线场景），待主集成方整合后云端验证。原始索引为 `qa/cloud-evidence-46259483299.json`，报告为 `control2/reports/80-prototype-real-interaction-repair.md`。旧run `46247583329` 的14项索引继续保留。

workflow在真实Playwright验收前执行 `node --test qa/geometry.test.mjs`，用run46259483299的四份几何快照检验左右列方向、整列离屏和边缘按钮；该数据回归仅在GitHub运行，不计入43组交互通过数。交付门禁同时核对Canvas指针、滚轮和真实键盘事件。
