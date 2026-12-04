# 286：Oreach 手机界面高保真布局与视觉收敛

## 依据和证据

依据D025与280审图报告。280使用原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)`（只读）及旧云端成功落盘原图，来源根SHA `0acf092b8616b517e8f6cdcba02e3738e7107cae`、Oreach SHA `f3c2d59134f40d0b750d869f95ec4c6d9b497612`，artifact `15501418043`。52/64组已人工逐组三联图审阅；12组缺图。任务仅处理审图中证据充分、由正式手机Compose组件控制的视觉/layout项；成功设备和登录状态错配归267预览scenario/状态投影审查，不在本任务中伪造数据。

重点原图证据：390px手机服务器页“添加”pill拉伸成长条挤压标题；横屏多个页面左右内边距约16dp而原型约42dp；协助页设备ID单行越过卡片；手机设备空态多出“如何添加设备”链接，玻璃卡片偏灰偏暗；协助文案仍说“设备ID及验证码”，与D025确认的新明确批准流程不一致。注册/设备/路由业务逻辑不在本任务范围。

## 独立工作树与唯一路径

在Oreach当前远端dev `93d54089ed48891df6c08448c60d780b04923979`上创建隔离worktree：
`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-286-phone-visual`
分支：`codex/oreach-phone-visual-parity`。

只可编辑以下Oreach源码路径；开始前检查工作树、原始LF/diff并把方案写入父仓任务报告：
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneComponents.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneDevicesPage.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneServersPage.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneAssistPage.kt`
- 父仓报告 `control2/reports/286-oreach-phone-visual-parity.md`

禁止修改 `PhoneModel.kt`、`PhoneAuthModals.kt`、`PhoneRouteModals.kt`、AccountStore、UiProjection、预览adapter/workflow、Android媒体/解码/ABI/锁文件及其他worktree。保持276注册/设备操作，尤其收藏/最近记录与请求业务动作。

## 实施合同

先读CLOUD-ONLY、STATE、D025、276/280报告和上面四个文件。只按原图能支持的空间、宽度、对齐、颜色和文案证据调整；用临时Python解析/约束夹具复现按钮不挤标题、390/横屏布局边距、设备ID在卡片边界内完整可读、最近入口仍可用。不得把demo假装为生产状态、不得移除真实空态或改用户操作功能。D025明确允许的账号确认/授权差异保留；“验证码”旧文案按真实当前流程改成明确请求/批准。

禁止本机Gradle/Kotlin/Java/Android/浏览器运行；不能伪称视觉已云端验收。修后仅提交明确允许的源码路径，不推送/dispatch。下一步由主代理推新SHA并运行完整148交互测试/111业务图/64对照截图，基于同SHA原图复审。报告列实际差异、路径、静态夹具及缺失证据；严禁降低截图/像素/断言标准或以改参考图过关。务实只修会真实显示的已见偏差，不扩展新功能、不嵌套代理、不联系运行代理。
