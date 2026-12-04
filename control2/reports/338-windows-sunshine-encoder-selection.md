# 338：Windows Sunshine 自动编码器选择与准确能力声明

## 修改前记录

- 执行者及独占 owner：本任务会话 `codex-6b158180`。不派生或联系代理。
- 父仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)` 只读。
- 来源：Oreach 当前 `dev`，基线 HEAD `016859b539d1a9b3bbb8fabfe61d21a0cf96ee85`。
- 指定工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-338-windows-encoding`；分支 `codex/windows-sunshine-encoder-selection`。
- 创建后工作树与暂存区干净，`git diff --check` 通过；既有目标文件 index/worktree 均为 LF，无 CRLF 转换问题。
- 已完整读取任务、CLOUD-ONLY、交接文档冻结 ABI 边界、327/330 报告，并确认最新 STATE。当前源码调用链：`WindowsHost::prepare` → `Worker::prepare` → `PrivateConfig::create` → `SunshineProcess::spawn`（每进程新建 Observation）→ `Scanner::feed` → `SunshineProcess::ready` → `Worker::finish_ready` → `codec` → `HostPrepared.offer.codecs`。取消配对经 `restart` 停旧进程、创建新 Observation、重新 `finish_ready`。

## 固定上游证据与结论

固定 Sunshine 为 `738edb646494753fed1a4e4155389ae8e6e11fba`。本机已有归档与 `third_party/media/upstreams.lock.json` 中 SHA256 `c87d9ef6bf52c0948b510beed3db379d2dad7f3fcea1a4218b4b40079dfd66bb` 一致；只将源码复制到当前会话 scratch 阅读，不运行上游。

- `src/config.cpp:779/1772`：encoder 默认空，配置项仅在提供时覆盖。`docs/configuration.md:2464–2513` 说明默认使用第一个可用编码器。正式配置应省略 encoder 项，不能填写未经上游定义的 auto 名称。
- `src/video.cpp:1603–1622`：Windows 顺序 NVENC、QuickSync、AMDVCE、MediaFoundation、software。`3794–3822` 在 validate_encoder 成功后设置 chosen_encoder 和每 codec 的实际后端；失败继续尝试，软件是最后回退。
- `3416–3467/3321–3370`：probe 创建实际编码设备、编码会话、转换图像、编码 IDR 并校验输出；`Trying encoder` 与 `Creating encoder` 都可能出现在失败的候选探测中。
- `3865–3876`：`Found H.264 encoder` 唯一输出点直接读取 `*chosen_encoder`，是本版本最终选中的 H.264 后端，不是多个候选发现。`encoder_for_config:1687–1691` 与 `capture:3271–3281` 消费该已选后端。
- Windows H.264 配对：`h264_nvenc [nvenc]`（824–865）、`h264_qsv [quicksync]`（977–1082）、`h264_amf [amdvce]`（1112–1217）、`h264_mf [mediafoundation]`（1228–1287，H.264 显式 hw_encoding=1）、`libx264 [software]`（1294–1362）。仅已核实完整名称组合映射硬件属性；未知实现保留名称及未知状态，冻结 bool 字段发布 false。
- `src/logging.cpp:173–189`：上游日志通过 stdout 并逐条 flush。固定 controlled-host patch 在 main 启动时输出 `OREACH_HOST_INTEGRATION_V1`，没有新增 selected 事件；现有 Found 日志足够证明选择，无需变更补丁或 integration=1。
- `src/main.cpp:465–497`：探测失败后仍会启动 HTTP，所以 serverinfo 可用不能代替 probe 成功。必须保留真实探测失败、端口所属 PID、serverinfo、进程存活和取消门槛。
- 327/330 确认当前 Sunshine no-B/ref1 与固定 Moonlight 低延迟合同。本任务继续发布 H.264、1280×720、30 FPS、8-bit SDR；本次选择变更不构成 120 FPS 设备验收。

## 实施方案与精确独占写集

1. 省略强制 `encoder = software`，保留软件 ultrafast/zerolatency 配置和既有采集、网络及协商设置。
2. 增加内部 SelectedEncoder 值，仅由当前子进程 stdout 的最终 Found 事件建立，区分硬件、软件、未知；让 Ready 返回同一证据并生成准确 implementation/hardware。
3. 提取 Observation 的 Ready 证据检查，保持端口/最终探测失败优先。serverinfo 后再次检查取消、存活及最新探测状态，避免在 I/O 等待期间出现失败仍返回旧快照。
4. 添加针对实际上游日志语义的 Rust 测试和 Python 静态/内存回归；临时 Python 脚本独立验证归档、日志格式/时序、候选与最终选择、失败及取消清理调用链。
5. 按精确路径 `git commit --only`，交付干净指定工作树、SHA、完整报告与云端待验项。

