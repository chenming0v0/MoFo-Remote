# 82：完整媒体发布装配与验收

## 交付状态

82独占范围内的完整媒体发布装配、文件校验、候选/正式门禁和交接已实现；15项Python临时文件fixture及静态检查通过。**本轮没有云端编译、APK/EXE产物或媒体运行结果，不能认领正式媒体已可发布。** 当前源码尚未由主集成方提交到云端，因此未dispatch旧SHA来代替本轮验证。

当前明确的正式发布前置：主集成方提交并整合75/79/80等同SHA源码；审核并提交Windows expanded locks；在media workflow实现真实`release-acceptance`接缝；完成真实设备矩阵及77虚拟显示器受信任签名/设备/独立管理员入口。新门禁会因缺少这些证据阻止正式发布。

## 实施前方案

2026-11-29，根目录 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，Oreach 与父仓均为 dev2。完整阅读任务82、CLOUD-ONLY、报告66/67/74/75、media-v1、scripts/media/README、Windows/Android现有workflow与stage/verify，并只读核对正式平台路径、JNI/CMake、tsnet及原生producer。

现状：Windows仅stage引擎DLL；Android正式workflow仅构建引擎；媒体producer已提供完整Sunshine/客户端/双ABI NDK包，但正式发布未消费。tsnet现有源码包缺Go第三方依赖实体。现有loopback/UI smoke不等于媒体闭环验收。虚拟显示器签名/设备验收未过。

1. 新增发布专属模块：严格绑定producer run/attempt、同仓同SHA及来源锁；核对完整文件集合、hash、对应源码/许可、已审核Windows依赖锁，拒绝旧SHA和缺失实体。
2. Windows按真实应用查找路径stage Sunshine/assets、原生客户端/解码音频DLL、engine同实例registry、内嵌tsnet、来源许可与可信平台配置；检查最终镜像、portable、安装后重定位及PE闭包。
3. Android复用固定NDK包，云端构建同ABI引擎/tsnet并正式生成UniFFI，消费应用JNI/CMake；新增APK全库/ABI/ELF/16KiB/对应源码校验，保留API24/37云端smoke。
4. 新发布入口统一候选包与正式发布门禁，明确实际媒体验收与驱动签名/设备验收接缝，避免候选构建被当作完整产品验收。不修改media workflow及其他owner文件。
5. 本机只做Python文件fixture、AST/YAML/行尾/归档/hash验证；完整编译与应用运行只云端。最终报告逐项写文件、调度命令、接缝与待验。

限定目标初始diff --check通过，7个既有可写文件均UTF-8/LF无BOM/CRLF。基线和原件位于 `C:/Users/HEI/.fastctx/world/conversations/codex-2fdea4f8/scratch/baseline82.json` 及 `original/`。未执行Git写入、未联系或派遣代理。

## 最终实现

### 来源与完整对应源码

- `scripts/release_media/producer.py`仅消费显式run/attempt。GitHub REST校验同仓、完整SHA、dev2/main2、确切media workflow、完成状态与必需job成功；按确切artifact ID下载，核对GitHub artifact SHA256。既有producer整体因交互资源失败时，不借用整场绿色替代组件job检查。
- `common.py/bundles.py/materials.py`检查完整实体集合和hash、BUILD-INFO、upstream lock hash、真实built状态、两ABI/API24/NDK版本。Windows必须使用`locked`模式，拒绝bootstrap。复用现有固定来源/归档工具，没有修改scripts/media或伪装环境run身份。
- 对应源码ZIP核验完整file-manifest、每份文件hash/大小、全部固定上游和许可；Windows进一步验证MSYS2二进制/源码归档、签名、许可实体及expanded lock和运行包一致。归档原始路径、大小写碰撞、链接及平台名称自动改写被拒绝。
- 当前Cargo metadata逐包归档完整源码与许可，Git依赖包含workspace根。当前Go目标实际链接模块逐模块保存完整源码、go.mod/go.sum、模块来源摘要和Go运行时/标准库源码；不再使用仅包含tsnet自有源码的旧tunnel归档。Oreach当前源码一同进入正式包。

### Windows EXE与portable

