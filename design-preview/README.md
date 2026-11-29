# 辰夕易达双平台共源预览

此工程直接编入 `../Chenova-Oreach/app/src/commonMain/kotlin` 的全部共享源码，入口调用 `OreachApp(engine, secrets, officialServer = DemoFixtures.official)`。页面、四导航、主题、卡片、弹层和状态管理来自实际应用；预览代码负责模拟接口、浏览器入口和设备外框。

## 体验入口

下载 `Control2 shared UI prototype` 的 `oreach-prototype-control2-<SHA>` artifact，解压其中 `oreach-prototype-0.1.0-control2.1.zip`，在解压目录执行：

```bash
python -m http.server 4173 --bind 127.0.0.1
```

打开 `http://127.0.0.1:4173/`。也可运行 `scripts/serve.py --directory <解压目录> --port 4173`。Wasm需通过HTTP加载，不能双击HTML文件。

Windows应用视口为1440×900，Android为390×844；外框缩放不改变布局宽度。完整视口入口可调整浏览器大小，检查600/1000/1200dp断点。手机状态栏与手势区在应用区域外侧。默认深色；可在「我的」切换主题，偏好写入当前视口内存存储。外层切换场景、初始主题或刷新会恢复所选场景；切换展示平台保留当前操作。

每个视口永久显示「演示数据 · 模拟连接」，独立入口另有顶部演示横幅；单张应用截图也包含水印。账号、设备和18.42ms RTT均为虚拟数据，输入不发送到网络。仅保存各视口内存中的虚拟令牌，不保存密码。演示邀请：`ornova://demo-only/not-a-real-invitation`。

## 演示场景

| 参数 | 初始状态与操作 |
| --- | --- |
| `success`（默认） | 官方与自建双身份，自动展示官方；自建登录时间更近。2台在线、2台离线，其中1台为租约过期。官方设备支持下一页。 |
| `signed-out` | 两服务已配置但均未登录。输入任意非空演示用户名、密码登录。 |
| `self-only` | 仅自建有效，自动展示家庭演示账号。 |
| `stale-identity` | 置顶的官方令牌验证失败，回退到自建身份。 |
| `devices-empty` | 两身份有效，设备列表为空。 |
| `empty` | 无自建配置，仍注入官方演示服务，所有账号未登录。 |
| `slow` / `timeout` / `expired` / `identity` | 分别演示12秒握手可取消、超时、邀请过期和身份不一致。 |
| `connected` | 预置模拟连接，可探测、断开。 |
| `account-error` | 登录返回 `invalid_credentials`。 |

可分享 `?view=both&scenario=success&theme=Dark`。两个虚拟来源分别为 `https://official.preview.example.invalid` 与 `https://home.preview.example.invalid`，模拟后端按URL、令牌和HTTP方法校验请求。其他自建地址可保存配置，模拟调用返回不可用。

线路弹层展示邀请直连、官方、自建及Tailscale。只有邀请直连可进入模拟connect；自建宣告中继能力仍显示「引擎尚未提供线路拨号接口」，官方没有中继。账号展示身份不改变线路。远程画面、声音与输入控制按共享UI的当前能力显示。

## 云端构建

主仓 `.github/workflows/prototype-control2.yml` 使用提交固定的Oreach gitlink，触发为dev2/main2推送、指向main2的同仓dev2 PR及手动触发。主代理提交共享源码、更新gitlink后即可构建新版原型。

当前使用Oreach版本目录中的Kotlin 2.4.21、Compose 1.12.2、miuix 0.9.4；Gradle 9.7.0、JDK21、Node22.14.0。`WasmNodeJsEnvSpec.download=false` 使用setup-node安装的Node，`kotlin.js.yarn=false`使用npm。保留 `FAIL_ON_PROJECT_REPOS`；默认Binaryen优化工具通过settings中的限定Ivy仓库下载，插件不再自动添加项目仓库。API依据及发布源码摘要记录在 `dependency-evidence.json`。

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

构建目录 `build/dist/wasmJs/productionExecutable/` 包含外框index.html与共享应用app.html。打包入口要求GitHub Actions运行来源及有效Wasm输出，编译与验收成功后才生成交付包。

## 验收和交付

17个Playwright测试：两尺寸各8组交互及1个外框测试。覆盖四导航位置、默认深色与浅色切换、在线/离线/租约过期、分页、收藏与最近连接、双身份优先级、置顶注销回退、多来源令牌隔离、未登录/空状态、线路拒选、邀请与连接、RTT清除、超时/取消及错误。

定位依据固定版本的Compose/miuix语义：合并文本识别卡片；当前Web映射用EditableText覆盖浮动标签，因此输入按已核对的表单顺序选择textbox并先检查表单。真实鼠标/键盘操作画布和Compose backing field。当前Web映射缺少部分ARIA禁用属性，禁用线路由文案和点击后仍留在弹层、原选择不变共同验证。每种尺寸至少保存29张指定场景图，附ARIA快照；失败保存trace和报告。颜色检查只拦截空白画布及主题未改变，人工仍需审阅字体、深色渐变卡片、圆角、弹层布局、点击与滚动可达性。

`dist/`包含站点ZIP、sources.zip、BUILD-INFO.json、visual-qa.zip和SHA256SUMS。三个ZIP均含逐文件SHA256SUMS，保留所收集目录中的隐藏文件；BUILD-INFO记录主仓/Oreach提交、run_id/run_attempt、准确attempt链接、共享源/全部源码/站点负载/QA文件摘要。源码包排除构建与缓存目录，保留 `.gitignore`、`.github/workflows/prototype-control2.yml` 等隐藏路径。BUILD-INFO自身由ZIP内及外层校验表覆盖，避免摘要自引用。

本轮只完成实现和静态检查；云端编译、17例运行及真实截图待主代理触发。原型证据不替代原生安装包截图或真实网络功能验收。详细交接见 `control2/reports/47-prototype-refresh.md`。
