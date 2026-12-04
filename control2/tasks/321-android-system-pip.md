# 321：接通 Android 当前远控会话的系统画中画

辰林要求继续补齐高保真原型，已授权实现/temp工作树/子代理。先读任务、CLOUD-ONLY、288审计、当前MainActivity/AndroidMediaContent/ClientSurface/RemoteSessionScreen生命周期，并只读原型 C:/Users/HEI/Desktop/MoFo-Remote(3)/js/phone-session.js 的小窗行为。先写方案/HEAD/owner/LF/diff到父仓control2/reports/321-android-system-pip.md，再改代码。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)。从Chenova-Oreach当前dev建立 .temp/agent-worktrees/oreach-321-android-pip，分支codex/oreach-android-system-pip。

当前真实缺口：RemoteSessionActions.enterPip存在但正式挂载没接回调，UiRemotePresentation无PIP状态。MainActivity没有supportsPictureInPicture/configChanges，onPause只detachWindow；生命周期/同Surface所有权必须先追清。任务只实现用户显式进入系统PiP与恢复/关闭，不附加自动入PiP、悬浮窗权限或应用内拖动小窗，也不实现与此无关的播放配置。

独占androidApp MainActivity.kt、AndroidManifest.xml、必要新的android/media/PiP owner模块及AndroidMediaPort.kt/AndroidRemotePlatform.kt/AndroidMediaContent.kt中必要接线；common ui/integration/UiRemotePlatform.kt、UiFormalRemoteMount.kt及ui/session/RemoteSessionContract.kt、RemoteSessionScreen.kt中仅PIP投影/挂载/隐藏chrome所需改动；对应新commonTest/androidTest。MediaCoordinator.kt、音量Java/JNI、媒体decoder/ABI/vendor/锁、workflow和所有根仓preview只读。父仓310在做preview，主代理已完成音量302/312整合，仍不得扩大到其他功能。

要求：仅当前客户端已授权且真正canPresent时发布enterPip能力，系统API26+且FEATURE_PICTURE_IN_PICTURE、Activity当前可操作；无能力保持准确不可用。调用必须重新核对同authorization/mediaId/generation以及实际Activity，旧闭包或host不可进入。状态由Android onPictureInPictureModeChanged实际回调回填，enterPictureInPictureMode返回false不得伪成功。比例来自真实远端尺寸并按系统允许范围处理，保留同一SurfaceView/Surface/native owner；PiP进出/恢复不能重建解码器、断开会话或重新授权。Composable只隐藏chrome/输入层，保持相同媒体挂载身份。

进入/失焦立即释放按键和鼠标捕获，PiP内不继续发送远端输入；观看和控制都可显示，恢复后只恢复原先仍被授权的输入状态。关闭PiP、Activity销毁或会话停止必须准确回收当前owner；避免onPause/onStop误把正常入PiP当销毁，也不能让关闭旧小窗的迟到回调停止新会话。需检查Activity配置变化策略与Compose资源，无端停播或泄漏都不能算实现完成。Android原生fullscreen/volume/pointer现有行为必须保留。

添加有意义的状态/所有者回归和真实云端instrumentation（系统PiP进入回调、同Surface标识、恢复、关闭释放、旧目标与不支持环境），主代理负责最终接现有CI名单；准确给出类和所需API level。确有真实媒体双端依赖则写明确接线方案，不伪造授权/帧。临时Python只验证文件/内存可复现逻辑，真实Kotlin/Android/ADB/媒体运行全云端，本机禁止编译或平台调用。

不派生或联系其他代理，不推送/dispatch，不git clean/reset --hard/rm-rf，不改主checkout。按任务直接实现并精确路径commit --only，专业英文前缀中文正文。交完整报告、路径、SHA、已验证与待云端内容。若冻结边界确实阻断同Surface实现，保留准确不可用状态并给具体调用证据，不能以新Surface假成功。
