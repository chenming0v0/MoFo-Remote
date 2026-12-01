# 287：Oreach 桌面界面高保真布局与可用状态表达

## 依据和证据

依据D025与280审图报告。原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)`只读；280审图证据是旧云端成功图像：根SHA `0acf092b8616b517e8f6cdcba02e3738e7107cae`、Oreach SHA `f3c2d59134f40d0b750d869f95ec4c6d9b497612`、artifact `15501418043`。52/64组完成逐组三联图目视核对，缺图12组。任务仅修正式桌面UI中证据充分、纯布局/状态表达缺陷；成功设备/登录状态错配归267预览scenario/状态投影审查，不可造假数据。

已见证据：1440px桌面主内容列约732px，原型约820px；空态/卡片宽度跟随同一DPageColumn。协助页长设备ID在紧凑窗口溢出；协助文案保留“验证码”旧字样。设置页中原型将开机自启/防休眠显示为开，而正式页面真实能力当前未接入；同时正式界面多出“跟随系统”。不可为追像素而谎称平台动作已开启，应明确显示未接入/禁用，并对齐其它已实现设置选项。

## 独立工作树与唯一路径

在Oreach当前远端dev `93d54089ed48891df6c08448c60d780b04923979`上创建隔离worktree：
`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-287-desktop-visual`
分支：`codex/oreach-desktop-visual-parity`。

只可编辑以下Oreach源码路径；开始前核当前源码/行尾/diff并在父仓报告写方案：
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopComponents.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopSettingsPage.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopAssistPage.kt`
- 父仓报告 `control2/reports/287-oreach-desktop-visual-parity.md`

保持276已合入的最近记录清空/忘记入口、设备重命名和注册功能，尤其`DesktopAssistPage.kt`内现有最近列表按钮不可覆盖。禁止修改DesktopModel/UiProjection/preview adapter/workflow、Android UI/媒体、ABI、依赖锁或其他worktree。

## 实施合同

先读CLOUD-ONLY、STATE、D025、276/280报告和三个目标文件。主列宽度核对modifier次序，确保宽度上限以可用视口为准；紧凑窗口保持响应式，不因1400px截图硬编码固定宽度。设备ID完整折行/复制，不能溢出卡片。协助说明去掉错误的验证码描述，遵守用户已批准的真实明确请求/批准路径。未接入的开机启动/防休眠不显示为打开，改为准确的禁用状态或未接入说明；只按证据调整多余的跟随系统选项，不替换用户已选主题。

为列宽、窄窗口与长ID、disabled真实设置写临时Python源码/几何夹具，审查各主题/窗口原功能。禁止本机Gradle/Kotlin/Java/UI/浏览器运行；新SHA正式Chromium与像素复核由主代理运行。只提交明确路径，不推送/dispatch，不降低148交互/111业务图/64对照门槛，不改参考图。报告说明静态证据及同SHA云端复核待办；务实修复已目视、真实可见差异，不加新功能、不嵌套代理、不联系运行代理。