精确写集（相对 Oreach 工作树）：

- `engine/host/windows/src/config.rs`
- `engine/host/windows/src/lib.rs`
- `engine/host/windows/src/process.rs`
- `engine/host/windows/src/observation.rs`
- `engine/host/windows/src/worker.rs`
- `engine/host/windows/src/encoder.rs`（新增内部证据类型及针对性测试）
- `tests/media/windows-host/test_encoder_selection.py`（新增 Python 静态/内存回归）
- `tests/media/windows-host/README.md`

父仓只写本报告。临时脚本及检查结果写 `C:/Users/HEI/.fastctx/world/conversations/codex-6b158180/scratch/`。其他文件只读，包括冻结 ABI、vendor/上游补丁与锁、workflow、客户端、capture/input/audio、VDD、329/337 网络测试。crate 顶层 README 不在独占写集，本次以 tests README 和本报告记录更新后的合同，交由主代理后续同步旧软件专用描述。

## 执行边界

遵守 CLOUD-ONLY：本机仅源码/文档编辑、Git、Python 文件/归档/hash/静态/内存 mock。不运行 Rust/Cargo/rustfmt、编译器、Sunshine/Moonlight、媒体或应用；不推送、dispatch、deploy，不 clean/reset --hard/rm -rf。真实构建、编码和 Windows 生命周期验收由主代理在云端执行。

## 已实现的行为

- `config.rs` 仅移除强制 encoder 配置，交给固定上游自动探测；软件 ultrafast/zerolatency、HEVC/AV1 禁用及 720p 上限保留。
- 新增内部 `SelectedEncoder`，只接受格式完整、长度受限的最终 H.264 实现名；对四种固定硬件组合、libx264 软件组合及未知组合分别记录 Some(true)、Some(false)、None。implementation 原样传播，不使用 GPU 名称推断。
- `observation.rs` 只从当前子进程 stdout 接受 integration 和最终 H.264 Found；候选 Trying/Creating、其他 codec Found 不构成选择证据。未知实现留下明确诊断。最终采集/编码失败和端口失败保持优先且不可被后续 Found 覆盖。
- `process.rs` 删除“非 software 一律拒绝”，让 Ready 返回上述证据类型；保留 30 秒截止、取消、进程、四路 TCP/PID 和 serverinfo 检查，并在 serverinfo 返回后再次检查取消、存活与最新错误。没有扩大错误吞掉范围。
- `lib.rs` 由 Ready 的证据生成 implementation/hardware，未知硬件属性通过冻结 bool 发布 false；分辨率/帧率/位深/HDR 维持原合同。`worker.rs` 的脱敏诊断额外输出 encoder_hardware（true/false/null），原 encoder 字符串字段保持兼容。
- 原 prepare/finish_ready、配对取消/restart、cleanup、租约、PIN/stop/Drop、证书和临时文件清理逻辑保持原样，并按字节复核。新进程始终创建新 Observation，旧进程选择不会复用。

## 已完成的本机验证

证据根目录：`C:/Users/HEI/.fastctx/world/conversations/codex-6b158180/scratch/`。

