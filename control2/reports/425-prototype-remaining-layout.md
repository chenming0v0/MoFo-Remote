# 425：手机空态/离线缩略图与桌面服务器列表对齐

状态：限定写集实现与提交完成。最终HEAD `34fea26bd500a6e1c336c538ddb1e36957061a8b`，独占工作树干净；74项Python静态/原图模型检查与现有Python合同检查通过，待同一集成SHA云端运行和实际审图。下方实施前方案在正式源码修改前已写入。

## 实施前方案与固定来源

- Owner：`codex-f915db0f`，独立执行。
- R：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；父仓只写本报告，不提交。
- W：`R/.temp/agent-worktrees/oreach-425-prototype-remaining`，已存在的独占工作树；分支 `codex/prototype-remaining-layout`。
- 固定基线：`b17192d5a0023e53bc3d5f447234e79a99940af0`，初始 HEAD 与基线一致，index/worktree 干净，`git diff --check`通过；两份目标文件均 `i/lf w/lf attr/text=auto eol=lf`，无需换行转换。
- P：`C:/Users/HEI/Desktop/MoFo-Remote(3)`，严格只读。
- S：`C:/Users/HEI/.fastctx/world/conversations/codex-f915db0f/scratch`，临时脚本与证据均在此。
- 已全文读取任务425、CLOUD-ONLY、416报告159行、375报告325行；核对375云端PNG索引和相关原型CSS/页面、正式源码、组件及已有玻璃辅助函数。

计划写集相对于W：

1. `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneDevicesPage.kt`。
2. `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneEmptyDeviceGlass.kt`，仅手机空态专用辅助。
3. `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopServersPage.kt`，必要的文字/分隔辅助局部定义，避免修改全局组件。

实施顺序：

1. 原图目视后，用临时 `S/replay_425.py` 核对28张app/reference原PNG的SHA256、尺寸、14份comparison来源、36份P原文件摘要、生产图片与原型图片同字节关系，记录实际颜色、卡片边界和cover裁切模型。已执行，结果保存在 `425-source-evidence.json` 与 `425-baseline-replay.json`。
2. 离线缩略图在42%宽的固定外层添加原型 `#0a1230`，只让图像层以0.5透明度叠在底色上，在线保持1；不添加额外暗层。
3. 手机空态保留470dp竖图及36%裁切，移除整图暗罩和假蓝渐变；玻璃按实测卡片高度回到完整主图坐标，背景blur22/saturate160%，白色135度渐变.20→.06、边框.22、20/18/16内边距加1dp边框，说明行高22.275sp，46dp按钮和文本位于滤镜外。保留登录、刷新和busy门控。
4. **实际源码限制**：`theme/PrototypeImages.kt:70–76`的 `PrototypeEmptyGlassBackground` 固定使用横图，而 `P/js/pages.js:66`手机和横屏均使用竖图。直接调用会采错素材。遵守不改theme的写集约束，在手机专用辅助中复用 `PrototypeCrop.empty` 和 `prototypeEmptyGlassMatrix()`，沿用已有背景坐标/滤镜/渐变算法，明确选择竖图。
5. 桌面服务器按原型行内分隔（left62/top0/height1）替代独占高度；依据原图和CSS normal文字行高修正页面局部标题、分组及列表文字，保留14px行内上下间距、66px最小高度、真实账号状态、登录/详情/添加、HTTPS测量与诊断入口。短登录视觉按30px高度、动作组6px间距处理。
6. 只对本次改动做Python静态/几何/颜色/裁切验证，检查业务回调和其他源码逐字保持、UTF-8/LF及精确diff；必要Kotlin回归只交云端执行。分手机、桌面小提交，精确 `git add` / `git commit --only`，导出可整合补丁及完整收据。

## 已核实的修复前证据

E：`C:/Users/HEI/.fastctx/world/conversations/codex-c8a179ec/scratch/375-46746428828-artifact-15544812495`。
索引：`R/.temp/agent-worktrees/root-375-prototype/design-preview/qa/cloud-images-375.json`。

