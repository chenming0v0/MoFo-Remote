# 416：正式 UI 原型差异与 Tailnet 门控修复

状态：独占写集内18文件已提交，HEAD `13105f6fe89e733fb8cf165cb1cd6ce7a99abc37`，工作树干净。312项静态/模型检查通过，新增8项Kotlin回归待云端。**完整原型验收尚未达成：固定Compose1.12.2缺少Web disabled映射，7项禁用断言需要父集成修复依赖后复验。**

## 实施前方案、owner、基线及写集

- Owner：`codex-7530105f`，独立完成，不派生或联系其他代理。父任务独占 QA 整合。
- R：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；父仓仅维护本报告且不提交。
- O：`R/Chenova-Oreach`；固定基线 `dc900a0e5c7e79733f580f946cfe52a2ec3be6d4`。
- W：`R/.temp/agent-worktrees/oreach-416-prototype-gaps`；分支 `codex/prototype-production-gaps`。
- P：`C:/Users/HEI/Desktop/MoFo-Remote(3)`，只读。375 原图根 E：`C:/Users/HEI/.fastctx/world/conversations/codex-c8a179ec/scratch/375-46746428828-artifact-15544812495`；索引 `R/.temp/agent-worktrees/root-375-prototype/design-preview/qa/cloud-images-375.json`。
- 已全文读取任务416、CLOUD-ONLY、375报告325行、402报告111行、406报告158行。核对相关正式源码与 P 的 index.html、pages.js、desktop-pages.js、page-servers.js、pages.css、components.css 及实际布局规则。
- `dc900` 相比375的 `eb4a2fcf827c727c196452cb4f89b9dba6134b91` 已有370连接前配置、391审批路径、402重试生命周期、406 C0合同；相关旧行为保留。canStart、按钮语义与已确认布局尚未修复。
- O 初始干净，`git diff --check`通过，`core.autocrlf=false`。独占树建立后先核实际写集 LF；全部新增/修改使用UTF-8/LF。

计划精确源码写集（相对 W）：

- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ConnectionState.kt`：连接准备与候选门控。
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneComponents.kt`：按钮语义、短按钮宽度、共用页面宽度与行内分隔。
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneMinePage.kt`：复用760px居中页容器、扫码图标、菜单分隔。
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneServersPage.kt`：行末动作间距和列表分隔。
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneBusinessContract.kt`：候选来源/禁用门控必要引用。
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopComponents.kt`：按钮语义及明确原型文本/标题规则。
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopConnectModals.kt`：共用候选门控，保留预连接配置。
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopDevicesPage.kt`：标题、离线文字与空态玻璃层。
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopAssistPage.kt`：320/120输入动作和原型面板布局。
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopSettingsPage.kt`：标签栏几何和140px双主题段。
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiModelProjection.kt`：只做设备显示排序，保留来源key/目标身份。
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/theme/PrototypeImages.kt`：仅空态原图复用的blur22/saturate160%背景层，依据 P/css/pages.css:225。
- 必要回归复用现有 `domain/TailnetMediaConnectionTest.kt`、`ui/phonebusiness/PhoneBusinessContractTest.kt`、`ui/desktopbusiness/DesktopBusinessTest.kt`、`ui/integration/UiContractTest.kt`、`ui/assets/PrototypeAssetsTest.kt`，以及已有Tailnet测试夹具。最终按实际diff精确列出。

实施步骤：