| 项目 | 结果与文件 |
| --- | --- |
| 固定上游归档及源文件 | 归档 SHA256 与锁一致；6 个引用源码/文档逐字节对应归档；两个固定补丁哈希一致。`338-upstream-source.json`、`338-contract-evidence.json` |
| 上游自动选择与日志时序 | `338-verify-contract.py` 独立读取默认值、Windows 顺序、probe 编码 IDR、唯一 Found 输出点与 chosen_encoder/实际消费后端、stdout flush、probe 失败仍可启动 HTTP 的调用顺序 |
| 来源明确的日志样本 | 依据固定源码日志模板构造四种硬件最终选择、软件最终回退、全部失败及两种未知实现的内存时序。样本在 `338-contract-evidence.json`，标记为 source_templates，未冒充真实机器采集或硬件验收 |
| Python 合同回归 | `test_encoder_selection.py` 8 项通过；覆盖候选不能 Ready、硬件/软件/未知映射、integration/stdout、终态失败、PID/HTTP/取消/退出、重启清理、正式 offer 和诊断接线。输出 `338-memory-tests.txt` |
| 内存源码反例 | 10 类全部拒绝：恢复强制软件、未知冒充硬编、软件冒充硬编、FPS 改 120、候选冒充选择、丢 integration、丢终态失败门槛、丢 HTTP 后复查、复用进程探测、跳过 cleanup stop。工作树未写入这些变体 |
| Rust 静态语法 | 6 个改动 Rust 文件全部通过 tree-sitter；完整 crate 12 个 Rust 文件亦完成一次语法检查。Python AST、UTF-8/LF、无 BOM/尾空白通过；不是 Rust 类型/链接验证 |
| 现有静态入口 | `tests/media/windows-host/check_static.py` 通过；`engine/ci/check_static.py` 404 文件通过。输出 `338-host-static.json`、`338-engine-static.txt` |
| 独占范围和生命周期 | `338-final-static.py`/`338-final-static.json` 确认精确 8 文件写集、受保护路径无差异；worker 的 HostBackend/Worker 全部逻辑、process 的 PIN/stop/Drop、config 的指纹/清理相对基线逐字节相同 |

新增 6 项有意义的 Rust 单测：最终候选/软件回退、任意分包与 stdout/integration、未知实现、最终失败与新进程证据、完整已知组合和既有协商上限、无效名称。保留原 2 项 Scanner 测试。本机未执行这些 Rust 单测、Cargo 或 rustfmt；云端命令见下节。

已人工复核 SelectedEncoder 到 CodecCapability 的类型调用链、诊断借用、两次 Ready 错误检查的锁释放顺序和 serverinfo 等待，未发现需要进一步修改的实际问题。配置更改只删除固定 encoder 行，未引入自研编码逻辑。

## 云端待验与交接

主代理整合此提交后，在真正云端环境执行，当前任务不推送或 dispatch：

1. 云端先执行既有 Rust 格式检查，再进行 Windows 类型/链接和 crate 单测：`cargo test --manifest-path engine/Cargo.toml -p oreach-host-windows --target x86_64-pc-windows-msvc`；按现有流程构建 `windows-host-harness`。
2. 用固定受控 Sunshine 包运行既有 `run_lifecycle.py`，覆盖启动/重启、持久证书、取消配对、启动中 interrupt、端口冲突、子进程退出和父进程退出后的 Job 清理。无硬件环境应以真实 libx264 probe 成功进入软件 Ready；无显示或全部编码失败仍拒绝。
3. 在确有可用 GPU 的云端 Windows 交互环境，核对最终 Found、snapshot.encoder/encoder_hardware、HostPrepared.offer.codecs 三者一致。缺硬件环境不能把软件 hosted 成功算作硬件验收。launch/resume 会按上游需要再次 probe；实际播放证据需同时保留本次最终后端信息，Ready 只描述其完成时的真实探测结果。
4. 保留既有 720p30 H.264 SDR 端到端及 327/330 no-B/ref1 低延迟验收。120 FPS 还需要双方配置、真实能力和硬件/呈现性能证据，本次未完成也未宣称完成。
5. `engine/host/windows/README.md:3/49/51` 留有原软件专用文案，位于本任务独占写集外；主代理可同步为本报告/tests README 的自动选择合同。

固定集成边界未阻断此次实现：integration=1 与最终 Found 已足以证明 probe 选择，无需新增 vendor 事件或修改冻结 ABI。

## 最终提交

- 提交：`4581c06d499a1b83cceef608ecc66cfe0223b4ae`。
- 标题：`fix: 自动选择 Windows 编码器并准确发布能力`；详细正文包括根因、上游依据、实现、验证和云端待验。
- 分支：`codex/windows-sunshine-encoder-selection`；父提交：`016859b539d1a9b3bbb8fabfe61d21a0cf96ee85`。
- `git commit --only` 精确提交上列 8 文件，共 496 行新增、46 行删除。提交后指定工作树及暂存区干净，提交文件与验证记录 SHA256 一致；最终状态见 scratch 的 `338-final-state.json`。
- 父仓报告位于 `control2/reports/338-windows-sunshine-encoder-selection.md`，供主代理收录。本任务未修改 Oreach 主工作树源码，也未合并、推送或 dispatch。

交付状态：源码实现、允许范围验证、精确提交和报告完成。新增 Rust 单测及真实 Windows 构建/编码/生命周期仍待云端；120 FPS 未完成。