- 来源：run `46746428828` / attempt `1`，artifact `15544812495`，归档SHA256 `58c349abc88f2a6e2663660a8218f1c20f5bc9e7309a6cc952d64aa9fc9d75d9`；实际checkout `4a61a3dfd4b04b051c05a943531478efeb9878ea`，Oreach `eb4a2fcf827c727c196452cb4f89b9dba6134b91`。
- 已逐张目视14组app/reference共28张：phone深浅signed-out/success devices四组；landscape深浅signed-out devices两组；desktop/compact深浅signed-out/success servers八组。精确PNG路径和逐张SHA256见 `S/425-source-evidence.json`。
- 浅色离线手机同一局部采样：app `(40,502)=(128,135,146)`、reference `(40,386)=(6,16,43)`；深色app `(19,25,37)`、reference仍 `(6,16,43)`。旧图设备顺序不同，采样按同一设备卡片内坐标对齐；416排序修正已在425基线。
- 桌面原图空白列取色：app登录卡402–545，reference398–536；app自建卡594–741，reference583–723；末端差18px。reference分隔位于468及653，独占旧线位于475及667。两主题、登录状态、紧凑尺寸相同可见边界复核记录在baseline JSON。
- 手机空态原图中旧主图偏暗、曲线穿透玻璃清晰可见；参考为局部背景模糊。landscape登录卡在首屏之外，必须云端实际滚动验证。
- 原型：`P/css/pages.css:37–55,204–263`、`P/css/components.css:4–43,62–86,131–145,234–242`、`P/css/tokens.css:97–108`、`P/css/desktop.css:234–242`、`P/js/pages.js:25–73`、`P/js/page-servers.js:59–110`；375 comparison 的36份reference_source摘要与P全部匹配。
- 竖图：`P/task-mx1ein9d4g31c-04.png`，2161×3840，SHA256 `6d90dd147a3e74611263f4b827663a2577354fd584d90eacd9e72a4a21ce0a4a`；与W `app/src/commonMain/composeResources/drawable/prototype_portrait.png`同字节。手机358×470与横屏760×470均按同一cover/36%裁切，玻璃仅平移该整图采样。

## 执行约束与待验

本机仅Git/Python文件、hash、静态模型和已有云端PNG读取。未派生或联系代理；不运行本机编译、应用、浏览器、媒体，不push/dispatch/cancel。D019密码显隐、D025明确审批和真实系统能力不可用状态保留。

新SHA的Kotlin/Compose类型编译、实际文本测量、滤镜合成、四尺寸两主题新三联与真实滚动/动作验证均待云端。已有PNG属于修复前证据，不能作为本次像素通过凭据。最终提交、验证结果及required类增量见下文。


## 最终实现

1. **离线缩略图**：42%宽缩略图容器使用固定 `Color(0xFF0A1230)`，图像层单独保留在线1/离线0.5。设备卡其他代码逐字保持。实际竖图源像素 `(352,1104)=(2,15,38)` 经原型底色合成为 `(6,16,43)`，吻合深浅参考PNG采样；旧深浅底色的合成值也分别复现旧图，最大1级取整误差。
2. **手机空态玻璃**：移除整张主图暗罩和蓝色假玻璃。手机专用61行辅助复用已有 `prototypeEmptyGlassMatrix()`、`PrototypeCrop.empty`，使用正式竖图；完整主图尺寸先cover，再平移 `(-left,-top)`，不把玻璃窗口当成新的图像尺寸。玻璃按 `470−14−实际高度` 定位，背景单独blur22/saturate160%；前景文字、46dp按钮及busy保护保持。内边距含1dp边框为19/19/21/17，文字显式保留完整行框，说明行高22.275sp。
3. **桌面服务器列表**：分隔在下一行顶部绘制，62dp缩进、1dp厚，不占测量高度，绘制在按压背景之上。页面专用文字使用 `LineHeightStyle.Center/Trim.None/Mode.Fixed`，主标题41sp、分组18sp、中文行标题22sp/Tailscale标题20sp、说明17sp；保持14dp上下间距，模型得到普通行70dp、Tailscale行68dp。登录标签30dp，尾部元素6dp、文字与尾部14dp间隔。0/1/3个自建服务器的分隔和追加行结构已核对。
4. **业务保持**：所有显式onClick回调逐字一致；手机页面/折叠函数与桌面线路Hero、延迟逻辑逐字一致；账号、来源、在线状态、HTTPS采样逻辑保持。其余1296份已跟踪文件与修改前逐字节一致，包含全局组件、theme、domain、D019、D025、420输入/session和平台/依赖文件。

