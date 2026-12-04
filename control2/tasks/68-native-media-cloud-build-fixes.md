# 68：原生媒体云端构建失败修复和Android host构建接入

根 C:/Users/HEI/Desktop/MoFo-Remote(2)，Chenova-Oreach dev2。读CLOUD-ONLY、reports/60-cloud-native-build-integration.md、56-android-sunshine-host.md、55相关报告、engine/host/android/integration.md和现有scripts/media。先report68写方案/CRLF检查。

独占：scripts/media/**、.github/workflows/media-control2.yml、media-source-control2.yml、third_party/media/upstreams.lock.json及其schema、licenses/media/**、engine/host/android/CMakeLists.txt、native/**、stage_upstream.py/source清单/hashes、third_party/media/patches/sunshine-android/**、tests/media/build/**、tests/media/android-host/**。不改Android Kotlin/Java/Gradle/Manifest（67）、FFI/desktop（66）、core（65）、media-transport、顶层Cargo/lock。

真实新失败：.local/control2-ci/failure-46251475621.log 和failure-46251475528.log，pacman-key --verify msys2 binutils签名失败。先查根因，保留真实签名校验，不能跳过验证/使用无核验二进制。静态修复并报告需云端重跑。主代理统一提交推送，你可gh只读查询但不Git写。

完成56 host双ABI云端NDK构建（固定来源/static PIC依赖/最小动态导出/16KB对齐），接现有media workflow与完整源码/许可/hash包；必须真实C++编译链接，缺符号通过CI修复，不能仅静态脚本宣称过。需要新依赖固定官方来源及SHA并加入许可。原生云端跑ABI和客户端用例；先把可在GitHub hosted完成的build链打通。

真正交互Windows门禁仍需云端桌面/音频。核查GitHub hosted能提供的实际会话条件或既有已授权云端资源，不使用用户本机充当runner。无资源保持失败并具体报告，不把静音/假帧计成功，不默认安装驱动在用户机。不要扩为依赖用户操作的提问。

本机严格禁止编译/运行Sunshine/Moonlight/App/媒体/NDK/cargo；只源码/静态解析/格式/hash、gh编排和产物读取。不要另派或联系代理。修改后输出control2/reports/68-native-media-cloud-build-fixes.md精确文件、依赖与云端命令、剩余真实性门禁。不要修改当前代理独占目录。
