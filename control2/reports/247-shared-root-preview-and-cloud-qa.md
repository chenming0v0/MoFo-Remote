# 247：正式双端同根预览与原型云端对照交付报告

247 的预览接入、验收脚本和静态验证已完成，实现已提交主仓 `dev`：`b111378c2e3c21f7574e5dd6fa9e6939bf94f63a`（`feat: 接入正式双端预览与原型云端验收`）。该提交逐文件核对为本任务的 98 个路径。本报告另行提交，便于记录确定的实现 SHA。

本轮遵循 CLOUD-ONLY，仅运行源码检查、Python 静态验证、AST、hash 和 Git 操作。148 项浏览器用例与共享 Kotlin 测试等待主集成方更新 Oreach gitlink 后在云端执行；本报告没有云端构建、功能或像素通过结论。

改动位置如下，均相对主仓 `C:/Users/HEI/Desktop/MoFo-Remote(2)`：

| 路径 | 交付内容 |
| --- | --- |
| `design-preview/src/wasmJsMain/kotlin/` | 正式根入口、资源入口、浏览器桥接、EnginePort/SecretStore/平台适配器 |
| `design-preview/build.gradle.kts` | 全部 commonMain/commonTest 共源、Compose 资源配置、云端 Wasm Node 测试 |
| `design-preview/qa/` | 正式入口交互、C01–C11 覆盖登记、精确用例及截图清单、旧 QA 合同归档 |
| `design-preview/reference/` | 36 份原型依赖快照及 hash 清单、独立视口和数据适配 |
| `design-preview/scripts/` | 源码来源、资源、可达性、用例结果、截图矩阵、共享测试 XML 和打包门禁 |
| `design-preview/README.md` | 参数、演示合同、云端执行及待验范围 |
| `.github/workflows/prototype-control2.yml` | 正式双端云端构建、全部 QA、共享测试及失败诊断制品 |
| `control2/tasks/247-shared-root-preview-and-cloud-qa.md` | 实施前追加的方案 |

正式页面入口为制品中的 `app.html`，`index.html` 提供双平台外框。`platform=android` 调 `PhoneApp`，`platform=windows` 调 `DesktopRoot`，由正式根装配相同 UiRuntime/store；默认 `scenario=signed-out`。没有另造业务页面或排除正式 commonMain 文件。完整远程会话的默认挂载已由 UI 任务 252 接入，本任务继续使用该共享入口。

| 参数 | 值与实际行为 |
| --- | --- |
| `platform` | `android` / `windows`，默认 windows；平台不按宽度推断 |
| `scenario` | 默认 signed-out；其余场景见下表 |
| `theme` | `Dark` / `Light` / `System`，默认 Dark |
| `entry` | 默认 app；glyphs 为正式图集，images 为正式原图组件 |
| `glyphPage` | 0–12，每页最多 6 项，覆盖 73 个 Glyph 和 Android 遮罩 |
| `guide` | fresh 保留首次引导；普通手机场景通过正式 SecretStore 合同预置已读 |
| `motion` | still 启用公共减少动态设置，用于云端稳定截图 |
| `framed` | 1 隐藏外框顶部提示条，演示水印仍保留 |

示例：`app.html?platform=android&scenario=signed-out&theme=Dark&framed=1&motion=still`。图集示例：`app.html?platform=android&entry=glyphs&glyphPage=0&theme=Light&framed=1`。

演示数据只通过适配器供给，真实输入校验、账号注册、设备选择、路由发现、确认和连接请求继续经过共享业务逻辑。

| 演示场景 | 合同 |
| --- | --- |
| signed-out | 官方与家庭已配置但未登录；合成账号经过正式登录和注册路径 |
| success | 官方与家庭已登录，首次设备页 2 在线、2 离线，过期租约归离线 |
| multi-identity | 官方、家庭、工作室三个独立身份，可再登录 Tailscale；同设备 ID 按身份隔离 |
| self-only / stale-identity | 仅家庭有效 / 官方身份验证失败后回退家庭 |
| devices-empty / empty | 账号有效但设备为空 / 无自建配置 |
| account-error / account-recovery | 登录持续失败 / 首次失败后用户再次提交成功 |
| password-visibility | 两身份合成密码，验证主动显隐、身份隔离和离页清理 |
| tailscale-only / tailnet-media | 初态未登录；Auth Key 产生演示身份，媒体申请等待批准并允许取消 |
| tailnet-media-expired | 明确发起申请后 12 秒过期，始终没有首帧 |

