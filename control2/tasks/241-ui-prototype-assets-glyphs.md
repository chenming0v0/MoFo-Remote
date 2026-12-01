# 241：恢复原型素材、精确图标与公共主题（F组）

完整读取本任务、control2/CLOUD-ONLY.md、UI-REQUIREMENTS.md、reports/227-prototype-parity-audit.md（尤其F10/F12/F14、Miuix证据）。用户要求严格按 C:/Users/HEI/Desktop/MoFo-Remote(3) 高保真原型完成现有实现，不另设计，原型只读。已授权修改和提交。所有shell用fastctx on hei1491，不开或联系子代理，压缩后重读任务。

## 独立源码工作树

唯一源码写入根 C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui，codex/prototype-parity-20261201，53cd29d保存了43个原始UI文件（逐字节与交接hash一致）。主 Chenova-Oreach 中43个WIP原件禁止改。任务/报告写主根control2。CLOUD-ONLY：不能本机编译/应用/npm/gradle/java/模拟器/媒体，仅源码、Python文件/AST/hash、Git操作。不要push或调度workflow。

本任务独占：app/src/commonMain/.../ui/theme/*.kt；ui/session/Glyphs.kt；ui/phone/PhoneComponents.kt；ui/desktop/DesktopComponents.kt和DesktopIcons.kt；app/build.gradle.kts、gradle/libs.versions.toml；新增公共素材资源（优先Compose标准资源目录，必要app/src/commonMain/composeResources/drawable，原型素材命名清晰）、相关资源账本/许可说明；可新增专用静态检查scripts/ui/和commonTest/ui/assets测试。不得改业务页面、model/shell/入口、session其他文件、guide/scan、domain、引擎/decoder/workflow。240同时在该UI工作树改A组，不接触它的文件。

## 必须完成

1. 修73个Glyph：当前值是SVG XML，却传PathParser。直接按原型icons.js精确转换path/rect/circle/圆角/多形状/填充/stroke与viewBox，或采用能在Android/Desktop/Wasm一致工作的资源。不能简单把所有XML丢给path parser，不能替换近似库图标。保留现有Glyph、PhoneIcon、DIcon调用接口，统一共享几何实现，避免三套漂移。对全部73项静态解析/几何正负夹具，供云端全图标渲染。
2. 原样复制原型指定三张图片，记录路径/hash，取代自绘替代品：task-mx1ein9d4g31c-04.png、1795940967_f90e9d9a63530dd32ee08c7b.png、task-mx1kxrmmjf0eq.png。按JS/CSS确认每张用途、object-fit/position/遮罩，不盲套；保留UI组件API，以真实资源加载恢复头像/缩略图/背景。不要使用imagegen重画；这里只原样复制用户给定素材。
3. 保持已匹配token颜色/圆角等；按实际0.9.4源码把原型token接MiuixTheme并提供所需PopupHost。参考证据缓存 C:/Users/HEI/.fastctx/world/conversations/codex-13975be3/scratch/miuix-094/。不为现有纯Box弹层强行套不符视觉的组件，不无依据升级依赖。PopupHost按唯一宿主处理，避免Scaffold重复。
4. 补公共错峰/弹层进出/按压参数与细节（原型motion.css），修PhoneDialog底距/可用高度，背景模糊只作用背景。页面shell自身转场不在范围，在报告给具体接法。不得引入未核实API，也不要因为SansSerif名相近声称字体100%一致。
5. 先写具体实施方案到任务，确认实际源码和diff/LF；原始baseline存在两文件EOF多空行，不扩大清理范围。临时Python验证全部SVG可解析、几何/填充保留、三个素材hash、调用接口及资源Gradle适配；本机不能真正构建或渲染，云端验收待主代理。
6. 显式暂存自己的文件提交UI分支，不全量staging、不reset/clean、不push；专业英文前缀+中文标题/正文。写 control2/reports/241-ui-prototype-assets-glyphs.md：SHA、文件/API、资源hash、验证脚本/结果、后续页面所需接线、真实云端待验。只修有证据的当前差异，不扩展新设计。

## 241 实施方案（2026-12-01，先于源码修改）

- 已完整阅读本任务、CLOUD-ONLY、control2/UI-REQUIREMENTS.md 和 227 报告；核实 UI 分支及当前 diff，无既有暂存修改。限定 F 组文件；原型和主仓 UI 哈希留存后只读。
- 图标以原型 js/icons.js 为唯一几何来源。用 Python 静态提取 72 个字面量并按原型公式展开 srv；将 rect/circle 精确转弧线路径，保留每个元素的 fill/stroke、evenodd 和 srv 变换。生成共享 Kotlin 数据与 ImageVector 渲染器，三个旧 API 均委托它。Android 额外遮罩按原型 android-white.png 原样复制，不再手绘。
- 将三张指定 PNG 原样复制到 Compose drawable，保留源名与 SHA256 账本；头像、默认横竖缩略图、线路背景改用真实资源。对照 CSS 分别提供 30%/36%/38%/58%/62% 对齐；原型 shot 本身为 CSS 模拟桌面，保留其语义。增加资源依赖和稳定资源包名，记录预览工程还需接入的资源路径。
- 按本地 0.9.4 发布源码核实 Colors、TextStyles、PopupHost；在 OreachTheme 映射原有 token，并提供明确的单宿主策略。保持依赖版本和现有 Box 弹层。
- 抽出 motion.css 的曲线、错峰、按压、弹层进出公共实现；组件采用按压回弹，PhoneDialog 对齐底距18dp和实际可用高度。退出动画只在真正保留可见状态时生效，跨页面宿主接线在报告列出。背景滤镜/模糊仅施于背景图片节点。
- 本机只跑 Python 静态验证：73 SVG 全量提取与几何/填充、破坏夹具、图片哈希、Gradle/接口/主题契约、LF与原主仓不变；云端用 commonTest 构造全部 ImageVector 和图标图集渲染验收。显式暂存 F 组文件提交，不推送、不调度。
