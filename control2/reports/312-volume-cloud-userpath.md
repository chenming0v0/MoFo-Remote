# 312：真实双端会话音量云端接线

## 修改前确认

- 已完整读取 312 任务、302 任务、302 交付报告与 `control2/CLOUD-ONLY.md`；已读取当前 `cloud_pair.py` 全文、host-pair workflow、302 音量用例与真实注册/批准/采集/release 链。
- 父仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；读取时 HEAD `fa463810cbedd6a6fc7552cbfb4d2bf3f75eb4f0`。Oreach 主 checkout HEAD `c46af008b2964fa71da2e53f738666dced5ba13f`。父仓已有其他修改，只写本报告。
- 指定隔离工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-312-volume-cloud`。
- 分支：`codex/oreach-volume-cloud-userpath`；实际起点及修改前 HEAD：`51e13515cd10af07d5cc8a8699ca0bb1a54ec375`（302 实现提交）。创建后工作区及暂存区干净。
- 换行：目标 Python、workflow、SessionVolumeUserPathTest.kt 均为 `i/lf w/lf attr/text=auto eol=lf`；修改前 `git diff --check` 与 `git diff --cached --check` 通过。

## 所有者与写集

本任务只改隔离工作树的 `tests/media/app/android/` 中必要的双端编排、证据校验及纯 Python/mock 回归，`.github/workflows/media-control2.yml` 的 Android host-pair 新场景接线，以及 `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/SessionVolumeUserPathTest.kt` 的真实集成适配。

302 生产音量所有者与前三个独立 sink 类名单由主代理负责。production Java/Kotlin、`cloud_instrumentation.sh`、其他 workflow、其他工作树、vendor、ABI、锁文件均只读。不派生或联系代理，不推送或 dispatch，不在本机运行 Gradle/Java/ADB/AVD/应用/音频/媒体/编译。

## 当前源码结论与实施方案

1. 现有 `cloud_pair.py` 读取双方真实引擎身份，host 开始监听后写 `request-ready.json`，再启动客户端真实注册/查线路/连接；媒体 target 由应用批准后的 state 获取，不能由 runner 猜测。保留这条链与原七个 case 名、八次 workflow 执行。
2. 原 host 流程的 `streamFor` 等待 `client-observation.json` 像素证据，`stop` 另有 peer-command 握手。302 音量测试主动 release，不产生该像素文件，因此增加专用音量 host 测试方法与本轮 ready/released 证据协议，放在同一获准 Kotlin 测试文件内，不改原 harness。
3. 新增音频控制、音频观看、无音频三个明确 case。host 通过正式 `CloudMediaUi(formal = true)` 注册、监听、批准和真实 projection，观看场景 `requestInput=false`、音频仍开启；无音频 `requestAudio=false`。复用已有循环播放 tone.wav 的 debug fixture 提供连续音源。
4. 客户端继续调用 `SessionVolumeUserPathTest#realClientSessionVolume`，从真实当前 state 获取 auth/mediaId/generation，校验可信 offer、正式 UI 来源、Rust 客户端资格、0/43/100 成功回填及播放头增长、旧 mediaId/代次拒绝、release 后能力和授权撤销。host 仅在本轮客户端完成实际 release 后正常收尾，验证资源退出。
5. 编排严格选择新 host/client 方法与三种参数组合，传递本轮专用证据，不进入旧像素握手。离线校验归档中的双端 context、offer、attempt、音频采样、release 与 host 收尾，拒绝缺文件、失败、错误代次及非零 instrumentation 退出。沿用去敏后哈希，补充本次源码/APK/SHA/run 绑定。
6. workflow 在原八次执行之后追加三次，并把它们纳入完整名单与退出状态验收；仅修改 Android host-pair job。
7. 本机只执行纯 Python 文件/mock 逻辑复现、语法静态解析、Git diff/换行/写集检查；真实平台断言留主代理整合后的同 SHA 云端执行。完成后使用精确路径 `git commit --only`，在本报告记录提交 SHA、验证实绩及剩余云端步骤。

## 交付结果

实现及针对性验证完成，已创建可审阅限定提交，等待主代理整合并进行同 SHA 云端验收。

