# 68：原生媒体云端构建失败修复与 Android host 构建接入

## 实施方案（源码修改前）

日期：2026-11-29。实现根：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`，目标分支 `dev2`。

已完整读取任务68、CLOUD-ONLY、报告60/56/55、任务56/55、host integration、host/client测试README、client SOURCES及scripts/media README。所有编译、原生/应用/媒体运行限真正GitHub云端。本任务只做本地源码/静态检查及GitHub只读查询；统一提交、推送与重跑由主流程执行。无Git写入、无代理联系或派发。

1. 核对限定文件源码、Git差异与CRLF，记录起始状态；保留其他目录已有修改。
2. 分析两个真实失败日志中的MSYS2签名验证调用。当前日志在pacman-key调用前打印WSL未安装，优先确认裸bash解析到了Windows WSL启动器；绑定当前MSYS2的bash/pacman工具及路径转换，继续真实验证二进制和源码包签名，补充云端回归和诊断。
3. 对照任务56固定Sunshine源码与Android专用补丁，隔离Windows host补丁工作树；复用NDK客户端依赖，补齐host必需的固定官方源码、静态PIC构建、FFmpeg生成头和CMake包。新增依赖须固定实际下载SHA256并收录许可证正文。
4. 实现每ABI真实C++编译链接、10入口导出/DT_NEEDED/16KB对齐审计，接入现有media workflow与完整源码/许可/hash包；接入GitHub hosted AVD上的host ABI及客户端用例。无法取得新编译结果时明确保持待验，不用静态检查代替编译成功。
5. 只读核查GitHub hosted会话条件与已有云端runner资源；保留真实Windows桌面、声音与OS输入门禁，缺资源保持失败。
6. 完成静态格式、解析、来源/补丁/hash检查，报告精确文件、依赖、主流程云端命令、真实验证与剩余门禁。

## 起始源码与CRLF核查

只读核对分支为dev2。独占范围既有tracked diff为空、diff --check通过；host56文件当前未跟踪，逐文件检查覆盖58个构建/host文件，均无CRLF、BOM。其他owner的core/FFI/Android改动已存在，保留。上游`.temp/Sunshine`是CRLF，保持原样；补丁在独立scratch归一化LF后核验。

## 交付状态

任务68的构建修复与云端入口已实现到工作目录，共修改/新增25个仓库文件。当前状态为**实现与静态核验完成，真实云端编译/运行待统一提交后重跑**。本轮没有新C++链接、SO/APK或媒体运行成功结果；任务要求的双ABI真实构建和运行验收尚不能签字。

本轮严格使用 `mcp__fastctx.run` 的 `on hei1491` 做源码编辑、静态解析、格式/hash/归档检查与GitHub只读查询；没有Git写操作，没有启动或安装应用、Sunshine、Moonlight、NDK、cargo或runner，没有联系或派发代理。

## 真实失败根因

两个失败日志都在签名验证子进程位置打印 `Windows Subsystem for Linux has no installed distributions.`，随后才由 `subprocess.run(['bash', '-lc', ...])` 报错：

| 日志 | 证据位置 | 结论 |
| --- | --- | --- |
| `.local/control2-ci/failure-46251475621.log` | 46行WSL错误，60行裸bash调用 | windows-native未正确启动MSYS2验签工具 |
| `.local/control2-ci/failure-46251475528.log` | 49行WSL错误，66行裸bash调用 | windows-sunshine同样命中WSL启动器 |

因此本次修复绑定当前UCRT64安装的绝对 `bash.exe` 和 `cygpath.exe`，确认同目录含pacman/pacman-key/MSYS运行库；从无profile的bash调用绝对 `/usr/bin/pacman-key`，参数独立传入。二进制、源码和expanded lock重放均继续真实验签，失败传播；增加签名SHA256与原始日志，不放宽校验。Windows x264/FFmpeg configure也使用绑定的bash。

以上日志没有证明包的密码学签名有效或无效；这项结论要看修复后云端的真实pacman-key输出。

## 精确文件清单

以下路径均相对 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。任务56既有文件在当前Git状态中未跟踪，但本任务只修改表中三个host构建/文档文件，其余native源码、Java和Android补丁原文保持既有实现。

| 文件 | 本次内容 |
| --- | --- |
| `.github/workflows/media-control2.yml` | MSYS绑定、真实Windows会话探测、双ABI完整构建、AVD ABI/App客户端job、最终门禁和失败产物 |
| `.github/workflows/media-source-control2.yml` | MSYS绑定、云端回归入口、验签诊断上传 |
| `scripts/media/msys_tools.py` | 新增绝对MSYS工具定位和真实验签/日志 |
| `scripts/media/windows_dependencies.py` | binary/source/replay统一验签，记录签名hash |
| `scripts/media/native_dependencies.py` | Windows configure绑定MSYS bash |
| `scripts/media/windows_session.ps1` | 新增SessionId、屏幕、音频设备和服务诊断；独立目录避免占用测试目录 |
| `scripts/media/android_host_dependencies.py` | 新增Boost、ENet、JSON静态PIC构建和FFmpeg真实生成头 |
| `scripts/media/android_host.py` | 新增host真实CMake编译、ABI程序、符号/ELF审计和link map归档 |
| `scripts/media/android_dependencies.py` | 扩为host/client/protocol双ABI完整包，JVM AVC测试与全部DSO审计 |
| `scripts/media/android_stage.py` | 新增同SHA/锁/run/hash包校验和正式源集暂存 |
| `scripts/media/android_runtime.py` | 新增云端AVD真实host/protocol ABI运行入口 |
| `scripts/media/android_app.sh` | 新增云端engine/UniFFI、固定tsnet、正式debug/test APK构建与审计 |
| `scripts/media/check_android_apks.py` | 新增必需生产库/测试资源、ABI、DT_NEEDED、16KiB审计 |
| `scripts/media/fetch_sources.py` | Android原始基线在Windows补丁前保留，Android补丁树独立入账；完整归档gitlinks核验 |
| `scripts/media/source_lock.py` | 接受固定官方release-archive内含的完整gitlink记录 |
| `scripts/media/package_sources.py` | 对应源码包纳入Android host/client测试与构建入口 |
| `scripts/media/README.md` | 更新实际云端链、产物、验签与运行边界 |
| `engine/host/android/CMakeLists.txt` | 固定NDK、完整Boost/CURL CMake目标、官方实验libc++、隐藏符号、no-undefined、16KiB和link map |
| `tests/media/android-host/cloud_build.sh` | GitHub hosted门禁、Android原始基线参数、readelf单行格式 |
| `tests/media/android-host/README.md` | 更新任务68入口、参数和局部ABI含义 |
| `tests/media/build/test_cloud_fixes.py` | 新增4个云端回归：MSYS绑定/验签失败传播、禁止PATH回退、固定来源、ELF拒绝不合格依赖与4KiB |
| `third_party/media/upstreams.lock.json` | Boost完整来源、172内含gitlinks、Android host配置及6项host集成hash |
| `licenses/media/catalog.json` | 同步来源锁hash与Boost许可 |
| `licenses/media/upstream/index.json` | 增加Boost许可索引 |
| `licenses/media/upstream/boost/LICENSE_1_0.txt` | 新增从官方完整源码归档取得的BSL-1.0正文 |

另更新本报告。未修改任务65/66/67、media-transport或顶层Cargo/lock。当前仓库无独立upstreams JSON Schema文件，本次锁校验逻辑在 `scripts/media/source_lock.py`。

**提交装配注意：** `tests/media/build/test_cloud_fixes.py` 被 `.gitignore:6` 的 `build/` 规则忽略；主流程须显式纳入该文件。任务56的host目录、测试和Android补丁在起始时也尚未跟踪，需与本轮一起纳入统一提交，否则来源锁或工作流会缺文件。这里没有执行git add/commit/push。

## 依赖与构建接线

新增Boost固定记录：

- 官方完整源码：`https://github.com/boostorg/boost/releases/download/boost-1.92.0/boost-1.92.0-cmake.tar.gz`
- superproject commit：`afdfa32505af73e3d208144b3f623f0096cb62b6`
- 实际下载：142762026字节，归档SHA256 `f51707c27359a0df0cac1beada86de31bb5eed5e8285592dadec384df99c2984`
- 许可证BSL-1.0，正文SHA256 `c9bff75738922193e67fa726fa225535870d2aa1059f91452c411736284ad566`
- 归档中172个gitlink目录完整存在，revision来自固定commit tree；CMake构建静态PIC的log/filesystem/thread/chrono/atomic/date_time及相关头组件，关闭IPC/syslog和非必要MPI/Python。