1. 逐张查看相关375云端原PNG和ARIA/DTO；临时Python从实际源码、记录与像素几何复现问题，先保存基线结果。
2. 修Tailnet准备门控，保持来源、目标、grant、有效期、资源占用、明确确认以及引擎能力实态；不伪造direct_udp。
3. 将正式按钮的role/disabled/可执行动作统一到合并语义节点，仍使用clickable(enabled)处理实际输入；补语义回归源码，Wasm DOM结果交同SHA云端。
4. 短按钮仅填充高度；页面宽度遵循原型max-width760；分隔线覆盖在行内而不累计占高。桌面按P规则调整布局，已批准D019/D025及真实系统不可用状态保留。
5. 设备展示按来源优先次序稳定投影，不改底层账户/设备/媒体状态。超出任务独占写集的已知差异精确列为交接，不越界修改。
6. Python静态解析/源码约束模型/原图几何检查，补真正Kotlin回归供云端；核旧测试保留、写集/LF/hash及diff。小提交，精确git add与commit --only，报告完整SHA和同SHA待验。

本机仅Git、Python文件/静态/mock与现有云端PNG读取；不运行Node/npm/浏览器/截图、Java/Gradle/Kotlin或任何编译/应用/媒体，不push/dispatch/cancel。临时脚本放 `C:/Users/HEI/.fastctx/world/conversations/codex-7530105f/scratch`。

## 已完成修复与真实复现

1. **Tailnet门控。** 两轮8次真实记录均为30秒候选有效、Canvas点击命中、`direct_udp=false/tailscale=true`、connect计数0。基线 `canStart` 错把Tailnet依赖UDP能力；修后接受任一种实际传输能力，并保持busy/routesBusy/Idle/deviceChoices门控。双端复用 `ConnectionState.canConnectRoute`，检查当前选中设备trustKey、routeTarget、候选target/id、非空有效期、available、media_session grant、账号来源及资源占用。Tailnet的profile必须为空且目标来自builtin:tailscale；官方/自建不能冒充Tailnet；Direct候选不能用于远控。`UiActions.Connect`明确确认、平台能力、402清错误时点和ConnectionStore原请求/审批逻辑逐字保留。
2. **真实按钮语义和行为。** PhoneButton与DPrimaryButton/DSecondaryButton在clickable之前建立合并语义，明确Role.Button/Disabled/OnClick。回调引用rememberUpdatedState的enabled和action，所以平台缓存首次OnClick之后仍读取最新门控和动作。Kotlin回归直接检查真实Modifier配置并反复调用首次缓存动作。该修改完成组件层行为；下文说明固定依赖仍不导出ARIA禁用属性。
3. **手机短按钮及列表。** PhoneMiniButton移除内层fillMaxSize，只填充30dp高度；全项目只有PhoneServersPage两处调用，官方/TS以及自建登录均核查。右侧动作按6dp分组，文字列保留剩余空间。我的页与服务器页分隔线改为行内绘制，六行菜单不再累计额外5dp；服务器说明按原型13px调整。未改登录动作、状态说明或真实HTTPS测量。
4. **横屏我的页。** 使用同一PhonePageColumn；横向padding=max(16,(width−760)/2)。390宽为16/358，844宽为42/760；不再用宽高比猜固定横屏边距。D019密码行及隐藏/清理逻辑保留。扫码按钮按原型34px与onSurface2处理。
5. **桌面协助。** 保留D025监听/来源/明确审批，将面板半径改18、头部18×22边距、17px标题与分隔线；输入行最大452，按钮120、间隔12，输入剩余320。1440正文820和960正文636均得到320/120，背景采用原型surface2；最近连接恢复分隔线与间距。
6. **桌面设置。** 原图四组深浅/桌面/紧凑在近卡片左缘取色均为app首行212、reference187（取样在圆角边缘），相差25px。源码布局修正后卡片外缘模型为186，消除标签栏重复16dp空白、独占3dp指示线以及标题差异；分隔线和指示线叠在标签底部。双主题段176→140，系统主题选项和真实不可用/刷新分支保留。
7. **桌面空态。** 采用原型28px标题规则；玻璃背景复用同一原图、同一450dp高度与裁切坐标，单独blur22/saturate160%，叠加135度白色.20→.06渐变与.22边框。文本和46dp按钮不经过滤镜。修复前原图可见粉蓝底图轮廓透穿灰玻璃，参考为模糊后高饱和渐变。
8. **设备显示。** 仅UiModelProjection按官方、自建、Tailnet稳定排序，同源内部保持原顺序；底层AccountState/projectDevices及trustKey不变。原图在线家庭/官方、离线过期/手机排序改为参考的官方/家庭、手机/过期；桌面离线名称保持正文色，离线状态仍保留。