## 本机验证结果

- `python -B S/replay_425.py`：28张原PNG的尺寸/SHA256，14份comparison的run与Oreach来源，36份只读原型摘要，正式竖/横图与原型同字节；生成原图取色、桌面边界和空态裁切记录。
- `python -B S/validate_425.py`：74项通过。覆盖精确三文件写集、UTF-8/LF无BOM、Tree-sitter Kotlin语法、业务回调/未改函数保持、1296份受保护文件、原图颜色重放、358/760宽和1/2行说明的同坐标裁切、参考行框与0/1/3自建服务器结构。
- 修正后的静态模型：主图top131；登录卡top398、分隔468、bottom536；自建卡top583、分隔653、bottom723。真实旧图末端741，模型差18px。该结果是源码参数投影，实际Compose测量留云端确认。
- `python -B R/design-preview/scripts/static_qa.py --source-root W`通过：36份原型文件、177份共享文件、14处入口、59个可发现共享测试类、168项现有云端计划。共享源码聚合SHA256 `6435811f66532c3608be80b41a982f6989ce5a2ae825bbbaf8044c083d69283b`。
- 本轮未新增Kotlin测试类；既有commonTest全部逐字保持。**必须追加的 `required_test_classes`：`[]`。** 当前属于有限样式/布局修正，没有为常量添加重复测试；根合同、清单和阈值不改。
- 已核对本地缓存Compose1.12.2的ui-text归档存在LineHeightStyle的Fixed/Minimum模式；只读取归档，不执行Java/Kotlin。语法解析不代替云端类型编译。
- 两次提交使用精确路径 `git add` 与 `git commit --only --file`；提交后源码字节与Git blob、验证时hash一致，基线到HEAD的diff检查通过，index/worktree干净。

## 提交与可整合补丁

按以下顺序整合，第二笔为最终HEAD：

1. `d39a98ca1b6b9edb069f829d3ed7efa0a2c4ccd8` — fix: 对齐手机空态玻璃与离线缩略图。
2. `34fea26bd500a6e1c336c538ddb1e36957061a8b` — fix: 对齐桌面服务器列表行高与分隔。

固定基线：`b17192d5a0023e53bc3d5f447234e79a99940af0`。分支：`codex/prototype-remaining-layout`。

精确写集（相对于W）：

