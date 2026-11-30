# 任务170：Oreach 共源界面与双视口预览接手核对

日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。分支：根仓与 Oreach 均为 `dev2`。

## 结论

当前 45 项 `commonMain` 合同与 Oreach 工作树逐文件一致，聚合 SHA-256 为 `1bf791b4de873a2ca276e765ce127888b0a026a18b3dfdbd1fefe26496fcf980`。Oreach 正式共源界面使用 miuix、默认深色主题、四项固定导航、渐变磨砂卡片；服务器页和远程协助页使用同一线路卡。生产线路来自引擎实际 discovery，UI 仅允许可用且未过期的 route，并沿同一 opaque `route_id` 发起连接。服务器 HTTPS 请求耗时与设备加密 RTT 分开显示。

身份按有效的官方、自建、Tailscale 顺序自动展示，同类按最近登录；用户可置顶有效身份。密码默认隐藏，只有用户主动显示时才读取当前身份的加密凭据，隐藏、切换身份、登出和离开页面都会清掉页面内存结果。

153 的官方线路正向用例在 Windows 与 Android 两个视口中通过 Canvas 几何命中后真实鼠标点击线路选项，检查相同 `route_id`、`awaiting_approval → connected` 和服务器 HTTPS 延迟。这个用例使用 `.invalid` 地址和 `DemoEngine`，所有 DTO 标记 `prototype_demo` / `real_media_evidence=false`，因此只验共源 UI 状态路径，不能代表生产官方网络或媒体通过。

当前没有任何 hosted 通过记录覆盖该用例：最新 run 使用的 HEAD `533298ced50a94267721b7778c356dddde1c0189` 不含新用例，当前用例只在工作树；`preflight --require-clean-source` 还被根仓 Oreach gitlink 与 Oreach HEAD 不一致阻断。最新两个 hosted run 都在 Playwright 步骤失败，成功打包与预览产物上传被跳过。

## 当前源码与合同

| 核对项 | 结果 | 主要依据 |
|---|---|---|
| 45 项共源合同 | 45/45 路径与逐项 SHA 一致；聚合 SHA 与 task164 一致 | `design-preview/shared-ui-contract.json:4-49,96-100`；`verify_contract.py:242-269` |
| 默认主题与 miuix | `App.kt` 初始 `ThemeMode.Dark`；主题套用 miuix `MiuixTheme`，用户之后可在设置改主题 | `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/App.kt:99,178-183`；`.../ui/Theme.kt:9,50-62` |
| 导航 | 我的设备、远程协助、服务器、我的；窄屏用底部栏，宽屏用导航 rail | `.../ui/Navigation.kt:10`；`App.kt:184-203` |
| 卡片 | miuix `Card`、渐变与背景 blur；模糊层独立，平台不支持模糊时仍有渐变与半透明底色 | `.../ui/FeatureCard.kt:20-38` |
| 线路与延迟 | Servers / Assistance 复用 `RouteCard`；选择要求线路可用且未过期；服务器 HTTPS 与设备加密 RTT 各自标记待测、过期、不可达 | `App.kt:211-225`；`.../ui/RouteCard.kt:38-68,73-98`；`.../domain/Routes.kt:19-28,52-55`；`.../domain/Latency.kt:6-27` |
| 真实线路来源 | production `RouteDiscovery` 请求 Engine 的 `routes` 操作，核验 official/self_hosted/Tailscale 来源、profile、目标、租约及测量目标；连接请求带所选 `route_id`，响应必须回显相同 ID/来源 | `.../domain/RouteDiscovery.kt:10-25,29-68`；`.../domain/ConnectionStore.kt:117-174,176-218` |
| 身份选择 | 有效手动置顶优先；自动选择按 source ordinal 和最近登录排序；身份展示与线路选择分离 | `.../domain/Identities.kt:21-31`；`.../domain/AccountState.kt:24-30`；`.../ui/MineScreen.kt:93-106` |
| 密码显隐 | 登录响应字段校验后才写 `profile-<id>-password`；显示操作绑定当前 identity/revision；Tailscale 不读取服务器密码；hide 清空值，保存结果字符串脱敏 | `.../domain/AccountStore.kt:178-199,310-336,238-305`；`.../ui/MineScreen.kt:31-89`；`.../ui/PasswordVisibilityState.kt:6-16`；`.../domain/PasswordDisplayResult.kt:4-11` |

