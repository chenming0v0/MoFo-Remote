# 440：两平台FFI真实云端类型与Windows私有回归

最终固定SHA b9393e137253ca106928c7733be8442873ebe544；分支codex/current-stream-assembly。GitHub-hosted运行 https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46776721261 / attempt1，三个job全部success。

- Windows2022、Rust1.100.1：全workspace格式、--locked oreach-ffi --all-targets类型检查通过。host --lib为24passed/0failed/1ignored，原host_lifecycle2passed，client --lib4passed；其中本轮新增host8+factory4全部实际ok，0skip。唯一ignored为独立真实WASAPI端点用例，仍由media-control2真实音频job执行，不计本轮通过。
- Android arm64/x86_64、NDK28.2.13676358、Rust1.100.1：全workspace格式与--locked FFI全部targets cargo check通过。显式使用仓库原有OREACH_ENGINE_BINDINGS_ONLY=1元数据模式，不进行最终原生链接；完整双ABI动态库、APK、R8/JNI与设备播放留给media-control2。
- Windows原native_loading在本入口只实际编译，真实DLL加载仍由media-control2同源原生产DLL和run_restart_cloud执行；不拿缺DLL环境当运行成功。

初轮8bb3d55/run46775529044的Windows类型检查、新8+4私有方法已通过；整体因格式和独立入口缺真实DLL失败。Android在host build.rs缺原生库环境处停止。修复验证入口的执行前提并完整记录范围，未改build.rs或伪造库。三平台云端生成的rustfmt.diff完全一致，SHA256=641fd4a0a7972be148f7b2cfa518f95d0857fbcc1c39e48cdfbd80be8d7d4f96；父按源blob绑定回填36个文件，单独保留435后到的配对重启修复，再以新SHA复验通过。

最终artifact：

| 目标 | artifact | bytes | SHA256 |
|---|---:|---:|---|
| Windows | 15555208082 | 41427 | 158a3c2c727389b097d58cc1c47c4427970130e0a488d6ba620c7df39a120ae8 |
| Android x86_64 | 15555182886 | 36738 | 77584133d4e0678420ef1de360d65a445e1a99acaaaed2ec9c384b7263e37331 |
| Android arm64 | 15554669447 | 36743 | 01e0c09e983f31fae59b39bdb766d5d7e1a2e110d96eb119e09c74b569ae28ba |

父已独立核API run/head/attempt、大小/digest/ZIP CRC、每份673源码摘要与该Git对象一致。完整命令/exit-code/方法清单与原始ZIP路径见440-platform-assembly-cloud.json；scratch/440-run46776721261保存原API与解包日志。frame媒体呈现=false；本轮没有Kotlin/C++媒体或120FPS实测。

提交：8bb3d5555ecb9aa19a33ea6516b8ca90ef2977a2（新云端入口）、93a9f0756f659b0f43cfa9b3ce07de1cca1a4959（明确真实DLL运行前提）、c0b0398874ec2bbe25a02257bf56cbb130582151（云端格式）、b9393e137253ca106928c7733be8442873ebe544（原有Android元数据类型模式）。父本机全程只Git/Python文件/静态/hash/归档/GitHub编排。