- 现有workflow构建当前Engine DLL和同库UniFFI，新增固定Go/LLVM-MinGW工具链内嵌tsnet构建，严格消费同SHA的Sunshine和原生客户端producer。
- 正式Compose资源位置：`app/resources/native`放Engine、Moonlight protocol、Windows sink、FFmpeg/SDL/Opus传递DLL及tsnet；`app/resources/media/sunshine`放Sunshine、WebUI、shaders、zlib、许可和受控构建标记。路径与66/74实际安装根查找逻辑一致。
- 随包`oreach-platform.json`启用内嵌tsnet，可选官方origin读取`vars.OREACH_OFFICIAL_ORIGIN`。`media-compliance`包含媒体完整对应源码、Rust/Go源码、Oreach源码、SPDX、许可与producer身份。
- `desktopApp/build.gradle.kts`强制所有必需运行物与来源输入存在。PE审计检查x64、实际imports目录闭包及真实registry/client/sink/tsnet C导出，缺非系统依赖失败。
- 云端安装前、中文路径portable重定位、安装后三次核验完整资源集合/hash并实际装载C ABI/tsnet版本；保留原安装/卸载、DPAPI、身份持久化、M1回环和UI smoke。账本明确它们不是媒体闭环。
- per-user安装不混入SYS/INF/CAT或驱动安装器；77签名与设备验收单独作为正式发布必需证据，本轮没有安装、签发或分发自签驱动。

### Android正式APK

- `android-control2.yml`消费同SHA的arm64/x86_64 NDK包，设置真实host链接目录后以Cargo.lock构建引擎并生成UniFFI；现有androidApp CMake负责同Engine registry JNI。发布辅助只写新增脚本和云端generated目录。
- 当前Go锁新构建tsnet，使用NDK API24编译器并给SO设置正确SONAME和16KiB链接参数；Rust Engine明确设置`liboreach_engine.so` SONAME。API24实际可加载性仍由云端设备证明，不因设置API值认领兼容。
- `android.init.gradle`从独占目录注入来源assets和独立instrumentation源码，不写androidApp源文件或Gradle。最终APK assets内嵌媒体、Rust、Go、Oreach对应源码及许可；dist另保留源码归档。
- 最终APK强制包含engine、android host、protocol、sink、tsnet、registry shim、唯一libc++和JNA；复用现有APK审计检查manifest、全部ELF架构、DT_NEEDED闭包及16KiB LOAD/ZIP，再检查每个生产C/JNI导出、SONAME、stage与APK装载段指纹、来源资产集合/hash。
- 保留现有CONTROL2四个签名secret引用、arm64 release签名/R8和x86_64 debug。没有读取仓库secret值或输出密钥。现有API24/37 16KiB smoke继续执行，新增`ReleaseNativeLoadTest`验证最终APK全部生产库实际加载；本轮只提交测试源码。

### 统一发布门禁

- 新`release-media-control2.yml`提供`build/promote`。两平台改为带显式producer run/attempt的手动/reusable入口；移除旧独立push/PR发布触发，避免无完整媒体producer时交付引擎壳，也避免每次变更重复构建昂贵原生依赖。
- build保留完整候选artifact；`release-gate`故意返回BLOCKED失败并逐项指出真实媒体/设备待验。候选artifact改名，避免现有release-assets自动收集器误发布。
- promote复用原始候选APK/EXE/portable字节，重新核对候选源码/锁/run/attempt、平台构建和API24/37 smoke job结果、完整dist归档hash以及同SHA的真实验收artifact。没有重新编译后把旧证据附到新包。
- `acceptance.py`要求四方向生产共享入口≥30秒实际呈现、系统音频采集/播放、OS输入反馈及Closed回收；另要求API24/37实际页大小和库加载、arm64 release R8、取消重启回收、Tailnet业务同意、虚拟显示器受信任签名/设备/独立显式管理员入口。缺字段/证据/hash或静音均拒绝。
- `media-control2.yml`尚无`release-acceptance`job，按任务要求由主集成方修改；本轮仅在专属脚本和README写清离线构建证据接缝，未新增后端API对接文档。

## 精确交付文件