复用共享锁中的OpenSSL、curl、Expat、Opus、ENet `98dbb897ac4a7208038e0782cddedf89dcf0723a`、nlohmann-json和FFmpeg `946fcce07b6dcd0331c8cc609192aeff5e1924f8`。固定ENet的安装目录为 `lib/static`，构建入口将真实archive复制到统一 `lib/libenet.a`。FFmpeg只执行NDK configure和install-headers，真实产生avconfig.h，不提供手工替代头或空hook。

Sunshine Android base从原始固定来源保存；Windows受控host补丁与Android补丁都改nvhttp，因此不能共用已修改树。快照分别记录sources、prepared/sunshine-android-base、prepared/sunshine-android与prepared/protocol的完整hash。

NDK28.2.13676358/API24的arm64-v8a/x86_64分别真实构建；host使用C++23和官方 `-fexperimental-library`（固定NDK头中的jthread/stop_token受该开关保护，对应工具链含libc++experimental.a）。host/client使用同NDK的一份libc++_shared，协议DSO隐藏其静态C++实现。host采用10个C ABI导出、`--no-undefined`、`--exclude-libs,ALL`、16KiB LOAD对齐，保存真实链接命令与map。

`android-dependencies` 在双ABI完整包中提供三类生产库、同NDK运行库、host/protocol ABI程序、测试JNI、真实FFmpeg生成的H.264/Opus输入、prefix、全对应源码/许可/SPDX/hash/构建日志。`platform_host/client=built` 只在构建和审计实际结束后写入；运行状态保持pending-cloud-avd。