- 实现提交：`a71dbc6d50de0ecd9cc244730425f61f328fd402`。
- 标题：`test: 接通 Android 双端会话音量云端验收`。
- 唯一父提交：`51e13515cd10af07d5cc8a8699ca0bb1a54ec375`，即任务指定的 302 实现。
- 分支：`codex/oreach-volume-cloud-userpath`；工作树仍为 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-312-volume-cloud`。
- 提交使用 `git commit --only --file <scratch>/312-commit-message.txt -- <下列7个精确路径>`。提交后该工作树干净。
- 本报告按任务保存在父仓 `C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/312-volume-cloud-userpath.md`，不纳入 Oreach 源码提交。

### 限定提交文件

下列路径均相对于上述 312 隔离工作树：

| 路径 | 最终改动 |
|---|---|
| `.github/workflows/media-control2.yml` | 仅 `android-host-pair` 的双 AVD 执行步骤：原八次之后追加三次音量场景，精确验收十一条执行记录，并重读三场景来源和归档证据。其他 job/step 保持原样。 |
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/SessionVolumeUserPathTest.kt` | 保留 `realClientSessionVolume`，增加同文件 `realHostSessionVolume`；通过正式 UI、真实 projection、循环音源和 AndroidMediaPort 完成双端音量与释放验证。 |
| `tests/media/app/android/cloud_pair.py` | 把三个 case 接到专用 runner；复用现有身份、安装、录像、UDP 转发、证据收集、去敏和哈希。原双端编排分支仅缩进，AST 保持一致。 |
| `tests/media/app/android/volume_pair.py` | 校验场景参数；生成本轮 UUID；等待真实 host 监听并读取 device_id 后启动客户端；只传递当前轮次 ready/released 文档；要求客户端及 host 正常退出。 |
| `tests/media/app/android/volume_evidence.py` | 校验实际 peer 身份、正式 UI、context/snapshot/offer、授权代次、wire media ID、持续音频、音量回填和双方 release；来源绑定覆盖源码、APK、GitHub SHA/run/attempt。 |
| `tests/media/app/android/test_volume_pair.py` | 纯内存 mock：三场景参数和真实方法选择、提前退出、非零退出、JUnit 失败、缺 release、旧 attempt、超时；静态验证原八次及新增三次均进入 workflow gate。 |
| `tests/media/app/android/test_volume_evidence.py` | 纯文件归档：三场景接受/拒绝、缺文件、错误 peer/target/代次、音频停滞、失败回填、资源未释放、来源哈希及 suite 重验。 |

### 三种真实双端场景

| case | runner 参数 | host 实际能力 | 客户端验收 |
|---|---|---|---|
| `realSessionVolumeControl` | `--audio --enable-host-accessibility` | 系统音频采集与输入开启，既有 debug fixture 循环播放 `tone.wav` | 正式首帧、Rust 活授权、默认100、0/43/100成功回填，每次至少1秒且播放头增长 |
| `realSessionVolumeViewOnly` | `--audio --view-only` | `requestAudio=true`、`requestInput=false`；可信 offer 全部输入能力为false，保留stereo | 同样可调本地音量；核对实际 offer 与当前输入能力关闭 |
| `realSessionVolumeNoAudio` | `--enable-host-accessibility` | `requestAudio=false`、真实 audio capture=false、offer不含stereo | 音量能力关闭，setVolume被拒绝，画面继续呈现，采集与播放计数为0 |

三场景客户端入口均为 `io.github.chenming0v0.oreach.android.media.app.SessionVolumeUserPathTest#realClientSessionVolume`，host 入口为同类 `#realHostSessionVolume`。新增场景独立于前三个无对端 sink 测试；没有修改 `cloud_instrumentation.sh` 类名单。

### 真实生命周期与证据门槛

