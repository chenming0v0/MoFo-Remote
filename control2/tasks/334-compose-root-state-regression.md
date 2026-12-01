# 334：增加实际Compose根状态传播回归

用户已授权temp工作树/子代理和继续工作。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先读CLOUD-ONLY、310报告、333任务/报告及正式DesktopApp.kt/PhoneShell.kt。主代理已在Oreach dev提交0d25217：两处根从委托改为`val snapshot = runtime.state.collectAsState().value`，解决真实双端运行态更新但页面model停滞。你不修改生产源码；独立补真实重组接缝的回归。

从父仓当前dev建立 .temp/agent-worktrees/root-334-compose-regression，分支codex/compose-root-state-regression。先写父仓control2/reports/334-compose-root-state-regression.md记录HEAD/方案/写集/换行。根工作树gitlink可能仍旧，用主仓Chenova-Oreach已提交源码只读审查；最终主代理会把新gitlink随测试统一推送。不得修改其他工作树。

已有design-preview PreviewFinalStateTest直接调用phone.applySnapshot/desktop.applySnapshot，所以259项通过仍不能发现正式根停滞。请增加有意义的真实Compose根回归：首次组合PhoneApp/DesktopRoot后，异步变化真实UiRuntime来源（复用现有DemoEnginePort/SecretStore等fixture），验证后续至少两次账号/设备/初始化状态进入页面/可观测正式模型，无需人为触发根重组，不能手工applySnapshot代替待测根。要求旧委托读取方式可导致测试失败，新立即读取方式通过。不要只做源码字符串断言或一个同结构仿造Composable，必须正式根接缝。

独占写集：design-preview/src下新增相应真实Compose浏览器测试及必要既有test-only辅助；design-preview/build.gradle.kts仅必要测试依赖；如果现有Wasm Compose UI测试API不适用，可在已有qa正式根浏览器测试的对应case内补增量状态断言，保持148项/111业务图/64三联既有manifest与门槛，先在报告写明方案和API根据。不改生产shared、preview production adapter、workflow、共享合同或快照基线。需要新增必需测试类名交主代理更新合同。

必须沿实际runtime到页面链读源码并编写临时Python文件/静态验证脚本核对挂载和断言接缝、双端覆盖及源码保护；本机禁止编译/Kotlin/Gradle/Node/浏览器/应用/媒体，实际测试只能云端。可只读GitHub查官方测试API或既有云端依赖源码，不本机执行平台程序。务实只覆盖这次真实停滞回归，不做无关防御。

不派生/联系代理，不推送/dispatch，不clean/reset--hard/rm-rf。限定路径commit --only，英文前缀中文专业标题与正文，报告SHA/具体文件/新增测试/临时验证/待云端。不把静态脚本通过说成真实Compose通过。
