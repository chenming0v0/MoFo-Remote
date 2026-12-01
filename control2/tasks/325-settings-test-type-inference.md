# 325：修复Windows设置共享回归的类型推断

主代理执行。Shared UI46724994292/0561414已完成生产common编译，compileTestKotlinDesktop在DesktopSystemSettingsTest.kt:142失败。期望值listOf(SetTheme)推断为List<UiAction.SetTheme>，实际calls是MutableList<UiAction>，kotlin.test.assertEquals的泛型输入约束无法统一。

仅为期望列表显式标注listOf<UiAction>，保留实际主题动作与其他设置独立运行的断言。不改生产逻辑、用例数量或等待预算；先核LF/diff，限定单行提交，云端重编译验证，不本机Kotlin工具，也不为类型标注新增镜像测试。
