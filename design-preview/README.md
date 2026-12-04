# 辰夕易达双平台共源预览

预览直接编译 Oreach 的全部 `commonMain`、Compose 原图资源和 `commonTest`。`platform=android` 调用正式 `PhoneApp`，`platform=windows` 调用正式 `DesktopRoot`；账号、设备、线路、偏好和连接继续走同一 UiRuntime/store。演示响应仅由 EnginePort、SecretStore、MediaPlatformPort 适配器提供，外框及截图持续标明“演示”。

## 入口与参数

在允许应用运行的云端环境，通过 HTTP 打开成功制品中的 `index.html`。首页提供双平台外框，单视口入口为 `app.html`。本机 hei1491 只做源码、Python 静态检查与 Git 操作，不启动预览、Gradle、Node 或 Playwright。

| 参数 | 值与作用 |
| --- | --- |
| `platform` | `android` / `windows`，缺省 windows；明确注入对应本机名和平台，不按宽度猜系统 |
| `scenario` | 默认 `signed-out`；下表列出正式根验收使用的夹具 |
| `theme` | `Dark` / `Light` / `System`；缺省深色。每个视口独立内存存储，刷新恢复选定场景 |
| `entry` | 默认 `app`；`glyphs` 调正式 `PrototypeGlyphGallery`；`images` 展示原图组件 |
| `glyphPage` | 0–12；每页最多6项，覆盖73个Glyph及Android遮罩，各有3 API × 14/24/40dp |
| `guide` | `fresh` 启动首次引导专项；普通手机fixture通过正式SecretStore合同预置已读 |
| `motion` | `still` 使用公共减少动态设置，云端截图默认开启；可移除此值观察正常动效 |
| `framed` | `1` 隐藏外层顶部提示条，水印仍存在，应用逻辑视口尺寸不变 |

示例：`app.html?platform=android&scenario=signed-out&theme=Dark&framed=1`；图集为 `app.html?platform=android&entry=glyphs&glyphPage=0&theme=Light&framed=1`。

## 夹具合同

| 场景 | 数据与可验操作 |
| --- | --- |
| `signed-out` | 官方和家庭服务已配置但未登录；任意非空合成账号密码经过真实登录、校验和注册路径 |
| `success` | 官方+家庭已登录，自动注册本机；首次设备页2在线2离线，家庭过期租约归离线；官方另有分页设备 |
| `multi-identity` | 官方+两个独立自建profile；可再登录TS。不同profile相同设备ID仍隔离 |
| `self-only` / `stale-identity` | 仅家庭有效 / 官方验证失败后从置顶回退家庭 |
| `devices-empty` / `empty` | 账号有效但设备空 / 无自建配置，官方仍可登录 |
| `account-error` / `account-recovery` | 登录持续失败 / 第一次失败、用户重新提交后成功 |
| `password-visibility` | 两profile各有合成密码，主动显示、隐藏、切换身份与离页清理 |
| `tailscale-only` / `tailnet-media` | TS初态未登录；Auth Key请求产生演示身份，远控申请保持等待伙伴批准，用户可取消 |
| `tailnet-media-expired` | 明确发起申请后12秒过期；不产生首帧 |
| `preconnect-approval` | 独立演示验收：真实按钮逐次批准，合成720p30能力拒绝120偏好，失败页恢复默认后重新选线、连接与批准；最终等待首帧且confirmed为空 |

适配器只识别官方、家庭和工作室的 `.preview.example.invalid` 来源。未知服务器配置可保存，网络请求明确不可用。TS浏览器授权只返回演示HTTPS URL，保持未登录；Auth Key只使用合成值。令牌、密码、邀请码和批准密钥从DTO/日志脱敏，密码显示期间关闭自动截图、trace及录像。

真实设备选择进入 `Discover`；返回的不透明 `route_id`、目标及 `requested_grant=media_session` 原样进入连接请求，并检查 `user_confirmed=true`。Tailnet使用TCP 46980、30秒候选有效期；服务器fixture对媒体请求明确返回unsupported，不模拟服务已提供媒体。媒体快照恒为零帧、零音频、空事件流，`real_media_evidence=false`。原生窗口动作返回明确的浏览器演示不可用结果。

## 云端执行与来源绑定

主集成方先提交并合入UI工作树，更新主仓Oreach gitlink，再统一推送/调度 `prototype-control2.yml`。旧gitlink会被preflight拒绝，不能作为新根通过证据。本任务不推送、不调度CI。

依赖继续取仓库版本目录，Node22.14.0、JDK21、Gradle9.7.0；无源文件排除。Compose资源包固定为 `io.github.chenming0v0.oreach.resources`，customDirectory指向正式资源。全部业务测试由 `wasmJsBrowserTest` 在云端 Chromium 执行；共享 Compose/Skiko 模块需要浏览器 Wasm 加载环境，Node 仅负责构建和测试工具编排。Karma 与 Playwright 使用同一锁定浏览器路径 `CHROME_BIN`。

```bash
python3 -B scripts/preflight.py --require-clean-source
python3 -B scripts/prepare.py
(cd qa && npm ci --no-audit --no-fund && npx --no-install playwright install --with-deps chromium)
export CHROME_BIN="$(cd qa && node --input-type=module -e "import { chromium } from '@playwright/test'; console.log(chromium.executablePath());")"
bash ./gradlew --no-daemon --stacktrace wasmJsBrowserDistribution wasmJsBrowserTest collectPreviewDependencies
python3 -B scripts/package_preview.py stage
(cd qa && npm test)
python3 -B scripts/package_preview.py finish
```

