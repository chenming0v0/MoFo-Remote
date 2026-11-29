# 37-media-07：固定构建、完整源码分发与四方向真实验收

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，实现根 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。完整读取报告36（尤其§3/§7/§10）、00接口与各角色任务书、现有`.github/workflows/*control2.yml`。本机只允许读取/脚本静态检查；全部Cargo/CMake/Gradle/Go/WDK编译和运行测试在GitHub Actions。禁止其他组、联络/再派代理、Git写；本任务提交工作流/脚本由主代理统一Git及dispatch。

## 唯一可写范围

- Oreach根`settings.gradle.kts/build.gradle.kts/gradle.properties/gradle/libs.versions.toml`，`app/build.gradle.kts`、`androidApp/build.gradle.kts`、`desktopApp/build.gradle.kts`及相关依赖锁。
- `engine/Cargo.toml/Cargo.lock`，现有`engine/{core,ffi}/Cargo.toml`（添加媒体依赖/feature）；各新角色crate自身Cargo.toml归角色owner。根`CMakeLists.txt`和`cmake/media/`负责构建装配，`engine/native/CMakeLists.txt`由00提供注册表。
- `third_party/media/upstreams.lock.json`、`third_party/media/source-manifest.json`；`third_party/media/patches`子目录不属本任务，仅消费01/06 patch series。
- `.github/workflows/{media-control2.yml,windows-control2.yml,android-control2.yml,engine-control2.yml}`。
- `scripts/media/`、`licenses/media/`、`NOTICE.media.md`、`tests/media/{requirements.json,e2e/}`；既有`desktopApp/distribution/NOTICE.txt`仅合并媒体许可。

不改业务/ffi/平台源，不改其他任务的局部tests目录。根大仓发布脚本由主代理完成，本任务交付manifest供其消费。

## 构建输入与产物

1. 把报告36§3全部实际使用上游SHA/hash写锁文件；fetch_sources.py验证下载hash、tar路径安全、完整gitlink树与必需文件。固定Sunshine738edb…、common-c b618ef…及ENet/nanors；Android原874ac…仅参考，不同时混用。不从本机.temp隐式构建，也不clone浮动分支。
2. 解析Sunshine package-lock.cmake/build-deps gitlinks到完整commit，首个云端依赖准备产生expanded lock，由主代理审核提交；后续`--locked/--verify`，不用每次解析latest。锁每个下载物的hash、版本、补丁和构建选项。记录正式Oreach/Ornova完整SHA，移除发行构建浮动dev2依赖。
3. 沿现有Rust1.100.1/UniFFI0.33.0/JDK21/NDK28.2.13676358和仓库真正Gradle版本。Windows Sunshine+native媒体采用UCRT64，Rust保持MSVC，窄C ABI共享；native分配/释放不得跨CRT。Android arm64发行、x86_64测试、所有.so 16KB对齐及DT_NEEDED齐全。
4. Sunshine使用上游ci-windows.yml的构建依赖；明确关闭libvirtualhid driver/broker/tools，保留MIT库键鼠回退，审计编译源名单不含SAL组件。其库DLL必要运行依赖随包，不能只copy sunshine.exe。
5. Windows client FFmpeg/SDL2/OpenSSL/Opus/curl/Expat固定版本按报告；Android common-c OpenSSL/Opus同NDK构建。禁止不同libc++冲突以pickFirst掩盖，所有native DSO hidden/default version script，仅公开所需C ABI/JNI，防止host/client的ENet/OpenSSL符号相互覆盖。
6. 原生输出含 `oreach_engine.dll`、client媒体DLL、随包Sunshine及资源；Android `liboreach_engine.so`及必要client/host/tunnel DSO。从实际目标库生成UniFFI，Android/Windows metadata一致，禁止旧绑定混新库。
7. release产物包括安装EXE/便携ZIP/arm64 APK、依赖和许可清单、SPDX SBOM、完整对应源码、hash、CI证据；只打包已明确许可可分发组件。GPL源保留GPL，Oreach独立源AGPL，MS-PL驱动单独包；关于页源码链接由00装配。

## 必须实现的脚本接口

