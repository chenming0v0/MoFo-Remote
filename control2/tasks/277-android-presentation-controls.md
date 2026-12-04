# 277：Android正式远控本地呈现控制

依据 `control2/reports/270-prototype-remaining-capabilities.md` T2/C04/C05。仅在276已审阅并合入本地且UiActions/UiStore共享改动明确完成后启动；与276共享动作文件的提交严格串行。当前实际baseline开始前由执行者读取root STATE、270报告和CLOUD-ONLY更新。原型只读。

## 目标

为Android正式远控接通同会话内的本机音量/静音、全屏、应用内小窗与恢复、系统PIP。保持相同已认证媒体会话、Surface/解码器生命周期和输入释放；UI反映平台真实状态。全屏/音量先完成并验，再引入小窗/PIP；无平台支持或系统拒绝时明确显示状态，不谎报成功。

## 独占范围

先检查实际git status与272所改测试，避免纳入他人文件。业务/平台所有者可能涉及Android `MainActivity`/Manifest、`AndroidRemotePlatform`/`AndroidMediaContent`、`AndroidMediaPort`/`MediaCoordinator`、音频输出owner、`UiRemotePlatform`/`UiFormalRemoteMount`、`PhoneShell`/`RemoteSessionScreen`及定向Android instrumentation/commonTest。提交前列清文件；若与276剩余路径、272 Android测试路径或媒体所有者共享路径重合，先交主代理明确串行接缝，不直接混改。冻结sink ABI和上游vendor不能变化。

## 实施和验收

先写实施方案、复核当前实现、LF/diff。全屏只改变本地窗口/系统栏，不重建远端route；音量作用于观看端本地AudioOutput并报告实际静音/音量状态，不冒充被控端系统音量；系统PIP需处理Android capability/拒绝/离开PIP/返回活动以及后台销毁；应用内小窗另行区分，不可用假状态模拟系统PIP。观看中进入/恢复保持同一Surface/MediaState或有证据的安全重挂，退出和activity recreation释放本地输入按键/触点且媒体取消正常回收。

在真实Android平台定向测试中验证开始/停止、拒绝、旋转、PIP进出、音量静音切换、surface身份/解码帧连续、触控释放和回前台。不在设备可用性上造假。Linux静态Python/AST合同只作本地辅助；Gradle/Android测试、应用和设备仅真实GitHub云端，不本机编译/模拟/adb。保留已有PhoneApp第八轮媒体门禁并基于它追加小型功能证据。

完成后commit --only精确Oreach代码/测试路径，父仓报告写 `control2/reports/277-android-presentation-controls.md` 并交主代理提交。不得推送，等待新SHA云端运行。列明实际验证与未完成项；不宣称Android UI 100%直到对应真实云端测试通过。