新增 `android-abi` 与 `android-client` 下载同run包并重新验证SHA/锁/run/全部文件。前者在API34 x86_64 AVD运行真实ABI；后者使用Rust1.100.1/cargo-ndk4.1.2、Go1.27.1、SDK37/Build Tools37.0.0/CMake3.22.1，按现有锁构建engine/tsnet、生成UniFFI并编译正式App。只读取任务67已有源集约定，未编辑Gradle或Kotlin。APK必须实际包含engine、registry、tsnet、三类媒体库、libc++、测试JNI和资源；每个ELF与APK zipalign均由云端工具审计。tsnet沿用现有go.mod/go.sum和许可打包入口，没有另定版本。

客户端job调用任务55的生产Surface/MediaCodec/AudioTrack与输入映射用例，保存实际截图、计数和日志；host ABI和客户端局部测试不能替代MediaProjection/网络配对/系统音频/输入闭环。

## 已执行的真实验证

| 检查 | 真实结果 |
| --- | --- |
| 起始源码/Git/换行检查 | 分支dev2；独占tracked diff起始为空，58文件无CRLF/BOM；上游CRLF保持原样 |
| Python AST | scripts/media、tests/media/build、tests/media/android-host共33个Python文件解析通过；未运行unittest |
| Python定义导入 | android_dependencies、android_stage、check_android_apks、windows_clients导入通过；未调用构建/媒体入口 |
| Workflow YAML与needs | 两个workflow解析通过，所有needs引用存在 |
| Shell静态语法 | 25段workflow shell（含AVD脚本）及2个shell文件通过bash -n；未执行命令正文 |
| Host固定源码与语法树 | check_static.py实际返回49 files、28 syntax_trees、10 host_abi_exports、patch_applied=true、built=false、device_run=false |
| Boost来源实体 | 实际下载142MB官方归档，SHA与锁一致；68085条归档路径检查并安全解包成功，172内含gitlinks和required/license文件存在 |
| 锁与许可证 | load_lock通过35来源和15项集成hash；catalog/index一致，74份实际许可文件hash一致 |
| 最终格式 | 本轮25个仓库文件为UTF-8无BOM/LF，无行末空格；限定范围git diff --check通过 |
| GitHub运行状态 | 只读查询下面两次既有run；没有调度新run |
| 云端资源 | `gh api repos/chenming0v0/Chenova-Oreach/actions/runners`返回total_count=0；`gh variable list`无变量输出 |