适配器只识别 `.preview.example.invalid` 的演示来源。浏览器授权返回演示 URL 后仍保持未登录；未知服务器请求明确不可用。服务器媒体请求返回 unsupported。Tailnet 使用 TCP 46980，候选有效期 30 秒；目标、来源、不透明 route_id、`requested_grant=media_session` 和 `user_confirmed=true` 均有参数断言。取消了计时自动登录/批准/进入 active 的成功路径。媒体快照恒为零帧、零音频、空事件流，`real_media_evidence=false`。Wasm 原生窗口动作明确返回不可用反馈。

资源配置使用正式 Compose resources、固定 `io.github.chenming0v0.oreach.resources` 包及正式 composeResources 目录，仓库锁定依赖版本保持一致。图集按两主题各 13 页验收 73 Glyph 和 Android 遮罩；两平台各两主题的图片入口验收原图组件。

`reference/prototype/` 包含原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)` 的 index 实际依赖，共 36 份 HTML/CSS/JS/PNG，逐文件 SHA-256 保存在 `reference/source-manifest.json`。快照与原文件逐字节相同。基地址、视口、演示身份及设备数据适配位于外层文件；对照数据显式记录字体栈、自建身份名称规则和未实现功能文案的差异。

云端 Playwright 计划共 148 项，由 `qa/acceptance-manifest.json` 逐套锁定：

| 用例文件 | 数量 |
| --- | ---: |
| preview.spec.mjs | 17 |
| accounts.spec.mjs | 10 |
| control-plane.spec.mjs | 8 |
| tailscale.spec.mjs | 6 |
| tailnet-media.spec.mjs | 6 |
| passwords.spec.mjs | 2 |
| guide.spec.mjs | 2 |
| assets.spec.mjs | 30 |
| visual.spec.mjs | 64 |
| assistance.spec.mjs | 2 |
| window.spec.mjs | 1 |

所有点击、滚轮和键盘输入由浏览器真实派发，并留下 Canvas 命中、语义几何、焦点及 isTrusted 证据。设备远控入口通过真实画面卡定位，桌面标题栏图标按正式源码顺序及唯一几何定位。普通业务用例通过真实“跳过”关闭引导；专项用例保留手机欢迎引导及桌面四步外壳引导，继续进入登录弹窗。密码显示期间禁用自动截图、trace 和录像，并递归检查打包制品的敏感信息。

截图清单与输出约定：

- 111 张业务命名截图，完整名称由 `qa/acceptance-manifest.json` 的 `required_app_screenshots` 管理；每张附 ARIA 和来源 metadata。
- 64 组应用/原型/差异图：390×844、844×390、1440×900、960×640，深浅两主题、signed-out/success 两场景、设备/协助/服务器/我的四页面。
- 30 张资产图：深浅色各 13 页图集，加双平台双主题的 4 张原图入口；另有双端外框图。
- metadata 绑定 theme/platform/scenario/entry/root、尺寸、主仓与 Oreach SHA、共享源码摘要和 CI run/attempt。对照 JSON 记录绝对 RGB 差异，固定 `pixel_pass=false`、`review-required`，供人工审图；没有宽松像素阈值。

旧 QA 原文及 hash 保存在 `qa/legacy/` 和历史合同文件，仍有效的 Tailnet、密码及适配器检查继续执行；全部 commonTest 纳入云端测试。旧 OreachApp 的诊断邀请、自动批准和演示伙伴控制面板不再是正式根入口，对应缺失浏览器路径在 `qa/coverage-plan.json` 和 README 中登记。

本轮静态验证结果：

| 检查 | 结果 |
| --- | --- |
| preflight.py 对只读 `.local/wt/ui` | 通过正式根、资源、共享源码和适配器合同检查 |
| static_qa.py 对只读 `.local/wt/ui` | 通过 14 处真实源码入口/参数/文案、Glyph 顺序、共享测试类、JS 依赖及 workflow 检查 |
| Python 证据门禁测试 | 21 项通过：test_verify_qa 7 项、test_qa_contract 8 项、test_verify_suite 6 项 |
| AST | 19 个 Kotlin、21 个 MJS、22 个 JS、14 个 Python 文件解析通过，未执行编译器或 JavaScript |
| 原型来源 | 36 份依赖与只读原型原文件 hash 一致 |
| 原主仓 UI | 57 个文件与 241 留存快照一致，包含原 43 项 UI WIP |
| 用例及共享测试结构 | 静态展开 148 项套数一致；实际 36 个共享测试类覆盖合同必需的 32 类 |
| Git 与文本 | git diff --check 通过；新增文本使用 LF；实现提交文件集合与 98 项白名单一致 |

上述静态参考读取到的 UI HEAD 为 `f99be7b894c512cb5e863f18b23201755adf839f`。当次 commonMain 含 148 个文件（144 Kotlin、4 PNG），排序路径到文件 hash 的紧凑 JSON 摘要为 `d8cc8aa51044c96d07e8af085b15ec9506d61579aa47b06eef0294ed1e7412ff`。UI 工作树同时有其他任务的未提交变更，这个摘要记录当次读取内容；正式云端必须重新验证干净 gitlink 和源码逐字节来源。

静态结果及临时 AST 脚本保存在本会话 scratch：`C:/Users/HEI/.fastctx/world/conversations/codex-fa2dda56/scratch/247-static-results.json`、`247-ast/check.py`。需要复核时，从 design-preview 运行以下只读检查：

```bash
python -B scripts/preflight.py --source-root ../.local/wt/ui
python -B scripts/static_qa.py --source-root ../.local/wt/ui
```

主集成方合入 UI 并更新 Oreach gitlink 后，按 `.github/workflows/prototype-control2.yml` 在云端执行。以下命令工作目录为 design-preview，禁止在本机执行构建和浏览器部分：

```bash
python3 -B scripts/preflight.py --require-clean-source
python3 -B scripts/static_qa.py
python3 -B -m unittest discover -s scripts -p 'test_*.py'
python3 -B scripts/prepare.py
bash ./gradlew --no-daemon --stacktrace wasmJsBrowserDistribution wasmJsNodeTest collectPreviewDependencies
python3 -B scripts/package_preview.py stage
(cd qa && npm ci --no-audit --no-fund && npx --no-install playwright install --with-deps chromium && npm test)
python3 -B scripts/package_preview.py finish
```

workflow 保留 branch-policy、固定 Node、geometry 回归和 Gradle wrapper 验证。preflight 要求新 UI 基础提交祖先、干净 gitlink 和全部共享文件与 Git 一致；构建前后共享摘要必须相同。finish 校验每套精确数量、每项实际成功且无重试、111 张命名截图、64 组对照、完整资产图以及共享测试 XML 无失败/跳过，最后执行凭据脱敏检查。

成功制品写入 `design-preview/dist/`：站点 ZIP、`sources.zip`、`visual-qa.zip`、`shared-tests.zip`、`BUILD-INFO.json` 和 `SHA256SUMS`。源码 ZIP 包含全部 commonMain/commonTest 与原型快照。BUILD-INFO 绑定主仓/Oreach SHA、实际源码摘要、资源、run/attempt 和各制品摘要。失败仍上传构建日志、源码快照、测试报告、BUILD-INFO 及脱敏交互证据。现有 workflow 触发策略保留，由主集成方统一调度。

尚需集成验收的实际场景：

- 首帧、120fps、音频、远端输入、摄像头扫码及原生窗口行为，需要真实媒体或原生云端环境。当前演示零帧合同不能提供这些证据。
- View 禁输入的共享 UiContract/RemoteInput 测试已纳入云端；浏览器覆盖 View 请求与取消，播放后的禁输入仍需真实会话。横屏矩阵覆盖正式页面，横屏远控舞台需要真实授权/媒体数据。
- 在本轮读取的 UI 快照中，桌面 DesktopGuideSeen 仍是进程内已读；手机已接 SecretGuideSeenStore。桌面跨重启已读与完整会话引导由相应 UI 集成任务继续验证。
- DPI 125%/150%、动效录屏、协助四条转交/访问密钥分支及安全存储失败恢复，需要对应平台或后端数据。
- 主集成方需先完成 UI 合入和 gitlink 更新，再运行云端流程并审阅原型对照图。本轮没有 push、CI 调度、公开部署或 gitlink 修改。
