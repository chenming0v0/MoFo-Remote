# 227：逐项核对高保真原型与现有 UI

## 用户最新要求
辰林指定 C:/Users/HEI/Desktop/MoFo-Remote(3) 为高保真原型，目标是 100% 按原型做。原型和现有 UI 都已有较高完成度，本任务找出没完成、不一致或没有接通的部分，供后续补齐；不另起设计、不仅凭交接的审计结论判定现状。任务与后续指令必须以文件持久化，压缩上下文后重读本文件。

## 先读与范围
工作根 C:/Users/HEI/Desktop/MoFo-Remote(2)。只读原型 C:/Users/HEI/Desktop/MoFo-Remote(3)/index.html、注意事项.md、js/**、css/** 及必要的原型图片。只读实际实现 Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/{ui,domain}/**、App.kt、androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/MainActivity.kt、desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/DesktopWindow.kt、构建依赖、design-preview 及原有 UI 测试。读 control2/UI-REQUIREMENTS.md、DECISIONS.md（其中用户后续决议优先于旧要求）、CLOUD-ONLY.md、HANDOFF-20261201.md 第7节。

Oreach 当前 43 个未提交 UI 文件是必须保留的 WIP；主代理已记录 hash，已有云端 snapshot-pre-moonlight-decoder-20261201。不要修改这些文件，不提交，不清理，不改原型。Android/Windows 解码代理在 .local/wt/and、win 独立工作，你不要触碰。

## 核对方法和产出
逐页逐状态建立原型→实现映射：手机和桌面外壳、四导航、设备列表/详情、远程协助、服务器/线路选择、我的/账号、设置、认证及其他弹窗、远控会话/工具栏/控制中心、键位层、扫码、引导、图标、主题、动效、尺寸/间距/字体/颜色、窗口按钮、真实数据与事件回调。必须对比实际 CSS/JS 与 Kotlin 源码，检查相关截图参考；不能因文件/函数存在就算完成，必须追踪实际入口、调用和状态。

区分：已匹配；局部差异；完全缺失；外观已做但数据/交互未接；仅静态代码不能判断、需要云端截图确认。不要捏造匹配百分比。对真实差异附原型和实现的完整绝对路径、行号、触发入口与用户可见结果。

重点复核交接里 Glyph PathParser 对 rect/circle、MiuixTheme/PopupHost、DesktopRoot 演示数据、窗口按钮等结论。确认 Miuix 当前 0.9.4 实际可用依赖与组件，避免凭记忆断言缺 API。不改变原型风格来迁就组件库。

编写临时 Python 静态核对脚本，复现图标数据类型/页面映射/入口回调等重要问题。所有 shell 使用 fastctx run on hei1491，临时文件用你自己的 scratch。CLOUD-ONLY：本机不编译/运行应用、Gradle、Rust、媒体、模拟器或驱动；只源码/静态/图片查看/hash/文件解析。不要开启本机 Web 服务。需要后续视觉验收时列出明确云端场景。

最终写 control2/reports/227-prototype-parity-audit.md，并提供一个可执行的补齐清单，按阻止正常使用的缺口、视觉高差异、小细节排序；建议分组必须具备互不重叠的文件范围，沿用现有代码。务实：只报实际会碰到的问题，不报与本轮无关的理论边角。不要再调用其他子代理。
