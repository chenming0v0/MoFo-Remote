# 60：云端媒体构建装配及失败修复

## 执行方案（写入后开始编辑）

日期：2026-11-29。实现根：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`，分支 `dev2`。
已完整读取任务60、CLOUD-ONLY、46/51/52/54交付报告、37-media-07与冻结contracts/media-v1.md；已核对实际源码和只读diff，当前限定目录diff --check通过。

1. 修复真实run46244481298中pacman空URL列表导致的IndexError；必要元数据明确校验，保留签名、完整源码实体与实际许可证门禁，补充仅供GitHub执行的回归。
2. 核对46便携补丁与52受控host补丁的文件交集和固定前后hash，将52补丁、校验工具、hash及stage接入实际Sunshine来源/工作树/产物。
3. 复用固定来源锁，纳入51 nlohmann-json及Moonlight补丁hash；通过51 prepare_sources生成独立构建树。Windows客户端使用实际UCRT64依赖，二进制、对应源码、许可证与递归PE依赖一同归档。
4. 保留media-source来源和Sunshine门禁，新增media-control2 GitHub hosted工作流：公共协议C/Python ABI、Windows renderer及ABI、MSVC Rust加载、Kotlin模块编译。需要交互桌面的真实Sunshine、画面、声音与OS输入单独提供云端入口及明确资源门禁，不把静音记为音频通过。
5. 准备可复用的NDK固定依赖构建入口，不修改仍在运行的Android owner目录；报告后续接入参数和位置。
6. 本机只做静态解析、文件/归档/hash核查；编译和测试写入GitHub入口，由主代理统一提交与dispatch。最终报告区分已完成静态核查与待执行云端验证，给出精确命令、产物和阻塞。

## 权限与协作边界

只写任务60列明的scripts/media、共享来源锁、licenses/media、NOTICE、两个媒体workflow、tests/media/build及本报告。只有确认编译或接口集成错误才修改已完成client模块。无Git写入、推送、dispatch、代理联系或派发；不碰主代理安装器/根构建/原型及活跃业务目录。

## 已确认云端事实

`https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46244481298`：source-license成功，windows-sunshine在windows_dependencies.py:74的空URL列表取首项失败，尚未进入Sunshine编译。后续结果待本轮统一提交后执行。


## 最终交付状态

限定范围内修复与云端CI装配已完成。所有本机工作为源码/文档编辑、只读Git/GitHub日志、Python AST/YAML/JSON解析和来源/补丁/许可文件hash核查；没有本机编译、安装、启动Sunshine/Moonlight或执行媒体测试，没有Git写、远端dispatch/推送、代理联络或派发。未修改任何engine/client、engine/media-client、Android owner业务代码、根Cargo/Gradle/安装器。

本轮尚无新云端run：任务明确由主代理统一提交、推送和dispatch。因此交付的是实际构建/测试命令与失败门禁，不声称Windows/Android编译或媒体E2E已经通过。

## 实际改动与依据

1. `windows_dependencies.py`：将pacman可选URL/BASE的空列表视为空字段，LICENSE空字段仍保留未知声明；完整源码、签名、许可证实体检查保持。新增observed-packages诊断，只在全套验证后生成expanded lock。真实失败依据为run46244481298的windows-sunshine日志，source-license原已成功。
2. `upstreams.lock.json`：纳入nlohmann-json完整commit、官方归档真实SHA256、MIT正文；34个固定来源。新增9个51/52集成文件hash及客户端依赖构建选项；许可证catalog同步锁hash。
3. 受控host：46便携补丁只改`cmake/packaging/windows_wix.cmake`，52补丁改8个其他文件，没有交集。来源阶段调用52 apply_patch.py，before/after逐文件hash门禁；构建工作树再次校验并调用--check，构建后实际执行52 stage.py，写oreach-host-build.json并保留PE/SAL/源码归档门禁。
4. 公共client：fetch会调用51 prepare_sources.py，将原始源与prepared/protocol全部入账，核对patch series顺序和hash。包内附完整公共头、业务/局部构建源码、tests、Gradle/root配置、锁、补丁与工具。修复旧源码包缺少oreach/third_party/media/upstreams.lock.json的问题。
5. 固定依赖：UCRT64从已有锁源码构建OpenSSL/curl/Expat、SDL/Opus、FFmpeg/x264；curl明确使用OpenSSL TLS后端。FFmpeg关闭自动依赖探测，提供H264软件decoder、固定fixture encoder/CLI。记录完整命令、CMakeCache、FFmpeg/x264配置及pkg-config重定位前后hash。实际PE导入依赖递归随包，完整UCRT64二进制、对应源码、许可仍由签名验证后的expanded lock归档。
6. CMake装配仅放scripts/media/windows和android：统一客户端DLL文件名，CURL imported target的include/静态宏传给实际使用curl的Embedded目标；使用全局imported target以跨子目录消费。未改已完成模块业务源码。
7. Windows hosted：实际执行protocol C/Python ABI、Windows C ABI、固定H264样本→两轮30秒renderer/呈现目标截图、MSVC Rust native_loading、host lifecycle单元测试与真实host harness/OS窗口编译。Kotlin独立模块执行compileKotlin。错误不会转换为skip成功，renderer静音明示audio=not-tested-muted。
8. 交互入口：连接52 lifecycle/协议OS输入和54真实平台回传/OCR；增加系统随机测试音→Sunshine→真实Opus解码频谱及SDL消费证据，两次连接都须通过。静音/空音频拒绝。psutil 7.0.0使用PyPI固定wheel/源码hash并归档许可证；Tesseract由已配置云端桌面提供。私有身份与配置不进入公开证据。
9. NDK：28.2.13676358/API24、arm64-v8a/x86_64，构建固定依赖及公共协议DSO，审核16KiB LOAD段和DT_NEEDED；产物带prefix、prepared/protocol、sources/opus、完整对应源码、许可与日志。平台55/56未被修改。
10. 原生、来源完整包有BUILD-INFO、SHA256SUMS、SPDX及完整源码；证据汇总记录源码SHA/锁hash/run并关联同次source-license产物。原生包在运行测试前上传，状态是built/tests=pending；成功与否须另看各测试job和最终门禁。

## 实际静态验证

- 23份Python源码AST、两个workflow YAML/步骤文件引用、JSON解析、UTF-8/LF/无BOM检查通过；只读git diff --check通过。补丁的空上下文行保留unified diff格式。
- 34个固定来源锁、9个集成文件hash与73个许可文件hash核对通过。
- nlohmann-json固定官方tar.gz已下载并实际校验SHA256 `0dbc5e40a01ff142e7e68c03e85247a4dcede2f592d12d3677dee3664d17975a`；LICENSE.MIT SHA256 `86b998c792894ccb911a1cb7994f7a9652894e7a094c0b5e45be2f553f45cf14`。
- 从任务46静态来源副本复制52补丁所需文件，在本会话scratch按diff重建内容；8个before/after hash全部匹配。未运行上游程序。
- 新增5项集成回归覆盖空URL/BASE、补丁hash/冲突、包篡改/错run、静音拒绝和许可证账本；只接入GitHub执行，本机未运行。
- 静态证据：`C:/Users/HEI/.fastctx/world/conversations/codex-3372c812/scratch/task60-static-evidence.json`。这不是编译或媒体运行证据。

共享锁最终SHA256：`888cdf172df197f7d49160ce3792c41d91ea914fb3712b78ba376a7ac1502c8c`。

## 主代理云端执行命令

以下由主代理统一提交后执行，本任务没有执行远端写操作：

```bash
cd 'C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach'
# 新CI完整构建入口；无交互资源时build jobs仍执行，最终Windows媒体门禁明确待验失败
 gh workflow run media-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2 -f interactive=false
 gh run list --repo chenming0v0/Chenova-Oreach --workflow media-control2.yml --limit 5
 gh run watch RUN_ID --repo chenming0v0/Chenova-Oreach --exit-status
 gh run download RUN_ID --repo chenming0v0/Chenova-Oreach --dir artifacts/media-RUN_ID

