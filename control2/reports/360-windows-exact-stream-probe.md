# 360：Windows 精确模式探测与实际编码配置观察

## 实施前记录

- 独占 owner：本会话 `codex-c0cec828`，不派生或联系代理。
- 父仓 `R = C:/Users/HEI/Desktop/MoFo-Remote(2)`；原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)` 只读。
- 实施工作树 `W = R/.temp/agent-worktrees/oreach-360-windows-probe`，分支 `codex/windows-exact-stream-probe`，固定 Oreach 基线 `14ef45d243fbdf4d917b4fb3f9054be7ebc6e9f4`。建立后工作区和暂存区干净，`git diff --check` 通过，既有目标文件 index/worktree 均为 LF。
- scratch `T = C:/Users/HEI/.fastctx/world/conversations/codex-c0cec828/scratch`；固定参考源码 `S = C:/Users/HEI/.fastctx/world/conversations/codex-6b158180/scratch/sunshine` 只读。
- 已完整读取任务、CLOUD-ONLY、HANDOFF、350 报告（含 3/6/8/10 节）、338 报告、受控补丁/apply/hash/stage、生产 config/encoder/observation/process/worker/lib 和 windows_sunshine 来源接线。
- 当前生产链：PrivateConfig → 当前子进程独占 stdout Scanner → Observation → ready（PID/HTTP/存活/取消）→ finish_ready → v1 offer。现有 Found 只证明最终后端，不能证明逐档模式；prepare 后缓存的 offer 也需防止重新 probe 后陈旧发布。

## 方案

1. 先核固定归档、参考源码和补丁 before/after hash，在 T 复制源码应用补丁。保留 Sunshine 原有 validate_encoder/encoder_for_config 的选择与回退；在无活动 session 的原 probe 时序内，对最终 H.264 后端串行验证 1280×720、8-bit SDR、30/60/90/120/144，复用真实设备/session/IDR 验证。30 失败阻止 Ready，高档失败不伪造支持。
2. 增加版本明确的结构化开始/tuple/结束事件，白名单字段包含轮次、最终后端、输出身份和验证阶段。实际编码会话成功创建后另发配置事件，记录实际编码目标参数和可关联身份，不能用 launch/setup 代替。
3. 新建私有 stream_modes 模块：按当前进程/integration 和严格轮次收集，完整且匹配才原子发布；开始新轮、失败、后端改变、断流/重启清除旧证据。核验冻结 v1 表示限制，采用连续通过的产品档位上限；未知硬件 false 并保留原因。
4. 生产 Ready/能力/diagnostics 接线，保留真实默认 30、端口/取消/清理/停止语义。旧补丁二进制不能提供新增高模式证据。
5. 增补 Rust parser/生命周期反例及云端 harness 可复用的证据解析、精确模式与配置检查；本机只执行 Python 文件/hash/静态/内存 mock，不运行媒体测试或编译。报告列出云端应跑命令、0 skip 要求和真实硬件缺项。
6. 核对写集、LF、静态语法、补丁可精确应用、锁引用和受保护范围；限定路径 git add / commit --only，报告完整 SHA、路径与证据等级。

## 写集与执行边界

- `W/engine/host/windows/upstream/**`。
- `W/engine/host/windows/src/{encoder,observation,process,worker,lib,config}.rs` 及新增 `stream_modes.rs`。
- `W/tests/media/windows-host/` 下精确 probe/生命周期对应测试和小型证据解析模块，排除 `test_stream_config.py`、`README.md`。
- `W/scripts/media/windows_sunshine.py` 中必要来源接线。
- 已确认 `W/third_party/media/upstreams.lock.json` 的 Sunshine package patches 与 integration_files 引用受控补丁 hash；只同步此次实际变化的相关 hash，保留全部 revision/归档 SHA/依赖版本。
- 父仓仅写本报告。351/352/357/344/主集成互斥路径、Windows README、冻结 API/ABI/media-client、Moonlight vendor、workflow 保持任务边界。
- 所有新增/编辑文件 UTF-8/LF；临时证据仅 T。本机不运行 cargo/rustfmt/Java/Gradle/Node/FFmpeg/Sunshine/Moonlight/应用/模拟器/ADB/浏览器；不推送、dispatch、取消运行或清理其他工作。

## 已实现的行为与支持层级

1. 固定 Sunshine 原 revision/归档不变；受控 package metadata 与 stdout marker 升级为 integration2。旧包在 HostPaths 拒绝，只有 Found/旧 marker 的二进制不能进入新的 Ready 或提供高档能力。
2. `probe_encoders` 原入口先 begin 清旧表；保留 `validate_encoder` 和选择/回退主体逐字节不变。缓存命中也重新逐档 probe。最终后端取自 `encoder_for_config`，以真实显示/device/session/图像转换/IDR 验证 H.264、720p、8bit SDR、30/60/90/120/144。每项测试码率8000kbps、单slice/ref；高档失败保留拒绝结果，真实30失败阻止Ready。
3. 新测试采用独立 mailbox，8次编码尝试/2秒测试帧循环/15秒档位循环；父进程保留30秒准备截止并增加轮次超时检查。驱动API阻塞仍由原停止/Job终止路径收尾。RTSP分配和probe持同一互斥锁，无活动session时才探测；中途实际DXGI输出/adapter变化整轮失败。
4. Rust整体表绑定当前子进程stdout、integration2、单调round、实际GDI输出名及adapter LUID、最终encoder/backend；只在5项齐全且end成功/30接受后发布。缺项、重复、错配、未知字段、失败、截断、超时无支持回填，完整tuple可重排，旧轮忽略。停止、stdout关闭和进程退出永久退役收集器；新进程创建新Observation。
5. 冻结v1 `CodecCapability` 只有独立上限，没有逐tuple结构；保守投影固定720p及从30起连续成立的产品档位上限。例如30/60通过、90失败、120/144通过时只发布60。RTSP再次检查本轮精确tuple；未测分辨率、率/分数率、位深/HDR/色度明确400 `OREACH STREAM MODE UNSUPPORTED`。保留硬件未知为false，并在私有表保留unknown原因。
6. `prepared()`/capabilities取当前完整表，不复用launch前缓存的高档能力；失败沿既有清理路径停止，CLIENT DISCONNECTED仍保留PeerClosed，不改批准、撤销、配对取消重启或route语义。
7. 实际异步/同步编码session的成功创建点发布独立观察：AVCodec从成功session的context读宽高/framerate/bit_rate；NVENC从成功SDK/资源创建后的init/config保存最终参数。包含目标fps及有理数、真实编码目标bitrate_bps、输出/adapter/encoder/backend、probe round和进程内单调revision。begin/failed清旧观察，configured必须匹配本轮表和revision。
8. 观察只进入WindowsHost私有diagnostics；没有更改冻结DTO/C sink ABI或UI Applied。该revision是host内部编码session代次，S1远端交易/业务streamRevision仍由主集成处理。

支持层级是 **configure_and_idr：可以请求此模式**，实际流观察为 **session_created：编码会话已采用目标参数**。本轮没有真实云端输出；静态构造的通过结果不能作为设备支持表。两层都不证明持续120/144吞吐。

## 结构化输出合同

详细白名单、失效规则与云端入口见 `W/engine/host/windows/upstream/STREAM-MODES.md`。

| 输出 | 关键字段与发布条件 |
|---|---|
| `OREACH_HOST_INTEGRATION_V2` | 当前进程stdout的准确marker；包metadata也必须integration=2 |
| `OREACH_STREAM_PROBE_V1` begin | event、round、output、count=5；此时最终后端尚未选定 |
| 同前缀 tuple | round/output/adapter/encoder/backend、width/height/fps/bit_depth/hdr、accepted/stage/bitrate_bps；accepted只在真实configure+convert+IDR及实际尺寸/率核对后成立 |
| 同前缀 end | 同轮最终身份、count、complete、baseline；全部一致才原子发布 |
| `OREACH_STREAM_CONFIG_V1` begin/failed | round、revision；清除旧流配置 |
| 同前缀 configured | round/revision/身份、width/height/fps、fps_num/fps_den、bitrate_bps、bit_depth/hdr、stage=session_created |

身份白名单限定GDI输出、LUID数值对及编码器token；其他字段是固定枚举/数值/布尔。没有PIN、令牌、凭据、证书、原始请求或内存指针。构造示例与六种后端回放保存在 `T/360-source-template-replays.json`，明确标记 `fixed_source_templates_not_hardware`。

## 来源与本机验证

- Sunshine revision：`738edb646494753fed1a4e4155389ae8e6e11fba`。
- 原归档：`R/.temp/media-plan36/Sunshine-738edb646494753fed1a4e4155389ae8e6e11fba.tar.gz`；SHA256 `c87d9ef6bf52c0948b510beed3db379d2dad7f3fcea1a4218b4b40079dfd66bb`。没有重复下载。
- 最终受控补丁 SHA256：`92a42f21b6e83b5b552e68c6c1fe3f3c95ed2bc1e5b7a1d5305a3f94ba39c6ea`。
- 最终 `patch-hashes.json` SHA256：`521004996cf661ae3a9ecaaf0bebfd41a93d49b782e26868ab9be4862e0a979c`，含17个源码路径的完整before/after摘要。
- 来源锁仅同步已有4个受控文件的5处SHA引用（patch在package.patch_series与integration_files各一处）；全部revision、归档SHA、依赖版本与基线一致。

| 验证 | 实际结果与证据 |
|---|---|
| 原始来源与只读边界 | 原参考源码187文件对归档逐字节一致；补丁涉及的全部before对原包核验。缺少的构建支持文件仅从已验证原归档补进本会话scratch副本。`T/360-source-check.json`、`360-delivery-check.json` |
| 补丁应用 | 全部17文件精确before → dry-run → apply → 精确after → 已应用重复检查通过；篡改单文件和部分应用均拒绝。无上下文unified diff由前后hash严格约束。`T/360-patch-application.txt` |
| Python精确模式/观察 | `ExactProbeTests` 9项通过，覆盖原子整轮、有洞包络、默认30失败、缺项/重复/错配/截断、旧轮、重排、旧binary/parser、配置代次、真实目标码率核对及生命周期接线。`T/360-exact-memory-tests.txt` |
| 原编码器回归 | `EncoderSelectionTests` 5项通过，保留AUTO/软件fallback配置、已知和未知硬件映射、PID/HTTP/取消/晚到退出、restart/cleanup/join静态核对。`T/360-encoder-tests.txt` |
| 新旧parser差异 | 从Git读取真正基线lib/observation源码确认旧版仅固定30且只认integration1；六种已知/未知后端的结构化source-template回放只在新合同提供相应模式，不冒充真实采集。`T/360-source-template-replays.json` |
| Rust/C++静态语法 | 16个Rust文件无语法错误；14个受补丁影响C++/header对照基线没有新增终端语法错误，上游宏语法节点按原样比对。`T/360-final-syntax.json`。未执行类型检查、链接或Rust单测 |
| 既有静态入口 | windows-host/check_static通过；engine/ci/check_static通过407文件。`T/360-host-static.json`、`360-engine-static.txt` |
| 语义与写集 | 原validate_encoder/选择主体及worker的prepare/finish_ready、授权/配对/cleanup/restart逐字节保留；22路径精确写集、源码UTF-8/LF/无BOM/尾空白、git diff --check通过。`T/360-delivery-check.json` |

新增8项Rust单测在 `tests/media/windows-host/stream_modes.rs`，以 `stream_modes::tests` 从生产私有模块接入。覆盖整轮/有洞、缺项/重复/身份/未来轮/结束重排、旧轮/重启、配置revision与实际参数、integration/stdout/任意分包、候选失败与真实故障、deadline/overflow、停止后迟到填表。当前只静态解析；云端必须执行，不能把Python模型等同Rust执行。

## 主集成应执行的云端命令与门禁

下列命令均在真正云端Windows环境执行；本任务没有推送、dispatch或联系代理。先整合提交并重新产出integration2 Sunshine，沿现有固定依赖/来源流程提供 `EXPANDED_LOCK`，安装根及client库使用同一候选SHA的产物。变量均指云端绝对路径，输出目录必须全新。

```powershell
python -B scripts/media/build.py --target windows-x64 --component sunshine --profile debug --work $SUNSHINE_WORK --output $SUNSHINE_OUTPUT --expanded-lock $EXPANDED_LOCK
cargo +1.100.1 fmt --manifest-path engine/Cargo.toml --check
cargo +1.100.1 test --manifest-path engine/Cargo.toml --locked --target x86_64-pc-windows-msvc -p oreach-host-windows
cargo +1.100.1 build --manifest-path engine/Cargo.toml --locked --target x86_64-pc-windows-msvc -p oreach-host-windows --example windows-host-harness
python -B -m unittest discover -s tests/media/windows-host -p test_exact_probe.py -v
python -B -m unittest discover -s tests/media/windows-host -p test_encoder_selection.py -v
python -B tests/media/windows-host/run_lifecycle.py --harness $HARNESS --install $INSTALL --output $LIFECYCLE_OUTPUT
python -B tests/media/windows-host/run_exact_modes.py --harness $HARNESS --install $INSTALL --library $CLIENT_LIBRARY --output $EXACT_OUTPUT
python -B tests/media/windows-host/run_protocol_os.py --harness $HARNESS --install $INSTALL --library $CLIENT_LIBRARY --window $OS_WINDOW --output $PROTOCOL_OUTPUT --seconds 30
```

- 当前media-control2的host命令仅 `--test host_lifecycle`，不会执行新增crate私有单测；主集成必须补上不带该筛选器的crate测试命令（或显式 `--lib`）。本任务没有改workflow。
- 将 `ExactProbeTests`、`EncoderSelectionTests` 及 `run_exact_modes.py` 纳入主集成必需执行名单，检查实际执行数与0 skip。新runner有8个案例：30档8000/2000/14000/20000预算及60/90/120/144各8000；成功模式必须实际配对、launch新round、真实session采用参数和访问单元；不支持档位必须真实v1校验返回Unsupported，报告result=explicitly_rejected，不能标为该档位已接受。
- 生命周期入口增加完整probe快照、新进程round=1、取消配对后新PID且无旧stream检查；保留原证书、端口占用、prepare中interrupt、意外退出、父进程crash/Job回收。默认30媒体、OS输入及327/330无B帧/ref1、351客户端AUTO/软件fallback仍按既有云端回归执行。
- `engine/host/windows/README.md:38` 仍有integration=1旧文案，属351独占未编辑；主集成整合时与本报告/STREAM-MODES同步。351客户端配置/装配、本报告列出的其他互斥路径均未触碰。
- 真实Windows C++/Rust类型、链接、运行参数、真实GPU后端与fallback仍待云端。持续120/144另需350第10节约定的云GPU/WDDM/driver、可捕获高刷新显示、同会话host/client实际后端及逐帧/时钟/呈现证据；hosted软件或probe通过不能关闭该验收。

## 最终提交与修改路径

- 完整SHA：`fdd969fd1b8fb939e880f4d1331c94692797a4bb`。
- 标题：`feat: 增加 Windows 精确流模式探测与编码配置观察`，详细专业中文正文已写入提交。
- 分支：`codex/windows-exact-stream-probe`；父提交：`14ef45d243fbdf4d917b4fb3f9054be7ebc6e9f4`。
- 使用明确22路径 `git add` / `git commit --only`；提交1492行新增、410行删除，提交后指定工作树和暂存区干净。没有推送或合并主工作树。`T/360-final-commit.json`。
- 父仓仅写本报告，供主集成收录；没有把其他任务改动或子模块指针纳入提交。

修改路径（均相对W）：

- `engine/host/windows/src/config.rs`
- `engine/host/windows/src/encoder.rs`
- `engine/host/windows/src/lib.rs`
- `engine/host/windows/src/observation.rs`
- `engine/host/windows/src/process.rs`
- `engine/host/windows/src/stream_modes.rs`
- `engine/host/windows/src/worker.rs`
- `engine/host/windows/upstream/0001-oreach-controlled-host.patch`
- `engine/host/windows/upstream/NOTICE.md`
- `engine/host/windows/upstream/STREAM-MODES.md`
- `engine/host/windows/upstream/apply_patch.py`
- `engine/host/windows/upstream/patch-hashes.json`
- `engine/host/windows/upstream/stage.py`
- `scripts/media/windows_sunshine.py`
- `tests/media/windows-host/host_harness.rs`
- `tests/media/windows-host/run_exact_modes.py`
- `tests/media/windows-host/run_lifecycle.py`
- `tests/media/windows-host/stream_modes.rs`
- `tests/media/windows-host/stream_probe_evidence.py`
- `tests/media/windows-host/test_encoder_selection.py`
- `tests/media/windows-host/test_exact_probe.py`
- `third_party/media/upstreams.lock.json`

交付状态：授权范围源码、静态/文件/mock验证、限定提交和本报告完成。真实云端编译/会话与持续120/144FPS仍待上述分层验收。