本次语法检查第一次由Windows Python直接传递反斜杠路径给bash时，检查器调用报找不到脚本；随后改为在fastctx Bash中检查正斜杠绝对路径，25段全部通过。该错误未执行任何构建或测试正文。

既有run均对应旧SHA `7764c231959f085f21af7ff2e558d630e96ceae1`，不能作为本轮修改的验证证据：

- [Media Native run 46251475621](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46251475621)：Kotlin、source-license及旧版Android公共依赖两ABI成功；两个Windows构建失败，interactive skipped，最终门禁失败。
- [Media Source run 46251475528](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46251475528)：source-license成功，windows-sunshine失败。

静态明细保存在会话scratch的 `task68-static-syntax.json`、`task68-host-static.json`、`task68-final-files.json`；本报告已列出关键结果，不依赖scratch作为永久发布资产。

## 主流程云端重跑

先将本轮25文件与所需56/65/66/67装配统一纳入dev2提交。确认新回归文件被纳入后，再在获授权的主流程执行下列调度；本任务没有执行这些写操作：

```bash
gh workflow run media-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2 -f interactive=false
gh workflow run media-source-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2 -f windows=true
gh run list --repo chenming0v0/Chenova-Oreach --branch dev2 --limit 10
gh run watch RUN_ID --repo chenming0v0/Chenova-Oreach --exit-status
gh run download RUN_ID --repo chenming0v0/Chenova-Oreach --dir CLOUD_EVIDENCE_DIRECTORY
```

`media-control2.yml`已调用source workflow；独立source dispatch用于专项重跑，避免误把旧run产物混入新run。`interactive=false`下最终完整媒体门禁按设计失败，应分别查看构建、ABI和客户端job的实际结果。

重点取证：

- Windows：`signature-logs`原始输出/退出码、expanded-lock、构建日志、完整ZIP、实际会话JSON；不使用observed-packages冒充审核锁。
- Android：两ABI完整ZIP及失败日志，host build.log/link map/动态导出、全部DT_NEEDED/LOAD、AVC测试；AVD host/protocol ABI原始日志。
- App/client：engine/tsnet/Gradle日志、APK库与资源审计、zipalign、instrumentation、PixelCopy/AudioTrack计数、logcat。
- 所有证据须与新源码SHA、lock hash、run_id/run_attempt对应。当前lock SHA256为 `476e89b82133fb1487d954600458edf39d97b5babd07df4262ecdd8c17aaf326`。

## 待验与真实性门禁

1. **双ABI host真实C++编译链接尚未运行。** 首次云端若出现NDK API、Boost、类型或未解析符号错误，须根据保存的实际编译单元和link map修复；静态通过不能签署此项。
2. Windows修复后首次真实包签名验证、源码归档和完整构建尚待重跑；新增4项回归也尚未在云端运行。
3. AVD host/protocol ABI、正式App Rust/Go/Gradle构建、APK审计与客户端instrumentation尚待运行。当前任务67测试源集在工作区已经接线，仍须统一提交后的实际构建确认。
4. Windows真正桌面、默认音频/loopback、Sunshine配对、OS输入没有可用已登记云端资源。新探测脚本也尚未运行，不能据旧hosted名称推断桌面和音频可用；保持交互门禁失败，不使用用户电脑或安装本机驱动。
5. MediaProjection真实授权、listener-ready/配对、连续30秒真实画面、网络输入回传、系统音频、异常退出/再次启动、Android↔Android/Windows跨平台与arm64真机仍按任务56/主集成矩阵验收。局部fixture、静音视频和ABI加载不替代这些结果。