# 单独重试原来源/Sunshine门禁
 gh workflow run media-source-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2 -f windows=true
```

**提交注意：`.gitignore:6`的`build/`忽略新增`tests/media/build/test_integration.py`，主代理必须显式纳入该文件（例如定点`git add -f tests/media/build/test_integration.py`）。否则source-license会因入口缺失失败。** 已有test_foundation.py当前受跟踪。51/54已完成源目录及52受控host文件也需随同主流程提交；lock有hash门禁，不可漏文件。

Rust阶段使用`--locked`，要求主代理完成engine workspace成员与Cargo.lock；不自行生成/修改主代理锁。若根集成尚未提交，Rust失败日志如实留存。

两个Windows job产生不同包集合，主代理分别审核完整`windows-expanded-lock.json`，保存为例如`scripts/media/windows-clients-expanded-lock.json`和`scripts/media/windows-sunshine-expanded-lock.json`。没有云端实物前不得手填hash或把observed-packages当作锁。审核固定后：

```bash
 gh workflow run media-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2    -f clients_expanded_lock=scripts/media/windows-clients-expanded-lock.json    -f sunshine_expanded_lock=scripts/media/windows-sunshine-expanded-lock.json    -f interactive=true
```

## 交互资源与待验项

GitHub hosted的ABI/renderer不替代真实Sunshine桌面采集验收。交互job使用真正云端标签`[self-hosted, Windows, X64, oreach-cloud-media]`，入口拒绝COMPUTERNAME=hei1491。需要已登录交互桌面至少2560×1440、真实默认音频输出和loopback、Tesseract绝对路径；仓库变量`OREACH_MEDIA_CLOUD_READY=true`及`OREACH_MEDIA_TESSERACT`配置完成才dispatch `interactive=true`。本轮没有注册任何runner。

无资源/未请求时interactive-resource输出ready=false，最终windows-media-gate失败并明确待验。已有资源时缺桌面、声音、真实呈现/OS证据或清理失败均非零退出。静音renderer不计音频成功；协议sink收包不计呈现成功。

本轮云端编译、UCRT64依赖完整归档、renderer、MSVC加载、Kotlin/NDK编译、真实配对/画面/声音/OS输入全部待统一推送后执行。实际编译错误只能根据该run继续修复，不能依据静态结果预写成功。最终应用安装器、Android平台/四方向、正式QUIC/Tailnet完整E2E仍由主代理整合，Windows loopback job不会覆盖这些状态。

## Android后续接入位置

任务55实际入口`tests/media/android-client/cloud_build.py`使用`--opus-source`，不是prefix参数：传`<media-ndk解包根>/sources/opus`和同一NDK/ABI，随后把公共协议`liboreach_media_client.so`并入`androidApp/build/generated/jniLibs/<ABI>/`。预构建prefix保留给后续CMake复用；prepared/protocol可用于追加公共client构建。

55当前的`libc++_shared.so`来自同NDK，公共协议DSO自身静态C++且隐藏静态依赖符号，C ABI不跨模块释放对象。APK只保留同NDK的一份共享运行库，不使用pickFirst吞掉冲突。56的`engine/host/android`还需Sunshine Android专用构建/依赖装配；本任务没有将Windows受控host补丁当作Android实现。

## 官方来源核查

- [固定nlohmann-json来源](https://github.com/nlohmann/json/tree/9cca280a4d0ccf0c08f47a99aa71d1b0e52f8d03)：实际归档与许可正文已校验。
- [MSYS2官方源码归档](https://repo.msys2.org/mingw/sources/)：继续使用对应src.tar.zst及.sig，来源实体/签名/许可门禁保持。
- [psutil 7.0.0官方PyPI元数据](https://pypi.org/pypi/psutil/7.0.0/json)：cloud-tools.lock.json记录真实wheel和sdist SHA256；安装仅在交互云端执行。

## 精确交付文件

相对Chenova-Oreach，另有本报告：

- `.github/workflows/media-control2.yml`
- `.github/workflows/media-source-control2.yml`
- `NOTICE.media.md`
- `licenses/media/catalog.json`
- `licenses/media/upstream/index.json`
- `licenses/media/upstream/nlohmann-json/LICENSE.MIT`
- `scripts/media/README.md`
- `scripts/media/android/CMakeLists.txt`
- `scripts/media/android_dependencies.py`
- `scripts/media/build.py`
- `scripts/media/cloud-tools.lock.json`
- `scripts/media/cloud_audio.py`
- `scripts/media/cloud_checks.py`
- `scripts/media/cloud_interactive.py`
- `scripts/media/cloud_tools.py`
- `scripts/media/fetch_sources.py`
- `scripts/media/integrated_sources.py`
- `scripts/media/native_dependencies.py`
- `scripts/media/package_sources.py`
- `scripts/media/prepare_interactive.py`
- `scripts/media/provenance.py`
- `scripts/media/seal_artifact.py`
- `scripts/media/source_lock.py`
- `scripts/media/windows/CMakeLists.txt`
- `scripts/media/windows_clients.py`
- `scripts/media/windows_dependencies.py`
- `scripts/media/windows_sunshine.py`
- `tests/media/build/test_integration.py`
- `third_party/media/upstreams.lock.json`