1. 两端身份取自真实 `info`，host 经正式 `PhoneApp/CloudMediaUi` 登录、注册、开启监听后才写当前 UUID 的 `request-ready.json`；客户端通过正式来源选择、线路发现及连接，host 核对真实对端并批准。runner 的 `mediaTarget` 使用该 host 真实 device_id；客户端媒体 target 取自批准后当前 state。
2. host 等待真实 capture/route 以及 API34 捕获尺寸回调，检查音频和输入能力。复用现有 `CloudMediaFixtureActivity` 的真实 `MediaPlayer` 循环音源；有音频先达到至少48,000采集帧，再发布本轮 ready。
3. 客户端直接执行 `MediaBindings.clientPlaybackAuthorized` 和实际 `AndroidMediaPort.setVolume`，同时记录生产 snapshot context。校验 mediaId/generation、授权代次、offer 的 wire media ID 与双方 context；三个百分比样本分别记录请求值、回填值、播放前后计数、时间和当前 owner context。
4. 旧 mediaId 与旧代次调用都必须失败；release 后授权和 Surface 撤销、音量不可用且恢复100、旧 target 再次调用失败，Rust 客户端资格失效。
5. 客户端正常完成 release 后写 `volume-client-released.json`。runner 还要求客户端进程零退出且 JUnit 报告恰好一个通过测试，才把文档送到 host。host 校验 case/attempt/source binding/真实 session 后结束，并验证旧 capture 与输入拒绝、TCP/UDP端口释放及 ProjectionService 退出。失败清理不会生成通过证据。
6. 新场景不等待旧 `client-observation.json`，不发送旧像素/peer-command 协议；旧场景仍使用原协议及门槛。
7. `session-volume-host-<attempt>.json`、`session-volume-user-path-<attempt>.json` 与两端实际转移文档必须一致。缺文件、非通过状态、错误 attempt/代次/来源、错误 peer、非零 instrumentation 退出均失败。保持既有递归去敏后哈希流程，suite 再验证本次源码/APK及归档，不只读取 passed 字符串。

### 已执行验证与复审

- 临时验证脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-9b016e98/scratch/verify_312.py`。
- 结果 JSON：`C:/Users/HEI/.fastctx/world/conversations/codex-9b016e98/scratch/312-verification.json`。
- 完整 unittest 输出：`C:/Users/HEI/.fastctx/world/conversations/codex-9b016e98/scratch/312-python-tests.txt`。
- 18 项测试、99 个参数化子案例全部通过，失败0、错误0。包括新增14项和原 `test_cloud_pair_result.py` 4项；测试期间把 `subprocess.run/Popen` 设为禁止调用，实际只做内存/mock/文件归档验证，没有伪造 GitHub 环境或绕过云端保护。
- Python AST：本目录12个 Python 文件全部解析；Kotlin：仅变更测试文件的语法树无错误；workflow YAML 和被修改步骤内4段内嵌 Python 全部解析。
- 用 Git 基线及 AST 比较确认：原八次 workflow 执行逐项保留；原 `cloud_pair` host/client 编排语义未改，cloud 保护、adb/read/write/test/passed/validate_host_result/归档与去敏入口均保持原样；workflow 只改 `android-host-pair` 的指定测试步骤。
- 精确七文件写集检查通过，production Java/Kotlin、独立 sink 类名单、vendor、ABI及锁文件无差异。所有改动为 UTF-8/LF、无 BOM、无尾随空白；`git diff --check` 与暂存区检查通过。
- Git hooks 无有效自定义脚本；限定提交没有触发构建。提交后另核验提交父节点、文件名单、内容哈希与验证结果一致。

### 主代理后续整合与云端验收

1. 在已整合302生产实现的分支审阅/整合 `a71dbc6d50de0ecd9cc244730425f61f328fd402`；保留主代理负责的生产所有者调整及前三个独立 sink 类接线。
2. 由主代理统一推送和执行同 SHA 的现有云端 workflow。Android构建/类型检查及实际平台断言尚待云端；本机语法解析与文件/mock结果不作为 Android 运行通过记录。
3. `android-host-pair` 必须使用同轮 app/test APK及真实API34双AVD，原八次加新增三次共十一条全部通过。每个新增case需一份host和一份client JUnit通过且退出码为0；观看场景保留音频且关闭真实输入，无音频场景采集/播放计数为0。
4. 核对三场景的 `volume-source.json`、`volume-validation.json`、`run-status.json`、双端tar、`SHA256SUMS`，以及最终 `suite-status.json`/`collection-state.json`。任何来源/attempt/目标代次错配、缺证据、释放失败都必须阻断job。

本次交付完成源码、针对性验证和限定提交；真实云端执行留主代理统一完成。全程没有本机编译或启动Java/Gradle/ADB/AVD/应用/媒体，没有推送、dispatch、派生或联系其他代理，没有重建工作树或丢弃已有WIP。
