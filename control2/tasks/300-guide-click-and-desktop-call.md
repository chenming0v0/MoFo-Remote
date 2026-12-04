# 300：修复云端证实的共享UI编译与引导点击阻断

主代理实施，已获用户持续授权。基线Oreach5661d09。Shared UI run46710904311/382b433在DesktopAssistPage.kt:187报DTxt无value命名参数、缺text；确认DesktopComponents定义后用现有text命名修正一处调用，不动视觉。Android run46690853822正式PhoneApp XML显示“跳过”和祖先clickable=false，293确认GuideOverlay.SinkText只pointerInput没有可访问点击语义；改用Compose标准clickable/Role.Button调用同onSkip，保留布局与文字。所有编辑先核LF/diff。

独占两文件 app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopAssistPage.kt 与 ui/guide/GuideOverlay.kt。若标准SinkBox同样只有pointerInput，仅记录并按实际调用补必要语义，不扩大改动范围。保留原UI自动化真实可点击门槛，不用坐标tap绕过。无需另造镜像单测；编译验证来自新SHA Shared UI，行为由既有正式Android host-pair验证。静态复核参数定义/调用与绑定同回调，禁止本机Gradle/Kotlin/UI。限定路径commit。
