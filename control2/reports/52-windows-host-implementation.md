# 52：Windows Sunshine host 实现交付

日期：2026-11-29。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；实现根：`Chenova-Oreach`。

## 交付状态

已按45冻结合同实现 Windows `HostBackend` 和随包 Sunshine 子进程管理，并提供本地授权/停止 UI、局部 Cargo/CMake 目标、固定上游补丁、云端生命周期 harness、真实 Windows OS 证据窗口以及消费51公共 client 的联合测试脚本。

本轮执行静态验证与纯Python验证器测试，未执行本机编译、Git写、云端dispatch、代理派发或联络。真实 Windows 采集/配对/输入/呈现日志和截图尚未产生，需要主代理注册 workspace、构建受控 Sunshine/公共client，并在交互 Windows runner执行下列入口。当前状态为“实现及局部验收入口已交付，云端编译和OS验收待执行”，不能据此标记 Windows 远控闭环已通过。

## 独占文件

相对 `Chenova-Oreach`：

- `engine/host/windows/Cargo.toml`、`CMakeLists.txt`、`README.md`。
- `src/lib.rs`、`worker.rs`、`process.rs`、`native.rs`、`config.rs`、`pairing.rs`、`observation.rs`、`display.rs`、`audio.rs`、`ports.rs`、`error.rs`。
- `upstream/0001-oreach-controlled-host.patch`、`patch-hashes.json`、`apply_patch.py`、`stage.py`、`NOTICE.md`。
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/host/{WindowsHostUi,HostPermissionState}.kt`。
- `tests/media/windows-host/{README.md,CMakeLists.txt,os_window.cpp,lifecycle.rs,host_harness.rs,run_lifecycle.py,run_protocol_os.py,verify_os_evidence.py,check_static.py}`。

本报告位于工作根 `control2/reports/52-windows-host-implementation.md`。没有创建/修改 `virtual_display.rs`；公共合同、根构建、CI、公共client、core控制面及其他任务范围保持由相应owner管理。临时验证副本与脚本只放本会话 fastctx scratch。

## 实现行为与源码依据

### 进程与资源

- `HostPaths::new` 只接收本机绝对安装根/应用数据根；启动固定 `resources/media/sunshine/sunshine.exe <absolute-config> -0`，CWD设为exe目录。配置支持中文和空格路径，拒绝上游配置/命令行分隔符。
- CreateProcessW 使用 `PROC_THREAD_ATTRIBUTE_JOB_LIST` 在创建时直接入 Job，并设 `JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE`；避免 spawn 后再绑定的崩溃窗口。仅 stdin/stdout/stderr 指定句柄继承，Job句柄不继承。stdout/stderr独立线程持续排空。
- 私有目录为 `APP_DATA/media/host-windows`，DACL仅当前用户和SYSTEM并向文件继承；排他 `owner.lock` 防同应用两个实例共写state。证书、私钥、已配对state和管理凭据保留；临时config/apps/log在完整停止后删除。
- stop关闭路由并join，再通过隐藏窗口WM_CLOSE进入上游SIGINT清理；先关闭stdin解除getline，正常退出有超时，随后TerminateJobObject，确认Job进程数为0并join输出线程。回收失败保留busy/session供重试；interrupt可与prepare/PIN等待并发。

依据固定上游 `src/config.cpp:1543/2034`、`src/main.cpp:105/389`、`src/platform/windows/misc.cpp:168`。原appdata固定exe旁config，因此随包标准入口需要本任务的私有路径补丁，单传配置路径不足。

### Ready、显示和音频

- 通过 EnumDisplayDevicesW/EnumDisplaySettingsExW 枚举实际活动输出、坐标/尺寸/旋转/DPI和adapter。所选GDI输出名直通补丁后的Sunshine DXGI映射；无输出返回capture_unavailable，不造默认桌面。
- 强制software H.264、8bit SDR、1280×720最大尺寸、能力30fps；软件探测失败回退到硬件时拒绝Ready。HEVC/AV1关闭；硬件能力不宣告。
- Ready需要固定补丁标记、实际 `Found H.264 encoder … [software]`、本PID的HTTP/HTTPS/RTSP/WebUI四路监听和真实serverinfo字段/证书DER SHA256。上游即使编码器探测失败仍开HTTP，因此不以进程存在或HTTP单项判Ready。
- UDP三路由上游在launch时绑定，收到真实CLIENT CONNECTED且三路UDP均属于本PID才发HostActive。不会发FramePresented。
- 活动桌面、lease和进程健康持续检查；每500ms重新检查选定显示，拔屏/锁屏/安全桌面/运行期采集失败时关闭路由并停host。
- audio=Muted明确关闭系统音频；Stereo先初始化真实WASAPI loopback，失败返回audio_unavailable。系统音频由上游捕获，不由probe伪造采样统计。

依据 `src/main.cpp:438–495`、`src/video.cpp:3416/3850/3876`、`src/stream.cpp:2038/2348`、`src/platform/windows/display_base.cpp:501–527`。

### 配对与取消

- `arm_pairing` 校验当前lease/context/route和唯一attempt，只记录关联并立即返回；监听在进程启动时已经安装，不等getservercert。
- 补丁在原提示前向私有stdout输出客户端uniqueid JSON，Rust核对与已授权PairPrepare一致。PIN只由原始无换行 `Please insert pin: ` 字节提示触发；支持任意读块边界，不使用readLine。stdin一次写4位PIN加换行，原请求SecretPin及写缓冲由zeroize清理。
- submit成功只发PairingSubmitted。`pairing_completed` 只消费经过当前SessionLease关联的client completed，发布PairingVerified；原密码挑战/签名验证留给上游公共client。
- cancel/超时/中断立即失效当前attempt，取消并join旧route，回收旧进程后重启；证书/state复用，旧stdin/prompt不跨进程。恢复期间prepared为None；管理器读取新prepared后重新open/bind route，再接新attempt。
- 本次补丁不改加密/媒体算法，保留原GameStream PIN语义。管理凭据由上游随机密码/原保存函数生成，不经命令行；日志不输出PIN、rikey、私钥或完整请求。

依据 `src/nvhttp.cpp:1000–1076`，45报告冻结时序及HostBackend六方法。新增WindowsHost具体接口 `bind_route`、`pairing_completed`、`prepared`、`diagnostics` 是本机装配接缝，不修改公共trait。

### 输入和UI

输入由Sunshine `input::passthrough` 和libvirtualhid库Win32回退执行；本模块不另做注入协议。CMake要求driver/broker/tools关闭，包不包含其受限驱动或broker。UI提供明确本次授权、键鼠勾选、可见停止入口和普通桌面/管理员窗口权限说明。UI仅依赖现有Compose Foundation，不改全局Gradle。

依据固定 libvirtualhid `LICENSES/license-map.md` 和 `src/platform/windows/windows_backend.cpp:3128/3150`；Sunshine停止输入释放依据 `src/stream.cpp:2317`、`src/input.cpp:2399`。

## 上游补丁和打包交接

固定 Sunshine revision：`738edb646494753fed1a4e4155389ae8e6e11fba`。补丁修改8个上游文件：私有appdata、停止消息、接缝标记、管理凭据、GDI输出映射、客户端关联、UTF-8/asInvoker manifest和对应RC参数。只在局部patch文件保存，未写 `.temp/Sunshine`。修改源继续保留Sunshine GPL-3.0许可与版权；新独立Rust/工具为AGPL-3.0-only。

局部CMake在UCRT64用ExternalProject构建sunshine和web-ui，并按hash精确应用补丁。构建owner需要提供已锁定依赖/子模块；MSVC Rust与UCRT64 Sunshine仅子进程交互，不链接两套运行库。暂存包括exe、assets、构建标记、上游LICENSE和构建根DLL；发布前补齐PE依赖，特别是上游动态LoadLibrary使用的zlib1.dll，完成全局许可与源码资产。禁止直接套上游安装器注册服务。

根Cargo需添加 `host/windows` member；依赖为media-api、futures-channel/executor 0.3.34、serde_json 1.0.154、sha2 0.10.9、base64 0.22.1、zeroize 1.8.2、windows-sys 0.61.2、windows 0.62.2。具体Win32 features在局部Cargo.toml。根注册、CI、发行清单和最终Engine/UI装配由主代理整合。

## 本轮实际验证

所有命令经fastctx，未调用本机编译器：

1. `tests/media/windows-host/check_static.py`：Cargo path/test/example存在、冻结HostBackend方法齐全、Python AST/JSON/TOML及UTF-8/LF/BOM/尾空白检查通过。
2. Tree-sitter：13个Rust文件及OS窗口C++语法通过。C++先展开CALLBACK/WINAPI两个声明宏再解析；不是C++或Rust编译通过。两个Kotlin文件做结构与依赖人工核对及文本检查。
3. `apply_patch.py --source .temp/Sunshine --check`：8文件固定内容hash及patch dry-run通过。
4. 在scratch复制受影响上游文件，实际应用patch，8文件after hash全部匹配；重复调用检查通过。
5. OS证据校验器1个正例、11个缺失/错误反例通过；这是合成输入验证校验器，未记作OS事件证据。
6. 只读 `git diff --check -- <三个独占目录>` 通过；新文件另逐文件检查LF，避免未跟踪文件不进入diff检查的盲区。
7. 静态核对了本机缓存windows-sys/windows的实际函数签名、feature门控、POINTL→POINT转换、Job/ACL/COM类型；审查修复prepare入队与stop排序、初始化失败清理、取消时路由/进程回收、旧attempt/PIN重复提交和运行期采集失败处理。

云端Rust测试已写入：无换行提示各分块边界、stderr不触发PIN/秘密日志丢弃、旧attempt/不同PIN/重复PIN/attempt不复用、授权撤销与绝对路径。按禁止本机编译要求，这些Rust测试本轮未执行。

临时验证入口：`C:/Users/HEI/.fastctx/world/conversations/codex-183df73a/scratch/{check_host_syntax.py,validate_host_delivery.py,delivery-validation.json}`。

## 云端执行与证据边界

完整操作见 `Chenova-Oreach/tests/media/windows-host/README.md`，主要入口：

```bash
cargo test --manifest-path engine/Cargo.toml -p oreach-host-windows --target x86_64-pc-windows-msvc
cargo build --manifest-path engine/Cargo.toml -p oreach-host-windows --example windows-host-harness --target x86_64-pc-windows-msvc
cmake -S tests/media/windows-host -B build/host-os-window
cmake --build build/host-os-window --config Release
python tests/media/windows-host/run_lifecycle.py --harness C:/build/windows-host-harness.exe --install C:/build/package --output C:/evidence/host-lifecycle
python tests/media/windows-host/run_protocol_os.py --harness C:/build/windows-host-harness.exe --install C:/build/package --library C:/build/oreach_media_client.dll --window C:/build/oreach-host-os-window.exe --output C:/evidence/host-protocol-os
```

- `run_lifecycle.py`：中文空格安装/状态路径、异CWD、真实Ready、停止/PID/端口清理、第二次prepare及身份持久化、armed取消重启、端口占用、启动中interrupt、host异常退出、父进程crash的Job回收。
- `run_protocol_os.py`：只读消费51的native_client.py与真实client DLL，真实错误PIN握手、未提交PIN时等待实际提示再取消、成功配对、证书持久化、真实applist/ID、30秒压缩视频访问单元、LiSend输入改变真实OS窗口和第二次媒体连接。
- `os_window.cpp`：OS窗口自己生成nonce/帧号，按钮/文本框/色块由系统绘制；JSON只从WM消息记录点击、移动、滚轮、按键up/down和Unicode。没有把client expected写进observed的入口。
- 联合harness压缩数据sink不报告呈现，报告固定presented_frames=0。真实04/05平台呈现、输入后画面回传截图、QUIC跨网、真实音频采样及四方向E2E仍由整合验收运行；任务52不以这些局部测试替代。

需要Windows10 1903+ x64交互runner，有活动显示，Stereo场景有实际默认音频端点。headless不能伪造黑帧通过。公开CI artifacts只收集白名单报告/码流/截图/脱敏日志，不归档测试私有状态目录中的身份材料。