生产官方地址由平台可信配置注入：Android 从构建属性 `oreachOfficialOrigin` 生成 `OFFICIAL_ORIGIN`，为空时没有官方 profile（`Chenova-Oreach/androidApp/build.gradle.kts:13-15,32`；`.../android/AndroidPlatformConfiguration.kt:19-27`）；Windows 安装配置读取 `resources/oreach-platform.json` 的 `official_origin`（`.../desktop/DesktopPlatformConfiguration.kt:35-45`）。`OreachApp` 将该平台配置传到共享 `AccountStore`（`App.kt:80,86`）；没有注入时共源账号页显示“官方服务地址尚未发布”（`.../ui/AccountScreen.kt:40-45`）。预览使用独立合成 profile `DemoFixtures.official`，地址为 `https://official.preview.example.invalid`（`design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoFixtures.kt:7-11`）。

## 官方线路双视口预览门禁

`design-preview/qa/control-plane.spec.mjs:108-147` 将官方正向流程放在 `for (const size of sizes)` 内，视口定义为 Windows 1440×900 与 Android 390×844（`qa/interactions.mjs:7-10`）。流程在远程协助页查询官方演示路线，进入服务器页打开线路选项并选择官方演示服务，截取 `official-route-selected`，随后返回协助页拨号。断言覆盖：

- official 来源、演示 profile、可用状态及 `target=server` 的 6.25 ms HTTPS 请求耗时；设备尚未探测时仍为“待测速”。
- 选择请求、拨号请求和响应使用同一个 `route_id`；连接状态由 `awaiting_approval` 推进到 `connected`。
- 查询与连接 DTO 均保留 `prototype_demo`、`demo=true`、`real_media_evidence=false`。

选择调用 `clickSemantic`；该 helper 验证几何点实际命中 Canvas 后调用 `page.mouse.click`（`qa/interactions.mjs:73-91`）。QA 证据还监听真实浏览器事件，并要求 Canvas `pointerdown`、滚轮和输入事件为 trusted（`scripts/verify_qa.py:67-99`）。当前测试定义为43组交互、42组应用 Canvas 交互；发布门禁最低要求41/40，未降低（`README.md:67-75`；`scripts/verify_qa.py:8-9`）。每视口需58张截图，清单含 `official-route-selected`（`scripts/package_preview.py:21-35`；`scripts/test_verify_qa.py:106-113`）。

## QA 凭据脱敏

密码和 Auth Key 相关套件在测试定义中关闭自动 trace、video 与失败截图：`accounts.spec.mjs:66-67,139-141`、`tailscale.spec.mjs:6`、`tailnet-media.spec.mjs:5`、`preview.spec.mjs:75-77`。浏览器事件记录输入类型与长度，不记录输入值（`qa/evidence.mjs:28-38`）；DTO 与失败 ARIA 写入前经 `redactFailureEvidence`（`qa/evidence.mjs:41-51`）；手动截图保存前检查可访问文本中的合成凭据（`qa/interactions.mjs:179-190`）。

成功打包阶段运行 `test_verify_qa.py`，核对敏感测试设置、官方用例和截图/交互下限；随后检查测试结果、Playwright 报告、BUILD-INFO 与最终交付物，并递归展开 ZIP 内层检查合成密码/Auth Key（`scripts/package_preview.py:119-151`；`scripts/verify_qa.py:17-53`）。演示 DTO 的媒体帧、音频帧与事件序列仍要求为零（`verify_qa.py:102-118`）。这是源码与静态 fixture 证据；本机没有运行 Playwright。

## 静态验证与工作树