以下28个路径均相对 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`；另有本报告，共29个文件。既有7个可写目标修改，其余21个新增。

1. `.github/workflows/android-control2.yml`
2. `.github/workflows/release-media-control2.yml`
3. `.github/workflows/windows-control2.yml`
4. `desktopApp/build.gradle.kts`
5. `scripts/android-release-media.py`
6. `scripts/android-release-smoke.py`
7. `scripts/release_media/acceptance.py`
8. `scripts/release_media/android.init.gradle`
9. `scripts/release_media/bundles.py`
10. `scripts/release_media/candidate.py`
11. `scripts/release_media/common.py`
12. `scripts/release_media/elf.py`
13. `scripts/release_media/materials.py`
14. `scripts/release_media/native_contract.py`
15. `scripts/release_media/producer.py`
16. `scripts/release_media/promote.py`
17. `scripts/release_media/README.md`
18. `scripts/release_media/seal_windows.py`
19. `scripts/release_media/tsnet.py`
20. `scripts/release_media/windows.py`
21. `scripts/release_media/windows_load.py`
22. `scripts/windows-audit.py`
23. `scripts/windows-smoke.ps1`
24. `scripts/windows-stage.py`
25. `scripts/windows-verify.py`
26. `tests/release_media/android/ReleaseNativeLoadTest.kt`
27. `tests/release_media/test_android_archive.py`
28. `tests/release_media/test_packaging.py`

## 本轮验证结果

仅本机静态/文件/归档/hash检查：

- `test_packaging.py`：13项通过。覆盖实体缺失/额外实体/hash篡改、隐藏文件、嵌套清单、ZIP越界/大小写/链接/原始名称、同SHA/run/attempt/锁拒绝、bootstrap拒绝、完整来源缺失、ELF装载段指纹、Windows缺库/安装字节、驱动混入及不完整验收拒绝。
- `test_android_archive.py`：2项通过。其中逐一移除8个必需DSO均被拒绝；缺正式`androidMediaIsAuthorized`绑定也被拒绝。夹具不装载DSO、不伪造应用运行结果。
- `static82.py`：28个交付文件UTF-8/LF、无BOM/CRLF/尾随空白；20份Python AST、3份YAML、工作流Bash片段`bash -n`、调用路径、双ABI/API24/37接线及独占范围`git diff --check`通过。最大文件277行。
- ZIP夹具曾发现Windows Python读写均会规范化反斜杠名称，现已改为检查`orig_filename`并用原始ZIP名称回归验证。最终15项均通过。
- 静态证据、fixture输出与hash清单位于 `C:/Users/HEI/.fastctx/world/conversations/codex-2fdea4f8/scratch/`：`baseline82.json`、`original/`、`static82.py`、`static82.json`、`changes82.json`、`test_packaging.py.log`、`test_android_archive.py.log`。`compiled=false,application_run=false`明确记录。

本轮未调用Cargo/Gradle/Go编译或应用/媒体/模拟器/驱动运行；未Git写入/提交/推送；未联系或派遣代理；未执行rm -rf；没有下载旧SHA产物冒充本轮结果。所有shell均经fastctx/on hei1491。

## 主集成方接缝与调度

完整命令及离线证据字段见 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/scripts/release_media/README.md`。主步骤如下（环境变量填入实际run、attempt和已审核锁路径）：

```bash
gh workflow run media-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2 \
  -f clients_expanded_lock="$CLIENTS_LOCK" -f sunshine_expanded_lock="$SUNSHINE_LOCK" -f interactive=true

gh workflow run release-media-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2 \
  -f mode=build -f producer_run="$PRODUCER_RUN" -f producer_attempt="$PRODUCER_ATTEMPT"

gh workflow run release-media-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2 \
  -f mode=promote -f candidate_run="$CANDIDATE_RUN" -f candidate_attempt="$CANDIDATE_ATTEMPT" \
  -f evidence_run="$EVIDENCE_RUN" -f evidence_attempt="$EVIDENCE_ATTEMPT"
```

1. 合并当前并行源码与本任务独占文件，确保75/79装配、共享交互、Cargo.lock和固定来源均由主集成方统一审核。每个producer/候选/验收run必须同SHA、同锁；main2从main2自己的SHA完整重放。
2. 当前media workflow原生产物接口可直接消费；Windows须先审核提交`clients_expanded_lock/sunshine_expanded_lock`并重放，bootstrap不能发布。不得用另SHA成功包补齐缺项。
3. 主集成方在media workflow增加可选`candidate_run/candidate_attempt`和确切名称`release-acceptance`job，用候选原始安装包运行74/75/79/77真实云端矩阵，输出`release-media-acceptance-RUN-ATTEMPT`。验收JSON绑定实际candidate run/attempt、APK/EXE/portable及完整两份dist归档hash；原始证据逐文件hash并完整封存。
4. 云端待验证：真实Rust/UniFFI/Kotlin/Gradle/JNI/CMake类型和链接；Go1.27.1实际API24可用性；Windows PE与安装布局/资源重定位；APK R8、全部ELF/ZIP/SONAME与ABI加载；完整来源包容量和实际installer/APK打包；所有四方向首帧/30秒/声音/输入/释放，真实Tailnet授权；77受信任驱动签名、设备验收与独立显式管理员入口。
5. 若云端触发真实编译或运行失败，保留当前候选/失败证据并修复对应owner范围后从新SHA重建；不能通过空库、unsupported、禁用按钮、静音或旧证据放行。

签名：小辰 / 任务82。独占实现与静态验收完成，真实云端编译和正式媒体发布验收待主集成方执行。

## 主集成调整

候选构建成功应按实际构建结果通过，其artifact保留候选名称；正式发布继续只由promote校验完整真实证据后产出。删除构建模式无条件失败，不改promote的验收门槛。新增限定路径push只运行文件回归并登记工作流，build/promote仍须明确dispatch。