preflight核对UI基础提交祖先、clean gitlink、全部commonMain文件逐字节与Git一致。构建前后记录全树SHA-256，BUILD-INFO绑定主仓SHA、Oreach SHA、run/attempt、源码ZIP、资源及参考素材。finish再次核对源码和实际共享测试XML。没有运行/截图不能生成通过制品。

## 用例与截图

当前计划 **168项 Playwright用例**，精确每套数量及 **157张业务命名截图** 由 `qa/acceptance-manifest.json` 门禁约束；原64组三联图继续完整验收。连接前配置包含20项用户路径与46张命名截图，其中显式伙伴批准新增两端各1例、5张图，保留原166例/147图的集合与顺序；精确标题、视口和图名见 `qa/preconnect-plan.json`。C01–C11的浏览器、共享域和外部待验范围记录在 `qa/coverage-plan.json`。

`preconnect-approval` 的批准栏仅在该命名场景出现，页面持续显示演示身份。每次申请通过真实Canvas按钮调用现有伙伴决定，保存默认值不重连，重连后仍须第二次批准。截图增加 `.preconnect.json`，记录两次session/generation、能力拒绝、旧submitted120、释放与新submitted30的只读轨迹；媒体快照始终零帧、零音频、confirmed为空。

此基线的正式Oreach在释放后保留旧媒体错误，两端模型会把它锁定到新连接弹窗。新增浏览器断言和 `DemoPreconnectApprovalTest` 保留这一失败，修复需由主集成修改正式错误生命周期并更新gitlink；精确片段见391报告。完整验收须在修复后的同一根SHA执行编译、Kotlin回归、全部Playwright和截图门禁。静态解析或门禁mock通过不代表实际UI通过。

- 设备、协助、服务器、我的四场景：390×844、844×390、1440×900、960×640；深浅色 × 未登录/双身份，共64组应用/参考/差异图。
- 图集：深浅色各13页，完整覆盖73个Glyph及Android遮罩；图片入口：两平台×两主题，共4张。
- 登录空值、错误恢复、真实注册参数、profile退出隔离、自建输入/指纹/返回、TS授权/取消/Auth Key、三服务器与TS共存。
- 候选目标和来源绑定、route_id确认、过期禁止拨号、Control/View申请取消、批准过期零帧、协助按指定账号查伙伴、密码显隐与清理、正式引导跨弹窗、Wasm窗口动作不可用。

所有应用点击/滚轮/键盘输入由浏览器真实派发，并核对Canvas命中、语义几何、输入焦点和遮蔽结果。设备控制入口按实际画面卡几何定位；桌面标题栏图标按源码顺序和唯一几何核对。普通业务用例通过真实“跳过”按钮关闭桌面首次引导，`guide=fresh`专项保留步骤。没有直接调用Compose语义动作或写入业务状态。

每张应用截图附ARIA及metadata，包含尺寸、theme/platform/scenario/entry/root、主仓/Oreach SHA、共享摘要和run/attempt。对照JSON关联应用、参考及差异图，输出绝对RGB差异统计；始终 `pixel_pass=false`、`review-required`，由主集成方审图。颜色门禁仅用于拦截空白画布。

`reference/prototype`保存原型index实际依赖的36份原文件（HTML、CSS、JS、PNG），逐字节hash在source-manifest。复制来源是用户指定的MoFo-Remote(3)。基地址、逻辑视口、数据适配在外层文件；原型文件内容保持原样。参考页与应用使用同一视口、主题、身份和设备场景，原型字体栈、自建身份名称规则及未实现功能文案的差异记入对照JSON。

## 仍需外部验收的内容

完整会话默认挂载已由UI任务252接入；本预览没有真实媒体或摄像头，不能证明120fps、首帧、音频、远端键鼠、扫码识别或原生窗口行为。View禁输入由共享UiContract/RemoteInput合同测试覆盖；浏览器目前验证View请求取消，不冒充已播放观看会话。横屏矩阵覆盖正式页面，横屏远控舞台需要真实授权/媒体夹具或原生云端环境。

桌面引导仍使用进程内DesktopGuideSeen；跨重启已读需要UI所有者补接。手机已读与完整根按实际共享实现运行。DPI125%/150%、完整会话引导、动效录屏、四条协助转交/访问密钥分支及原生安全存储恢复留给对应集成验收。

旧OreachApp的QA原文及摘要保留在 `qa/legacy`、`historical-shared-ui-contract.json`。普通场景直接使用正式两端根；显式伙伴面板仅属于 `preconnect-approval` 独立验收场景。既有有效域逻辑仍运行全部commonTest，历史cloud-evidence文件仅为旧运行记录。

成功制品包含站点ZIP、sources.zip、visual-qa.zip、shared-tests.zip、BUILD-INFO和SHA256SUMS；失败上传构建日志、源码快照、测试报告及脱敏ARIA/DTO。没有自动截图或trace泄露密码显示态。所有ZIP保留隐藏文件并含逐文件摘要。
