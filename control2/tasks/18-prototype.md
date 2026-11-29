# 用户新增：miuix 高保真双平台持续预览

当前根目录C:/Users/HEI/Desktop/MoFo-Remote(2)。用户明确要求Windows与Android高保真原型、能方便Web预览、原型与实际UI一致，要求子代理做。请先读control2/IMPLEMENTATION-CONTRACT.md、reports/13-implementation.md与Oreach app/commonMain真实界面。按需使用design/ui-ux-pro-max技能：C:/Users/HEI/.codex/skills/ui-ux-pro-max/SKILL.md；使用前向用户简单说明。所有shell通过fastctx on hei1491；functions.exec首行 // @exec: {"max_output_tokens": 60000}。禁止本地gradle/npm/cargo编译，所有构建GitHub；不git切分支/提交/推送、不调用子代理。

你独占根目录design-preview/**和.github/workflows/prototype-control2.yml以及control2/reports/18-prototype.md。不要修改Chenova-Oreach任何现有源码：应用审查23正在运行，必须等主代理集成修改。可读取真实共享UI。核实miuix0.9.4是否发布wasmJs目标，基于真实官方依赖生成一个可在浏览器运行的Compose/Wasm预览工程。

最佳实现：Web预览编译时直接包含Chenova-Oreach/app/src/commonMain/kotlin源目录，调用同一个OreachApp、相同主题/组件/布局，提供专用演示EnginePort/SecretStore（只在prototype中），支持邀请、连接过程/失败/诊断状态、账号、设置暗色等交互。这样应用源码变更会自动更新原型，不复制两套UI。按宽屏Windows（1440x900左右）和手机Android（390x844左右）提供可切换或并排iframe/device-frame视口；响应式窗口真实调整共享UI。页面中文，清楚说明演示数据。对未实现的远程画面/输入等未来场景，如需要高保真展示可在prototype专用路由加预览但明确功能规划，实际UI与已实现部分必须逐像素共源。

要求视觉完成度：miuix颜色/圆角/排版与真实app一致、层级清晰、手机安全区与桌面尺寸舒适、浅色深色、空状态/错误/连接状态可演示。不要造一份不同技术栈的粗略HTML冒充同一UI。外层展示框可以轻量HTML，只负责视口/平台切换。

CI在主仓dev2/main2构建，checkout submodules固定当前gitlink（必须含共享UI）；当前根Gradle可参考但独立工程避免依赖Android/Desktop模块。固定版本与校验wrapper，生成wasm生产分发ZIP、SHA256SUMS、BUILD-INFO和必要许可/源；upload-artifact缺文件失败。可加入CI Playwright Chromium访问构建预览、两尺寸截图+关键UI交互自动验收；不能在本机编译。若浏览器工具或UI库需要能力，查工具/技能正确使用，所有本地shell仍fastctx。主代理会触发CI并下载产物启动预览；不要自行写GitHub Pages部署覆盖另一组，产物先给当前聊天可预览。

交付报告必须列出具体文件、miuixWeb支持证据、共享源复用方式、构建命令/运行入口、截图验收方式、真实完成与未验收项。报告不替代云端编译。若common代码存在JVM-only调用使Wasm无法编译，记录具体文件和最小平台无关调整建议由主代理审查后修改，不另复制永久分叉UI。
