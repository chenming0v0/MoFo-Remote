# 55：Android Moonlight 媒体控制端

读取 control2/CLOUD-ONLY.md、tasks/37-media-05-android-client.md、reports/45-media-contract-phase-a.md、Chenova-Oreach/contracts/media-v1.md、engine/native/include/oreach_media_v1.h。执行37-05的实际代码实施；接口以45冻结版本为准，不沿用旧命名猜测。

工作根 C:/Users/HEI/Desktop/MoFo-Remote(2)，只能改 Chenova-Oreach/engine/client/android/**、androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/client/**、tests/media/android-client/**。可在这些范围内合理模块化新增文件；不要改应用入口/Manifest/顶层Cargo、Gradle、CMake和workflow；集成建议放报告。不得联系其他代理/再派代理/Git写/其他组或main/dev。

用户禁止在本机安装、启动、调试Sunshine/Moonlight和应用，本机也不编译。所有shell fastctx on hei1491；读取编辑静态检查，真实编译/AVD/视频音频与输入测试交主代理GitHub。不要模拟首帧成功或空实现。

先方案、读实际源码和检查CRLF。实现合同android_sinks_*、MediaCodec/Surface真实解码呈现和AudioTrack/Opus音频、JNI注册边界、触控键盘输入映射、旋转/重建/退出清理。优先H264 SDR，沿上游moonlight-android参考并标GPL来源。当前51实现公共common-c协议，53扩标准QUIC媒体接口，54做Windows呈现；本任务只做Android平台sink/视图，不重复配对/协议，不改公共ABI。

提供真实云端可用构建/验证入口，报告实际所需依赖与集成路径。完成写 control2/reports/55-android-media-client.md 列文件、ABI/生命周期、验证命令、真实未验证项。务实原则：只处理影响实际使用的故障，不泛化框架。