| 文件 | 行数 | 最终SHA256 |
|---|---:|---|
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopServersPage.kt` | 328 | `3c59c6df5350775cc16d2439c624d8577bfd1ec3f49ec57b83f91779240823ad` |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneDevicesPage.kt` | 227 | `9080af1946a13bea6ebfc6278003a027b5067bce85ecbe4c0a4a83230af86e82` |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneEmptyDeviceGlass.kt` | 61 | `d4437056ecf9429c7380668fc82764ead6a74e014d7727cb7fbbce107df70b7c` |

- mbox补丁：`C:/Users/HEI/.fastctx/world/conversations/codex-f915db0f/scratch/425-prototype-remaining-layout.patch`，24886 bytes，SHA256 `fb29d0dd692b64ccf35c8e72a5389715587a1b160c2071129dfdc26f61609ca6`。
- 补丁在自己的scratch临时index中从基线执行 `git apply --cached --check --whitespace=error-all` 和实际应用均通过；所得tree `5cc7540a035364b083331d343b87e485d8b80dbc` 与最终HEAD tree一致，真实index和工作树未受影响。
- 收据：`C:/Users/HEI/.fastctx/world/conversations/codex-f915db0f/scratch/425-commit-receipt.json`。父仓只写本报告且未提交。

## 原图与参考文件摘要索引

以下每组两张的完整路径为 `E/qa/test-results/visual-C10-C11-{组名}-原型对照/{组名}-{app|reference}.png`，E的绝对路径见前文。逐张完整路径、尺寸、comparison路径及其hash同时保存在 `S/425-source-evidence.json`。28张均在本轮目视，均为375修复前云端原PNG。

| 组名 | app SHA256 | reference SHA256 |
|---|---|---|
| `phone-Dark-signed-out-devices` | `35de577e19ab24720c370dd599c50221075d4328a4b0315553f79b10a87da085` | `be07c7d90ac2c2e052c020e6e1687ff1ff936946710778a839cc1c49369cf723` |
| `phone-Dark-success-devices` | `4534d841570d20632abecf4291e98d9593547fa10da9e69a8cf53cab8ca56748` | `399066570b2e09f33bf9eeebcce717c75a2099ba7e75749c4bb26241c214ca08` |
| `phone-Light-signed-out-devices` | `d741eaa691d8dfe15e4de4682193c6f09a14ce726ddf74fd3b8bc8bacbf0559b` | `14d9e8ee8c347246455082af63adc67be8843580bd80e6fe9c861d22d0c828bc` |
| `phone-Light-success-devices` | `a8fc0f4cea9100a818d6228e4d3d891c5351f1a4c0e231422dcb36a85a48c1e0` | `5c453daba1f5410becadc1aef9281b79a75c6a567f2c6f35a6080e46ee4b65d3` |
| `landscape-Dark-signed-out-devices` | `8cd94636319cfafb4efd07f393fbeb59d1099e60f7677eb39ecf1551862d9742` | `9962aadb606a1629a8a83a0452d3b6a637b4bf5ec51bf4a2e9344613b1d98b95` |
| `landscape-Light-signed-out-devices` | `298f47757b4c350b9751bec56043e9f40b102e1f5fd57de4767b465d7390630c` | `7e1843ccc376c70bc5fecc41fd4a1923a99a404e2f377e1e8545725b0a88a14c` |
| `desktop-Dark-signed-out-servers` | `02560238d792e91761d007d6a4a6a71f900e650376a450d303320ee52dea6c57` | `fcbf3a52a62311fcc17701e71dd5c6384e0f0787af200e98954daa1cd4c8a114` |
| `desktop-Dark-success-servers` | `f4a868ff831d14581f1c1183b74d62d7b95d1629af5a735e9ff7ab837db8a9b0` | `aa90a4ceb36c094a028856d1bd9767ff2030e852062a18cd124f605f627cc6fb` |
| `desktop-Light-signed-out-servers` | `e4bf0a06d6fa8a2b1c766f1e95fb816f02c4919f172f6e0c194d5087cf2e4529` | `dda09c5f03f4cd50a088a8d1d3fef92834baed4e8434a2f99eeafb4957bb1f01` |
| `desktop-Light-success-servers` | `08e89d3fcd353ff7d72d15cd1ad674f2a69b9fbe9a09979e50ca25c1608b9c3a` | `fc87ff750deeee51e6e2202a928481c110f72f3140e9cff0f673edffe1601f19` |
| `compact-Dark-signed-out-servers` | `c5ec0ed614522fe28bca82a799c2e379c1992fae12c492da2fa9fba470191f14` | `27121961d344d6fe8925a3e4ae1592284ff0d388280810a6758dc08480487ce0` |
| `compact-Dark-success-servers` | `d3d274c8670c9b206cc2b5396437c14dd6b2cd21b03714b1e81ade8f45cbdba7` | `cae4b64c218b562ab729f5ecb4bada32276b5d5145c355db5d78c34de414878f` |
| `compact-Light-signed-out-servers` | `181c770a063bc12acd10e890a67f0bfabc93239ef2017ac47c714f25e7484f14` | `bc41b40713d7fe232d32ddbce25c681ecba4eb2a4c504de1548b843def1c7ff5` |
| `compact-Light-success-servers` | `7e181bbaf0ea02922f92c1288c2cd18136e0ac724d46c0aa2f826bbccbbcc4cc` | `dd3d0d1170de5dc38de3f35ad3eba9c71a660438f87c0ef15fe47f68ffeafc2a` |

关键参考源码（P下相对路径；36份完整摘要在来源JSON）：

| 文件 | SHA256 |
|---|---|
| `css/pages.css` | `0394def3f92de35a25e5b1681ef8ee1e13a869183aad42692540a1c4ac202d99` |
| `css/components.css` | `c2b527900820fd02e714cf30cb8e3176494c57d15a69b76740d27b73ef887be8` |
| `css/tokens.css` | `b125d1a566315e81a767153a70c8eebc193b626d3fa00260b7bdc609614f094c` |
| `css/shell.css` | `8e8390bb931fbae8639e69801c9c26d2129d3bd20677eb1735117a5b7bf544e2` |
| `css/desktop.css` | `b26332596677e0d4de675df6832a11a9e534429ddee058c4606e219eea801262` |
| `js/pages.js` | `2ff8c2d6560260133977c43d3c116c210aa5fb67a163de88436a5e9b60f79152` |
| `js/page-servers.js` | `d83d490efec86e9cb517f7d6f820433323287a227e85a44ef886c5a20132fb94` |
| `js/desktop-shell.js` | `b7653c7ad2deb2dcbed859569aace1b5cd5ce575d8b5329f790318ec44c136a7` |
| `index.html` | `a24bec516d21ce8b55b82e5aefb3bd16845572cb428476bb5a2c1efabbd69a0b` |

临时验证/证据文件摘要：

| 文件（S下） | SHA256 |
|---|---|
| `425-source-evidence.json` | `80df3b93e61bef71cd2e349e3e205d3ba5d10a572c2e8deb284ae578bc5a247e` |
| `425-baseline-replay.json` | `e7f7051c418a206cc0c3efbe17b28e26ac82115c37fcb7a412c0e66c30e8501e` |
| `425-static-validation.json` | `920f0765c0548295be7b9027ba59e9f2ffc402859e06a0c3c1aaaee9fef5fa20` |
| `replay_425.py` | `8fefcace4a5ef66937d4247c12306ebb25fa926423db908f9dc1a00d738eb816` |
| `validate_425.py` | `8e658b34f7b2b6500a210db9bf5403c1ce0968cec8a476a3a964791437fd7ad7` |

## 同一集成SHA的云端待验

1. 正式共享Kotlin/Compose/Wasm编译及现有全部required测试，保留D019密码显隐/默认遮蔽/离页清理、D025明确批准、身份隔离和真实系统能力不可用断言；本轮required类增量为空。
2. 390×844、844×390的devices，以及1440×900、960×640的servers：深/浅、signed-out/success共16组新app/reference/difference，逐张审阅。原图、参考规则、基线阈值保持。手机需看离线竖/横图的固定底色、在线保持、玻璃同坐标采样、22dp模糊及160%饱和度、边界接缝和前景清晰度。
3. 追加或复用已登录无设备场景：phone/landscape深浅实际滚动到玻璃；说明换行后背景位置正确，只有一个刷新按钮；busy时不可重复刷新，未登录去登录可打开真实账号选择。横屏首屏未露出的玻璃不能仅靠首屏图判通过。
4. desktop/compact真实滚轮到家庭服务器与添加行，检查标题和说明不裁切、整行及尾部动作可点、真实登录/详情/添加和HTTPS诊断保持；同时覆盖空服务器、多服务器及官方/TS登录状态。紧凑屏按原型本就需要滚动，验收目标包括完整可达性。
5. 实际文本测量及滤镜合成尚无新SHA云端结果。布局模型和旧图取色不计pixel通过；必须待上述新截图和真实交互后给出视觉验收结论。

本轮没有派生或联系代理，没有push/dispatch/cancel，没有本机Gradle/Kotlin/Java/Node/npm/Cargo/C++/浏览器/应用/媒体/OCR执行，未修改只读原型或全局组件。