## Wasm禁用语义的确定性剩余问题

本轮进一步读取固定依赖的上游源码，不再将其简单归因于Modifier顺序：

- 正式 `W/gradle/libs.versions.toml:4` 为Compose **1.12.2**，375的eb4基线也是同版。`R/design-preview/settings.gradle.kts:20`直接使用该目录；没有另一个预览版本。
- 上游tag v1.12.2对应commit `5f017375d926c73f1937408601b6cb28c12a8812`。
- 精确文件：[ComposeWebSemanticsListener.kt](https://github.com/JetBrains/compose-multiplatform-core/blob/5f017375d926c73f1937408601b6cb28c12a8812/compose/ui/ui/src/webMain/kotlin/androidx/compose/ui/platform/accessibility/ComposeWebSemanticsListener.kt#L230)。`syncNode`第230–284行只映射Text、ContentDescription、OnClick、TestTag、EditableText、role和几何，全文426行不存在Disabled或aria-disabled。
- 第248–254行只在justCreated时缓存OnClick，这是组件必须读取最新State的直接依据；新增回归验证false→true→false以及action替换。
- `replay_416_semantics.py`逐项核对两轮7+7个toBeDisabled失败的真实ARIA；源码约束回放确认即使正式语义含Disabled，固定Web映射仍丢失该属性。
- **因此仅整合本任务三个提交，原7项toBeDisabled仍不能判通过。父集成需要在正式依赖/平台语义适配范围修复Disabled→aria-disabled映射，或选取具备该映射的受验版本；不能改定位器、跳过断言或注入QA专用DOM补丁。** 本任务写集未授权依赖目录或平台代码，已提交所有可在当前范围完成的组件修复。

## 原图与参考规则

本轮目视16组app/reference共32张、其中4张difference，以及1张Tailnet业务图，共37张375原PNG。每张与375索引的SHA256比对，完整路径、尺寸、摘要见scratch `416-reviewed-images.json`。这些是修复前证据，不是本次提交的截图。

- PNG根E：`C:\Users\HEI\.fastctx\world\conversations\codex-c8a179ec\scratch\375-46746428828-artifact-15544812495`。
- 组名为下列key；每张精确路径为 `E/qa/test-results/visual-C10-C11-{key}-原型对照/{key}-{app|reference|difference}.png`。
- `phone-Dark-signed-out-servers`（另看difference）
- `landscape-Dark-signed-out-mine`（另看difference）
- `desktop-Dark-signed-out-devices`（另看difference）
- `desktop-Light-signed-out-assist`
- `compact-Dark-signed-out-mine`（另看difference）
- `phone-Light-success-devices`
- `desktop-Dark-success-devices`
- `phone-Light-signed-out-servers`
- `phone-Dark-signed-out-mine`
- `landscape-Light-success-mine`
- `compact-Light-signed-out-devices`
- `compact-Dark-signed-out-assist`
- `desktop-Light-signed-out-mine`
- `desktop-Light-signed-out-devices`
- `compact-Dark-signed-out-devices`
- `phone-Dark-success-servers`

- Tailnet原图：`C:\Users\HEI\.fastctx\world\conversations\codex-c8a179ec\scratch\375-46746428828-artifact-15544812495\qa\test-results\control-plane-windows-C05-Tailnet选线绑定目标、route-id和明确确认\windows-route-selected.png`；同目录`windows-route-selected.aria.yml`、`demo-dto.json`、`interactions.jsonl`及preview-state用于回放。两轮8条具体路径与点击/过期时间见scratch `416-baseline-replay.json`。
- 原型规则：`P/css/components.css:62`行与分隔、`:234`短按钮；`P/css/shell.css:205`页边距及`:223`760px最大列；`P/css/pages.css:225`空态玻璃；`P/css/desktop.css:244`桌面标题、`:567`协助面板、`:643`320/120输入行、`:718`标签栏、`:796`140px主题段。P只读。

## 最终精确写集

下列均位于 `C:\Users\HEI\Desktop\MoFo-Remote(2)\.temp\agent-worktrees\oreach-416-prototype-gaps`，使用精确路径提交，父仓仅本报告：

| 文件（相对W） | 最终行数 |
|---|---:|
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ConnectionState.kt` | 130 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopAssistPage.kt` | 201 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopComponents.kt` | 605 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopConnectModals.kt` | 213 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopDevicesPage.kt` | 294 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopSettingsPage.kt` | 196 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiModelProjection.kt` | 68 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneComponents.kt` | 752 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneMinePage.kt` | 108 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneServersPage.kt` | 265 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneBusinessContract.kt` | 61 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/theme/PrototypeImages.kt` | 123 |
| `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/TailnetMediaConnectionTest.kt` | 177 |
| `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/TailnetMediaFixtures.kt` | 112 |
| `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/assets/PrototypeAssetsTest.kt` | 109 |
| `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/desktopbusiness/DesktopBusinessTest.kt` | 230 |
| `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/integration/UiContractTest.kt` | 146 |
| `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/phonebusiness/PhoneBusinessContractTest.kt` | 284 |

## 验证、旧路径保护及云端增量

- `python -B <scratch>/replay_416.py`：两轮8次canStart真实阻断回放；22份相关ARIA保留原状态，其中真正7+7项禁用失败由专门语义回放筛选；14组原图取色/源码几何记录。
- `python -B <scratch>/replay_416_semantics.py`：固定依赖缺失映射、14份真实失败ARIA及缓存动作最新State模型通过。
- `python -B <scratch>/validate_416.py`：312项检查通过，包括18文件UTF-8/LF无BOM、Tree-sitter语法、精确写集、原有测试方法逐字保留、来源/目标/有效期/授权模型、组件语义与四尺寸约束。该检查不执行Kotlin类型系统或浏览器。
- 根已有 `design-preview/scripts/static_qa.py --source-root W`通过：36份原型文件摘要、172份共享源码、14处入口、56个可发现测试类、168项当前云端计划。最终共享源码摘要 `60a61bd4ea377ccfed7a15b6168b8e59886186c979eb94fa07e3f628906eabb8`。
- ConnectionStore、Routes、RouteDiscovery、MediaStore、UiActions、两端Model、PhoneRouteModals、密码行、Auth Key对话框、CurrentStream及S0 owner均逐字核对基线；370连接前配置、391明确审批与402重连错误生命周期保持。
- 已补真正Kotlin回归8项，全部在既有required类中。精确 `required_test_classes` 增量：`[]`。根合同/manifest不改。

| 既有测试类 | 原项数 | 新项数 | 增加内容 |
|---|---:|---:|---|
| TailnetMediaConnectionTest | 14 | 16 | 无UDP的Tailnet明确确认/批准/取消、旧就绪条件 |
| PrototypeAssetsTest | 6 | 7 | 玻璃饱和度保持alpha及中性色 |
| DesktopBusinessTest | 12 | 13 | 实时按钮语义与初次缓存动作 |
| UiContractTest | 7 | 8 | 来源排序、trustKey保持、退出过滤 |
| PhoneBusinessContractTest | 12 | 15 | 两端候选门控、实时按钮语义、760px页面宽度 |

父任务拣选三个提交、修复Web映射并整合375 QA/405夹具后，在**同一集成SHA**执行：

1. 正式共享Kotlin/Compose类型编译与上述59项测试（51项原有+8项新增），保留其他原测试，含PreconnectStreamRuntime/MediaLifecycle/TailnetApproval、PasswordVisibility与身份隔离。
2. 原每轮7项禁用断言不减项；真实Canvas在有效Tailnet上发出一次绑定目标/route-id/user_confirmed的connect，过期/不可用/来源不符时零请求；明确批准前零媒体开始，取消与超时路径完整。
3. 375的新增JS/真实滚轮可达性及当前父manifest全部场景，补齐此前首失败遮挡的后续路径；本任务不改QA计数。
4. 四尺寸390×844、844×390、1440×900、960×640，两主题与signed-out/success重新生成完整三联并逐张审图。重点检查短按钮与文字、横屏我的居中、协助320/120、设置首行、玻璃滤镜裁切和离线排序；静态坐标模型不计像素通过。

## 尚未达成的原型差异与交接

1. **Wasm DOM禁用属性**：上述Compose1.12.2确定缺口，需父集成处理依赖/正式平台映射。
2. **手机离线缩略图底色**：`W/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneDevicesPage.kt:162`外层没有原型`.dev-thumb`的`#0a1230`底色，163行将整层alpha设.5，浅色下和surface混合变灰。`phone-Light-success-devices`两张原图可见；该复数Devices文件不在任务独占写集，保持基线，不能用子层重复变暗伪装修复。
3. **手机空态玻璃**：同文件87–93行额外深色遮罩及硬编码蓝渐变仍与P/css/pages.css:225的背景模糊不同。375的phone/landscape深浅空态问题仍需对应文件owner修；本任务桌面空态实现不能算手机已修。
4. **桌面服务器行高/分隔**：`W/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopServersPage.kt:61`、67、70行分隔独占1dp，LoginRow第195–203行及ServerRow第233–241行继续使用原文字行高；375记录末端累计约18px，compact底部裁切。该文件不在写集；没有通过全局DTxt默认行高暗改其他页面。
5. **字体轮廓、头像采样、导航/侧栏图标与选中条、线路玻璃纹理**：375各对应组仍有已记录差异。当前修改集中于可定位布局/样式；新SHA尚无云端PNG，无法宣称这些像素差异消失。D019密码行、D025审批导致高度、真实系统能力不可用、刷新/分页入口继续保留。
6. **一次Windows Auth Key零请求**：保留375的push独有事实，未加重试或认定busy竞态。新run如重现需记录点击瞬间modal.busy、tailscale.busy、表单/弹窗身份与销毁标记、真实Canvas命中、UiAction派发时点和login_auth_key请求时点；在取得这些值前无额外生产修复依据。

## 提交收据

按下列顺序拣选，最后HEAD为完整交付：

1. `62abea17cf032295c206d67e9d11eb59c00bd615` — fix: 修复Tailnet连接准备与候选门控
2. `6b6a1fbd2b3c346b12955aa5eee118b84742cc61` — fix: 修正按钮实时语义与手机列表布局
3. `13105f6fe89e733fb8cf165cb1cd6ce7a99abc37` — fix: 对齐桌面原型布局与设备显示顺序

每次均精确 `git add -- <paths>` 与 `git commit --only --file <scratch>/416-commit-N.txt -- <paths>`。提交后18份工作区文件与Git blob及静态核验摘要全部相同，index/worktree干净，基线到HEAD的`git diff --check`通过。收据：`C:\Users\HEI\.fastctx\world\conversations\codex-7530105f\scratch\416-commit-receipt.json`。

临时脚本、证据与源文件摘录统一在 `C:\Users\HEI\.fastctx\world\conversations\codex-7530105f\scratch`。父仓本报告不提交；根preview/QA/manifest/合同、只读原型、媒体/平台/engine写集均未触碰。没有派生或联系代理，没有push/dispatch/cancel，没有本机Node/npm/浏览器/截图/Java/Gradle/Kotlin/Cargo编译、应用或媒体执行。
