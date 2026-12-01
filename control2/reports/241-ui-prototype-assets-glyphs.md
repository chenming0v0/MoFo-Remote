# 241：原型素材、精确图标与公共主题实施报告

日期：2026-12-01。任务：`control2/tasks/241-ui-prototype-assets-glyphs.md`，F 组。源码工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui`，分支 `codex/prototype-parity-20261201`。提交 SHA：`7d7b1db52b3d80a5c3aba7a766c7f4d4a598e69b`（`fix: 还原原型公共图标素材与主题动效`），28 个 F 组文件，未推送。

## 已实施

- **73 个 SVG、134 个元素路径**：`ui/theme/PrototypeGlyphData.kt` 从锁定的原型 `icons.js` 静态生成；完整保留 path、rect 圆角、circle、多元素、fill/stroke、evenodd 和 srv 的缩放平移。原先 `play` 全体填充、`sliders` 圆钮漏填充、`srv` 退化为普通 server、圆角被拉直等差异同时消除。`Glyph`、`PhoneIcon`、`DIcon` 共同调用 `PrototypeGlyph`，三个旧 API 不变；Android 使用原型 `android-white.png` 遮罩，代替手绘小人。
- **指定图片原样恢复**：三张 PNG 原样复制到 Compose 标准 drawable。CatAvatar/DCatAvatar 使用原头像及原渐变底色、外圈；LandscapeThumb/PortraitThumb/DArt 使用原横竖图；ConstructivistBackground 使用原横图、来源色调和 24 秒平移。原型 shot 本身是 CSS 示例桌面，保留其示意画面语义。
- **跨平台资源配置**：`app/build.gradle.kts` 增加 Compose resources、Android KMP resources 开关和固定资源包名。Miuix 0.9.4 与 Compose 1.12.2 版本不变。
- **Miuix 主题与宿主**：原颜色/圆角 token 保持，映射 0.9.4 的 Colors/TextStyles；官方 Scaffold 创建独立弹层状态并使用自带 MiuixPopupHost。嵌套 OreachTheme 通过 CompositionLocal 避免重复；已有 Scaffold 的调用者可显式 `popupHost=false`。旧 OreachTheme 两参数接口保留重载。
- **公共动效**：spring/bounce 对齐 motion.css 的 linear 采样；补页面/列表错峰、详情方向、菜单进场、弹层进入/退出、按压反馈和开关按住伸长。PhoneDialog 底距 18dp、可用高度来自父约束，移除固定 660dp 上限；遮罩关闭先离场后回调。
- **背景模糊隔离**：PrototypeRouteBackground 在玻璃区域重绘同坐标的背景图片，blur 仅在该图片节点；文字不参与模糊。提供 blurEnabled=false 与动态背景/减少动态偏好接口。

## 文件与 API

F 组既有文件：`app/build.gradle.kts`、`ui/theme/OreachTheme.kt`、`ui/session/Glyphs.kt`、`ui/phone/PhoneComponents.kt`、`ui/desktop/DesktopComponents.kt`、`ui/desktop/DesktopIcons.kt`。

新增主题文件：`OreachMiuix.kt`、`OreachMotion.kt`、`PrototypeGlyph.kt`、`PrototypeGlyphData.kt`、`PrototypeGlyphGallery.kt`、`PrototypeImages.kt`、`PrototypeRouteBackground.kt`、`PrototypeModal.kt`、`PrototypeTransitions.kt`、`PrototypeSwitch.kt`。均位于 `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/theme/`。

新增 `scripts/ui/prototype_glyphs.py`、`test_prototype_assets.py`、`prototype-assets/{README.md,manifest.json,icons.js,motion.css,tokens.css}`；新增云端测试 `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/assets/PrototypeAssetsTest.kt`。四个 drawable 位于 `app/src/commonMain/composeResources/drawable/`。

四个原公共组件文件的 74 个公开函数全部保留。`LandscapeThumb`、`PortraitThumb`、`DeviceThumb`、`DArt` 仅追加带默认值的尾部裁切参数，现有调用继续有效。新增组件 API 和完整集成例子详见 UI 工作树 `scripts/ui/prototype-assets/README.md`。

## 素材 SHA256

| 原始文件 | SHA256 |
| --- | --- |
| task-mx1ein9d4g31c-04.png | `6d90dd147a3e74611263f4b827663a2577354fd584d90eacd9e72a4a21ce0a4a` |
| 1795940967_f90e9d9a63530dd32ee08c7b.png | `837c5200a44d68e55382c3c84cfa1af634f04fa2dae292cb2e19076da36a73f9` |
| task-mx1kxrmmjf0eq.png | `7f578e811333b30f9de3eb1069bd20712f394643d48307bb48052a9712049a3e` |
| android-white.png | `b912e62ef5bfd40f13224f25065991032436e5d9424e0427a0819fb784a08219` |

源名、目标路径、尺寸、大小和原型 JS/CSS 摘要记录在 manifest。用户授权原样用于本项目；原型未附独立素材许可，未擅自给它们声明公有领域或第三方图标许可证。

## 本机验证（静态，未编译/渲染）

- `python -B scripts/ui/prototype_glyphs.py`：73 图标/134 元素几何与生成文件逐字节一致。
- `python -B scripts/ui/test_prototype_assets.py`：14 项通过，覆盖所有 SVG、73 个 XML 被 pathData 校验器拒绝、14 个损坏几何/属性夹具、圆角/圆/混合填充/server 变换、原图/快照 hash、资源配置、动效逐点一致、单宿主、模糊作用节点及 LF。
- `C:/Users/HEI/.fastctx/world/conversations/codex-fa2dda56/scratch/241-ast/check.py`：使用预编译 Python tree-sitter 0.27.0 / tree-sitter-kotlin 1.1.0 做源码 AST 检查，16 个 Kotlin 文件无语法错误。没有执行 Kotlin/Gradle/Java。
- 按 Miuix 0.9.4 发布源码核对 Colors/TextStyles/Scaffold；按 Compose 1.12.2 发布源码核对 ImageVector Builder/group/Path、ColorMatrix/graphicsLayer API。仅下载并读取 sources.jar，没有运行构建工具。
- F 组 diff 无 CRLF/空白错误；原主仓 UI 57 个文件（含 43 个 WIP）与开始时 SHA256 一致。比对账本：`C:/Users/HEI/.fastctx/world/conversations/codex-fa2dda56/scratch/241-main-ui-before.json`。原型只读。

## 页面所属组需要接入

1. **裁切参数**：手机空态 PortraitThumb 传 `PrototypeCrop.empty` (.36)；手机详情 DeviceThumb 传 `PrototypeCrop.phoneDetail` (.38)；桌面空态 DArt 传 `.empty`，设备详情默认 `.desktopDetail` (.58)。当前缩略图/头像默认 .30。
2. **桌面线路背景**：DesktopServersPage 的局部自绘 Canvas 不在 F 组，换为 `PrototypeRouteBackground(line?.src ?: "none", Modifier.fillMaxSize())`。保留上层标题、玻璃和正文。手机对应公共调用已接。
3. **页面错峰**：对子项应用 `Modifier.prototypeEnter(index, kind, navigationKey)`；Page=620ms/36ms，ListItem=0/60/110/160/200ms，Push/Back=600ms/28ms；重绘保持 key，导航才更换。弹窗内条目用 DialogItem，普通菜单用 Popup。
4. **所有关闭路径的离场**：PhoneDialog 的遮罩关闭已完整延时；业务按钮直接 `state.pop()` 仍会直接移除组合。页面宿主改用 `PrototypeModal(visible, onDismiss, onHidden, desktop=...)`，在 onHidden 中 pop，避免把新弹窗误移除。桌面弹窗同理。不得仅在销毁后等待 delay。
5. **偏好/降级**：外层提供 `LocalPrototypeMotion`；reduced 来自系统减少动态，decorations 来自用户动态背景偏好。旧接口默认仍有动画。低能力端可关闭背景 blur，保留现有半透明玻璃底色。
6. **Wasm 预览**：预览工程的 commonMain 源目录共享不能自动生成本模块资源访问器。G 组需添加 Compose resources、同包名和指向 UI `composeResources` 的 customDirectory；README 有完整 Gradle 片段。未改预览工程或业务入口。

## 云端待验

- 执行六项 `PrototypeAssetsTest`，包含 73×3 种描边宽度的真实 ImageVector 构造。
- 挂载 `PrototypeGlyphGallery`，深浅色全部 73 个图标及 Android 遮罩、14/24/40dp 三个尺寸、三个旧 API 分列截图，重点看 srv 镂空和 pip/sliders 填充。
- Android 正式 APK、Desktop 分发、Wasm 预览确认 PNG 打包及加载；同视口核对头像/设备/空态裁切，线路色调与仅背景模糊，低 API 降级。
- 手机 390×844、横屏及桌面缩窗验证弹窗可滚动、18dp/24dp底距、可用高度、点击遮罩退出和页面宿主退出。录制列表错峰、按压/开关/菜单动效。
- SansSerif 回退字形和截图仍须对照原型字体栈；此报告不声明像素100%一致。

本轮没有本机编译、应用运行、子代理、推送或 workflow 调度。提交只包含 F 组文件，A 组并行改动由其任务独立保存。