- `cd design-preview && python -B scripts/preflight.py`：退出码0；Gradle wrapper 校验、45 文件合同、配置和静态结构检查通过。
- `cd design-preview && python -B scripts/verify_contract.py`：退出码0；45 项文件集合、逐项 SHA、聚合 SHA、Tailnet/密码合同通过。
- `cd design-preview && python -B scripts/test_verify_qa.py`：退出码0，7/7 通过，含官方正向流程定义、敏感 trace/凭据回归及58张截图清单。
- `python -B .local/control2-ci/preview170/audit_preview170.py`：退出码0；复核45项 SHA、UI 路由/身份/密码锚点、双视口 Canvas 与同 route_id 断言，并用标准库 fixture 检查身份优先级、置顶失效回退、线路过期/不可用拒绝和密码 hide 清理。结果见 `.local/control2-ci/preview170/preview170-static-audit.json`。该 fixture 与源码锚点是静态复现，不执行 Kotlin。
- `python -B scripts/preflight.py --require-clean-source`：退出码1，在 `preflight.py:59-61` 的 gitlink 比较停止。根仓 HEAD `533298ced50a94267721b7778c356dddde1c0189` 中的 Oreach gitlink 为 `ac7ff0088572f54b6c7a04ffa74317a8f1e9a164`，Oreach 当前 HEAD 为 `7e098535ca24a7b35610494f42b936c0c611a193`。当前 Oreach 工作树也含未提交源文件改动，尚不能通过 clean-source。
- 根仓 `git diff --check -- design-preview` 与 Oreach `git diff --check -- app/src/commonMain app/src/commonTest` 均通过。task170、report170 与证据文件另经 UTF-8/LF、无 BOM/CR、末尾换行和尾随空白检查。根仓/Oreach 原有其他未提交差异保留；本任务没有改 app、preview 或 workflow。
- 同目录独立只读复核确认 production/Demo 边界、Canvas 点击、同一 `route_id`、双视口状态断言与凭据脱敏均静态成立，没有新增现实缺口。

## Hosted 记录与待验条件

`.github/workflows/prototype-control2.yml:1-7,24-79` 定义 push `dev2/main2`、PR 到 `main2` 和手动 dispatch 入口。hosted job 执行 strict preflight、Wasm 编译、双视口 Playwright、打包与 QA 脱敏，成功 artifact 名为 `oreach-prototype-control2-${GITHUB_SHA}`。当前只读 GitHub 记录：

| Run | 事件 | SHA / attempt | 结果 |
|---|---|---|---|
| [46287039517](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46287039517) | push | `533298ced50a94267721b7778c356dddde1c0189` / 1 | `Exercise both viewports and capture evidence` 失败；Wasm 构建已完成，打包与成功预览上传跳过；仅有 failure diagnostics artifact。 |
| [46287043533](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46287043533) | pull_request | `533298ced50a94267721b7778c356dddde1c0189` / 1 | 同一 Playwright 步骤失败；没有 accepted preview artifact。 |

只读比较 `git show HEAD:design-preview/qa/control-plane.spec.mjs` 与当前文件确认：上述 SHA 的已提交版本没有“官方线路在服务器页选中并沿同一route_id拨号”用例，只有当前工作树版本含此用例。故这两次失败 run 不能作为官方路线正向回归的 hosted 结果。当前可证明的是静态合同和 Python fixture 通过；Wasm、Playwright 双视口实测、58张截图与成功包仍待 Oreach 最终提交、根仓 gitlink 同步后的新 SHA。

集成后由主代理提交 Oreach `dev2` 新 SHA、更新根仓 gitlink，再运行：

```bash
gh workflow run prototype-control2.yml --ref dev2 --repo chenming0v0/MoFo-Remote
```

任务170未 dispatch workflow。通过后从 GitHub Actions artifact `oreach-prototype-control2-<root-SHA>` 下载 `design-preview/dist/`；预览包入口为 `oreach-prototype-0.1.0-control2.1.zip`，同时包含 `BUILD-INFO.json`、`sources.zip`、`visual-qa.zip` 与 `SHA256SUMS`（`scripts/package_preview.py:145-151`）。在符合 CLOUD-ONLY 约束的云端环境中解压，并按 `design-preview/README.md:7-13` 启动静态服务查看页面。

本任务只新增本报告、task170 执行状态及 `.local/control2-ci/preview170/audit_preview170.py` / `preview170-static-audit.json`。没有提交、推送、dispatch 或修改产品源码、预览源码及 workflow。没有运行 Gradle、Wasm、Node、Playwright、浏览器、应用、媒体、Sunshine/Moonlight、模拟器或驱动。