- `fetch_sources.py --lock FILE --output DIR --verify`：按锁下载/验hash/解包/补子模块/应用patch（context不匹配失败）；生成实际来源账本。
- `build.py --target {windows-x64,android-arm64,android-x86_64} --profile {release,debug}`：完整原生→Rust→UniFFI→KMP打包，错误即非零。
- `run_e2e.py --case {windows-loopback,android-pair,android-to-windows,windows-to-android} --route {quic,tailnet,lan} --codec h264 --output DIR`；android-pair支持host/client serial，其他case要求明确endpoint与artifact manifest，禁止默认远程修改不相关设备。
- `verify_evidence.py --requirements tests/media/requirements.json --root DIR`：核对真实测试结果/schema/必需截图hash/版本，缺场景或未执行不通过。
- `package_sources.py --lock FILE --output DIR`：输出对应源码、patch、工具版本和构建配置；校验SBOM中每个发布组件有源码/许可证实体。下载URL列表本身不算源码归档。

所有新CLI的实际参数与任务书示例保持一致。测试程序编译前置明确，不能让run_e2e因为缺binary跳过并成功。

## Job矩阵与执行方法

A. ubuntu-24.04 source-license；Windows2022 native构建及软件decoder/renderer测试；Ubuntu Android交叉编译；这些均可常规hosted runner执行。

B. `runs-on: [self-hosted, Windows, X64, oreach-media]`运行真实Windows host桌面。主代理配置交互登录会话、物理显示或签名IDD与可用采集设备；runner作为该用户进程运行，不能处在Session0服务中期待捕获桌面。缺该资源时job为blocked/失败并列明，不能跳过后让完整媒体门槛通过。software H.264避免NVENC依赖，但不替代capture设备。

C. ubuntu-24.04 KVM双emulator。明确创建两个AVD及5554/5556 console端口，API34做Projection生命周期、API37 16KB做目标权限，API24做最低SDK功能约束；实际SDK包名按已安装镜像锁定。分别安装同一应用test variant和instrumentation，正式生产路径处理授权，UIAutomator点击系统对话框。测试设备可通过adb配置Accessibility，发行逻辑绝不自动开启。

D. 双AVD网络用10.0.2.2到runner可达的UDP转发器连两端QUIC；测试转发器只转发不透明QUIC UDP、按两个固定端点映射，不解码业务/媒体。两端真正认证/业务授权由35/00完成。adb TCP forward不承载媒体UDP。真实公网打洞另由35跨网络验收，loopback/AVD不宣称验证NAT成功。

E. Windows交互runner接真实arm64 Android设备或可达设备runner，跑两个跨平台方向。若分两个机器，通过CI协调文件/认证测试session rendezvous，不猜可入站hosted runner公网地址。普通工作流不暴露测试凭据；Tailnet key只在受保护workflow，UI/日志脱敏。

F. 08/09各自完成后加Tailnet真实媒体和虚拟屏拓扑验收，不能将对应compile-only结果当最终成功。所有job编译/测试在GitHub Actions，允许自托管runner也只通过Actions编排。

## 真实测试内容

03提供host原生测试窗口；06提供Android测试Activity，都通过OS正常绘制随机nonce、帧号、按钮和文本框。client必须抓取真正呈现目标截图/PixelCopy并识别nonce/帧号；有损视频用色块/区域识别，不用编码前后字节hash强相等。输入从01的LiSend链发出，host测试窗口只能靠OS事件更新计数/文本，然后新画面再次返回client。不能由测试控制通道直接写入预期输入结果。

每个方向720p30连续30秒，首帧10秒内（不含授权人工时间）、至少60个不同已呈现帧，输入文本/点击与随机challenge匹配。实际音频用允许捕获的测试音源，检验采样/播放结果；静音capability不能记作音频通过。至少一次错PIN/证书变化/取消/Surface销毁/Projection停止/第二次连接；结束无残留进程端口录屏或卡键。

证据schema见报告36§7，保存截图、日志、captures和manifest。每个run写自己的隔离临时目录，旧结果不能复用。verify_evidence明确区分tested/passed/blocked/failed，完成门槛要求四方向passed，以及35的真实路径、08和09各自通过；可发布中间测试产物但不能把PLAN勾完。

## 回归范围与交付

保留既有诊断FFI/登录/服务器配置烟测，专测新增媒体对原App生命周期的影响。无需全仓无关穷举。输出工作流、脚本、requirements、依赖锁/许可、具体CI调用方式和资源需求。主代理运行后汇总四方向真实证据及失败原因，不预写成功报告。
