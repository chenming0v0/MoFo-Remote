# 302：接通 Android 当前媒体会话音量

辰林已授权继续实现、使用 temp 隔离工作树和子代理。执行先读本文件与 control2/CLOUD-ONLY.md、288 原型审计、当前源码；不要再询问“动手”。主仓 C:/Users/HEI/Desktop/MoFo-Remote(2)，只读高保真原型 C:/Users/HEI/Desktop/MoFo-Remote(3)，主要参考 js/phone-session.js 音量行为。方案、源码逻辑、HEAD、文件归属、CRLF/diff 先写到 control2/reports/302-android-session-volume.md，再修改代码。

从当前 Chenova-Oreach dev 建立 C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-302-session-volume，分支 codex/oreach-session-volume。只在该工作树编辑。本任务独占 engine/client/android/java 中 AudioOutput 及连接它的必要非 vendor Java 类、androidApp/src/main/.../android/media/AndroidMediaPort.kt 和必要的本地播放所有者接线，及针对性 androidTest 新文件。commonMain、MediaState.kt、workflow、生产视频解码器、ABI、vendor、源码锁、其他worktree只读。若必须扩大写集才能真实实现，报告准确依赖，不能偷偷改冻结ABI。

现状：AndroidMediaPort.setVolume 总是 unsupported；common MediaPlatformPort 和 RemoteSessionActions 已有 setVolume/volumePercent 合同，UI入口已挂。AudioOutput.java 持有真实 AudioTrack，应使用户调整的是当前授权 session 对应 AudioTrack 的局部增益，而不是系统全局音量。追踪 Java/JNI sink 所有者，复用现有 handle/registry 或安全的所有者机制。绝对不能靠 UI 自己改数字、全局 AudioManager、重新建 Surface/AudioTrack 来冒充成功。只在客户端当前音频已 setup/active 时发布能力，host/无音频/停止/代次错配必须不暴露可调用能力。

要求：0..100 百分比映射到 AudioTrack.setVolume，检查实际返回结果后回填；会话 target 必须匹配 mediaId/generation/authorization，迟到回调不能改变新会话；cleanup 后引用清除且新会话默认状态准确。确保控制/观看都能调本地播放音量，不受远端输入授权误限制。失败不得谎报成功，保留解码、音频队列、原有输入与停止行为。

为实际生命周期与错误场景写有意义的云端 instrumentation（至少音量边界、成功回填、当前/过期owner、stop/reconnect隔离、host/不可用状态），并提供主代理接入现有CI类名单的准确类名和位置。本机只允许源码/文档/Git/Python内存夹具与静态解析，不执行 Gradle/Java/Android/ADB/媒体/编译。不要做镜像实现的假验证；用临时脚本验证可静态或纯数据重现的逻辑，实际平台断言留云端。只处理现实问题、不要过度防御。

不能派生或联系其他子代理，不推送、不dispatch、不改主checkout。不 git clean/reset --hard/rm -rf。提交使用精确路径 git commit --only，英文前缀中文标题与专业正文。最后报告改动路径、SHA、验证实绩、剩余云端步骤，并停止让主代理审阅整合。

主代理整合补充：实现51e1351已复审所有者/锁顺序/真实客户端lease读取与三类独立测试，将前三类追加到tests/media/android-client/cloud_instrumentation.sh并保留原五类；同一脚本不运行需要双端的SessionVolumeUserPathTest。双端场景接入已独立写任务312并派隔离代理。报告从原实现工作树复制至父仓统一保存，原文件与报告提交保留。
