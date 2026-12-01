# 396：Windows 同批准流切换实施

## 修改前方案、owner、基线、写集与 LF

- owner：本会话 `codex-69b244ce`；独立执行，不派生或联系其他代理。
- R：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；O：`R/Chenova-Oreach`；P：`C:/Users/HEI/Desktop/MoFo-Remote(3)`只读。
- CONTRACT_SHA：`dc900a0e5c7e79733f580f946cfe52a2ec3be6d4`。独占树 W：`R/.temp/agent-worktrees/oreach-396-stream-change`；分支 `codex/windows-current-stream-change`。
- scratch T：`C:/Users/HEI/.fastctx/world/conversations/codex-69b244ce/scratch`。父仓只写本报告，不提交父仓。
- 已全文读任务396（含父集成执行补充）、413/415、406/407/408/410最终报告、stream-change-v2设计、394/351/360/379报告、CLOUD-ONLY、384任务及350报告第5–8节。压缩后重读任务396。
- 主仓开始 HEAD 与固定合同一致，工作区干净，`git diff --check`通过，`core.autocrlf=false`，允许修改的既有文件 index/worktree 均 LF。新增/修改保持 UTF-8/LF，不做无关行尾转换。
- 已核对真实 Rust C0：强类型 StreamRequestId、HostQuiescent::after_join、RouteQuiescent::consume_for、ObservationTicket::reserved；共享 Kotlin owner.bindCurrentOptions 与默认 Unsupported controller 已存在。以源码为准。
- 本机只 Git、文件/归档/hash、Python 静态/mock；编译、Cargo/rustfmt、Kotlin/C++及全部应用/媒体运行留真正云端。不 push/dispatch/cancel，不 clean/reset --hard/rm -rf。

实施顺序：

1. 从固定完整合同建立指定独占树；继续核实 host worker/process/scanner、client factory/native getter、平台生命周期与固定 Sunshine 归档。scratch 复现基线 disconnect 永久退役、重复配对拒绝、配置日志缺session关联、旧owner回调认领条件。
2. W1：同 WindowsHost worker 串行实现 HostStreamControl；受控 Sunshine integration3 以410修后补丁 SHA256 `e18dac03616342a55b98ee6ba817469ce625b0649fa065d8698f2044dc50c518` 为起点，固定归档738edb6，只在T解包/应用补丁。私有pipe与PIN stdin分离，绑定child PID/Job及当前用户；session ledger关联真实paired identity/app/launch/permit，join及slot移除后才能生成证明；配置回执复用成功encoder真实字段。只消费有界窗口内匹配旧serial的断开，其余错误、EOF/退出仍全停。
3. W2：保留407 native输出算法、JSON及恢复/帧身份；Rust factory实现一次性预约→精确owner绑定与私有getter读取，read/close串行，旧owner成功destroy/释放pin后才解除活动登记。若原native确需修复，先在本报告补复现实证。
4. W3：Windows平台仅委托同共享owner/controller，保存真实初次完整options、从v2状态绑定可信revision、stop先retire；Surface/target/全屏/当前音量持续。公共controller/输入barrier和运行装配交父I1。增加真实云端双切runner与严格证据验证、必要Rust/Kotlin测试源码，保留现有场景。
5. 定向Python静态/mock、补丁完整应用与before/after hash验证、源码语法/写集/LF审查。按W1/W2/W3精确小提交，报告完整SHA、来源hash及父集成构建/测试/FFI装配delta；模型结果与云端待验分列。

精确允许写集（相对W，实际按需要收敛）：

- `engine/host/windows/src/{worker,observation,stream_modes,process,config,lib}.rs`及新`stream_change.rs`。
- `engine/host/windows/upstream/{0001-oreach-controlled-host.patch,patch-hashes.json,apply_patch.py,stage.py,NOTICE.md,STREAM-MODES.md}`。
- `engine/client/windows/src/{lib,native,sink}.rs`及新`stream_observation.rs`。407原生文件以只读消费为主；有实证时才动任务396所列native精确名单。
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/{WindowsMediaPlatformPort,WindowsStreamConfiguration,SharedMediaBackend}.kt`及新`WindowsCurrentStreamConfiguration.kt`；同包test新增`WindowsCurrentStreamConfigurationTest.kt`。
- 新`tests/media/windows-host/{stream_change.rs,run_stream_change.py,stream_change_evidence.py,test_stream_change_evidence.py}`及既有`host_harness.rs`；既有407 `tests/media/windows-client/stream_observation.cpp`按必要消费保留。

公共core/media-api/media-transport/media-client/共享app/FFI、来源锁/catalog、workflow与构建注册只读；准确delta交父集成。实际同批准联验依赖395 RUNTIME_SHA、Ornova profile及父I1/I2装配，不能据Python结果宣称媒体通过。


## 实施结果与实际边界

W1/W2/W3的限定源码、测试源码及真正云端runner已实现，提交见末尾。当前固定合同仍只有默认Unsupported controller；公共运行装配、输入队列barrier和同候选云端编译/媒体待父集成完成。本任务没有用Python结果代替C++/Rust/Kotlin或真实媒体通过。

### W1：同进程主机生命周期

- 同一WindowsHost worker实现HostStreamControl，独立Prepare/Drain/Abort/Finish命令；原配对Arm/Pin/Completed及配对失败restart继续原入口。增加同签名的v1固有prepare转发，避免同时导入两trait时破坏既有具体WindowsHost调用。
- prepare验证当前lease/route、完整精确tuple、当前host serial与实际编码观察，先在原Observation登记20秒ExpectedDisconnect，再向本机pipe发送arm。prepare不停止旧流；commit/drain转为40秒平台窗口，公共manager仍须执行整笔60秒总截止。
- integration3私有命名管道与PIN stdin分开，随机实例、当前用户DACL、禁止远程/继承；服务器PID和创建时已加入独占Job的实际child PID双向核验。initialize在初次offer发布前绑定原session/generation/wire ID。integration2仍可普通启动，缺管道握手不宣告支持。
- 受控源码在HTTPS认证后的launch.id/client_cert/unique_id/真实appid与一次性permit关联；ANNOUNCE匹配原音频布局/包长和本轮tuple/预算后分配新serial。配对缓存核验及新的公共client.restart归412，不重走PIN。
- drain_arm由原RTSP owner消费，进入drain前释放ledger锁；复用原stop/join/input::reset，slot擦除后才发布joined。Rust同时等待pipe joined_and_armed与匹配旧serial的stdout joined，才创建HostQuiescent::after_join。
- 明确的ExpectedDisconnect只清旧流观察并保留collector，窗口外/错serial/超时/EOF/退出/真实失败仍永久退休并走完整Stop。断开后到下一probe begin之间的迟到V1 configured不能污染collector；真实failed仍处理。
- 新配置沿真实channel_data的serial转发360的AVCodec/NVENC成功session值，原始RTSP网络预算在归一前保存，encoder目标单独保存；实际字段不从请求回填。410的std::string(encoder.name)保留。原probe_encoders/probe_stream_modes/observe_encode_session/validate_config/make_encode_session主体逐字节不变。
- 私有pipe command/reply写oreach-stream-events.jsonl；stdout白名单session原行写oreach-stream-stdout.log并flush。两者不含PIN/证书/管道名称，普通Stop删除；云端先保存再停止。原直连live没有父进程接线文件时继续普通生命周期。

### W2：预约与407观察消费

- WindowsSinkFactory消费已有可选oreach_windows_sinks_observation_v2；407的所有native文件和测试C++完全不改。
- 与真实factory共用的registry登记StreamKey→单调预约→单次create的精确owner；没有getter则supported=false。read和close在同一owner状态锁下串行，核完整native_context/owner/decoder_serial、真实尺寸及同帧/PTS；frame_index=0和完整u64 PTS保留。
- old sink必须由原公共client.stop执行stop/cleanup，再destroy并成功释放额外pin，活动登记才移除。失败保留登记；旧ticket不可再次认领新owner，retire要求实际owner已回收。父manager须先retire旧ticket，再arm下一轮，初次revision1也必须在create前arm。
- 同一媒体上下文的当前音量保存在factory登记表，新sink恢复该值；初次仍取原initial_audio_volume=0，下一批准的不同完整context重新初始化。AUTO、软件fallback、native_input=false和冻结C事件/统计布局保持。

### W3：平台委托与云端入口

- WindowsCurrentStreamConfiguration持有原owner的共享controller；StateFlow只有一个，失效target仍委托原owner返回明确Unsupported。真实初次完整options从原启动JSON保存，在初次实际呈现后读取v2 status的可信revision1，再attachCurrent/bindCurrentOptions。
- interrupt/stopNative在实际取消前retireCurrent并取消初次读取任务；迟到状态不能重挂。原Surface/HWND、音量、全屏及interrupt→stop→release链保持。默认Unsupported不进入媒体通用Stop。
- 新WindowsCurrentStreamConfigurationTest含6项普通JUnit源码；同文件独立WindowsCurrentStreamCloud.main由新runner显式执行，不改旧双机用例，也不把它计为普通JUnit通过。
- run_stream_change.py在真正GitHub hosted Windows检查固定合同、RUNTIME_SHA祖先、Ornova真实pin、同候选producer，使用两台Engine及原真实Surface做720p30/8000→14000→8000。保存初始status/snapshot、两轮原始status、实际host/decoder/同帧回执、Surface/HWND/route/应用身份、音量/全屏、ReleaseAll、后续声音/呈现增长与完整Stop。
- verify阶段同时核两端runner/二进制/原始文件摘要、同批准双切、pipe initialize/arm/drain/finish、slot joined后新allocated/configured及实际参数。原始认证control reader的result_ack JSONL为必需的--ack-log输入；缺ACK直接失败，不从Applied或本机finish合成ACK。该原始wire采集须由395随RUNTIME提供。
- host_harness追加异步stream_prepare/drain/abort/finish和只读stream_observe，允许云端在等待commit期间插入原interrupt/revoke；旧命令全部保留。

## 复审发现及父I1必须完成的原生输入队列接线

已读实际DesktopInputMapper.kt及DesktopInputQueue.kt：Mapper的enqueue先把JsonObject放入Queue；Queue.kt:19、25–57只存JsonObject，在独立IO worker稍后才调用平台send。由于同批准MediaTarget不变，在send回调才capture当前epoch会把暂停前的排队输入重新认作恢复后的输入。这是现有队列时序的实证，不是跨线程假设。

T/396-input-queue-model.py按该源码顺序重放：enqueue(epoch0)→pause(epoch1)→resume→send时capture(epoch1)，旧事件被接受；入队时捕获epoch0则正确拒绝。为避免把迟取token的半接线交给I1，本提交保持原Surface发送回调；C0仍默认Unsupported。

父I1启用canChangeCurrent前，需明确收以下准确路径的owner并连到同一controller.inputBarrier：

1. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaSurface.kt`：从平台传入同一可选barrier，随实际target传给原生窗口mapper；保持既有调用的默认null兼容。
2. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopInputMapper.kt`：向唯一DesktopInputQueue传递该barrier，不新建第二个闸门。
3. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopInputQueue.kt`：在enqueue保存原target/epoch token；drain不得混合不同epoch，真正请求前通过同barrier.send复核。内部ReleaseAll及普通Stop/drainAndRelease保留。不能在外层send再嵌套同一Mutex。
4. 本提交的`WindowsMediaPlatformPort.kt`只追加上述参数传递；共享UiInputSender/MediaStore等仍由原父I1负责。补充“暂停穿过在途发送/旧排队批次/停止”的真实Kotlin回归后再开放。

上述三份队列/Surface文件不在396写集，保持只读；没有联系或派发其owner。

## 验证结果

| 检查 | 实际结果 |
|---|---|
| 基线四个实施阻断条件 | T/396-baseline.py固定读取dc900a0 Git对象，4个源码绑定模型通过；断开永久退役、重复pair提示拒绝、配置缺session维度、旧回调重贴最新revision风险 |
| 新证据验证器 | 20项Python测试通过，0失败/skip；缺actual、旧owner/serial、错帧/crop、Stop/Pending冒充Applied、route/Surface/批准更换、缺joined/finish/独立ACK、初始预算/pipe身份、声音/ReleaseAll/Stop、不同候选二进制均拒绝 |
| 既有精确模式 | test_exact_probe.py 10/10通过 |
| 既有编码选择/生命周期静态 | test_encoder_selection.py 5/5通过 |
| 407观察Python回归 | test_stream_observation.py 15/15通过 |
| 379实际配置来源Python回归 | test_mode_probe.py 16/16通过 |
| 原S0源码入口 | test_stream_config.py原样6/8通过，2条断言仍固定旧owner返回及旧单行present文本；原文件未改 |
| S0精确迁移投影 | T/396-parent-s0-check.patch仅在内存应用后8/8通过；不是原入口全绿 |
| patch与stage | 21个受控文件before→dry-run不变→apply→after→重复check/apply通过；篡改/部分应用拒绝；stage只用不可执行文本夹具核integration3/hash |
| 静态语法与文件 | 新/改Rust/Kotlin及新C++模块tree-sitter无语法错误；host静态入口与engine静态427文件通过；UTF-8/LF、无BOM、diff --check通过 |
| Rust/Kotlin新测试源码 | host私有8项、client factory私有4项、desktop JUnit6项；正式desktop源码发现总86项。未在本机编译/执行 |
| 受保护边界 | core/media-api/media-client/media-transport/FFI/共享app/native407/vendor/公共lock/catalog/workflow相对dc900a0无diff |

定向Python回归合计66项通过，原S0文本门禁的2项迁移独立列出。新Rust/Kotlin/C++的类型检查、链接、rustfmt以及真实pipe/媒体/设备行为需真正云端执行。

## 父集成精确delta与云端顺序

1. 先收396三笔提交并合395/411/412的运行实现。`dc900a0`中的MediaAdapters尚无运行中的四适配器字段，engine/Cargo.toml仍pin旧Ornova `1c2c613f3a61eea277e22368598407875ee8a011`；不得据C0类型存在启用S1。父集成将实际RUNTIME与Ornova profile固定为完整SHA并回填lock。
2. `engine/ffi/src/assembly/windows.rs`现new()的host/client/factory须分别以同一Arc装到HostStreamControl/ClientStreamControl/ClientStreamObservation；install_proxy()绑定实际同一proxy的RouteStreamControl。Tailnet分支创建新host时，同步替换host_stream为该同一Arc，不能继续引用base里的另一个host。MediaAdapters的具体新字段由395实际提交决定，不在396虚构字段。WindowsSinkFactory构造字段保持不变，无新增C导出/客户端CMake delta。
3. `scripts/media/windows_sunshine.py:107`的controlled_host_integration由2改3。受控CMake源列表已在补丁中加入oreach_stream_change.cpp；无需另改本仓生产CMake。公共lock的4处实际SHA引用见下方及T/396-parent-lock-delta.json；整合所有平台后由父集成按实际锁重新生成catalog。
4. 原`tests/media/windows-host/test_stream_config.py`仅收T/396-parent-s0-check.patch两处语义等价的定位迁移。保留其余6项和原模式/配对/清理门槛。
5. 真正Windows云端运行host/client crate的`--lib`以执行新增8+4项；原仅--test host_lifecycle不会覆盖这些私有测试。保留host_lifecycle/native_loading以及407已登记renderer_smoke观察场景。
6. `scripts/release_media/windows_platform_tests.py`必需类加入WindowsCurrentStreamConfigurationTest的6个当前源码方法，普通:desktopApp:test实际执行当前86项、0额外skip；原双机条件场景沿原规则独立。`tests/media/app/windows/run_cloud.py`的unit过滤名单追加该类。
7. 新run_stream_change.py run分别在两台真实云端执行，source/producer/运行pin一致；395从该client唯一认证reader保存本次原始v2 result_ack JSONL，再用verify --client <client证据> --host <host证据> --ack-log <原始ACK文件> --source-sha <候选SHA> --output <gate.json>验收。I1须先关闭上节原生输入队列接线，不能把没有入队barrier的双切作为完整UI验收。
8. 保留原run_lifecycle/run_exact_modes/run_protocol_os、正式Windows live的默认30/8000、AUTO软件fallback、声音、输入ReleaseAll、两轮新批准和端口/PID/句柄回收门槛；非默认FPS及持续120/144继续按实际硬件分层验收。

对应命令只用于真正云端：

```text
cargo +1.100.1 fmt --manifest-path engine/Cargo.toml --check
cargo +1.100.1 test --manifest-path engine/Cargo.toml --locked --target x86_64-pc-windows-msvc -p oreach-host-windows --lib --test host_lifecycle
cargo +1.100.1 test --manifest-path engine/Cargo.toml --locked --target x86_64-pc-windows-msvc -p oreach-windows-media --lib --test native_loading
./gradlew :desktopApp:test
python -B tests/media/windows-host/test_stream_change_evidence.py
```

`run_stream_change.py run --help`列出同源producer、安装目录、独占交换目录、RUNTIME_SHA及Ornova profile所需参数；该命令内置本机拒绝，只有真正云端才能构建/运行新的main。

## 来源摘要与精确写集

Sunshine归档仍为738edb6，SHA256 `c87d9ef6bf52c0948b510beed3db379d2dad7f3fcea1a4218b4b40079dfd66bb`。受控文件从17增为21；相对integration2只有9个文件改变，其余12个after保持。全部21项before/after在提交的patch-hashes.json中，410修后补丁是本轮唯一起点。

| 路径 | dc900a0前值 SHA256 | integration3交付 SHA256 |
|---|---|---|
| `engine/host/windows/upstream/0001-oreach-controlled-host.patch` | `e18dac03616342a55b98ee6ba817469ce625b0649fa065d8698f2044dc50c518` | `ec90a93fd0c9b9631e30dbf4deae8d6da785f097cb1dcb5e2b1c93ef06697582` |
| `engine/host/windows/upstream/patch-hashes.json` | `0d2c039897bdf10d8bad001176787c143e090d34a22a604f6508d27e7d6e8688` | `42ebcbe701e569cc3c83d06f908424e2ef53e0f81e919545610997c5ddd9ca45` |
| `engine/host/windows/upstream/stage.py` | `608787233220df496b8edcf121037c32045f864a9f8a25a06a3318e2c319fea9` | `8c9f9e463edc77baa281390d6476d9abb53bc82cf9ee33cf403919c203ba7122` |
| `engine/host/windows/upstream/apply_patch.py` | `1e63783b6d309fab17b89de7089f8062bb6bfd0d32b9502092a30a0014374a76` | `1e63783b6d309fab17b89de7089f8062bb6bfd0d32b9502092a30a0014374a76` |
| `engine/host/windows/upstream/NOTICE.md` | `f32d0a70d108a32b832bd069c114d6694d0c12a1a1a47271fea05e8565c36219` | `9e8684d98a2aca701e2ccae0803615153c7571c2a1f7901fee090573363475a1` |
| `engine/host/windows/upstream/STREAM-MODES.md` | `efb33bb0723556c9dfcd430c3ac6720bf902865f3056dedc3e45328184bcb36d` | `ae0a043aecd6843ab130e1496c525a7f56504bed26e8b6cf15ab2f923576b440` |

公共lock只需以下4处替换（每处带原值test；原文件保持只读）：

```json
[
  {
    "op": "test",
    "path": "/packages/0/patch_series/1/sha256",
    "value": "e18dac03616342a55b98ee6ba817469ce625b0649fa065d8698f2044dc50c518"
  },
  {
    "op": "replace",
    "path": "/packages/0/patch_series/1/sha256",
    "value": "ec90a93fd0c9b9631e30dbf4deae8d6da785f097cb1dcb5e2b1c93ef06697582"
  },
  {
    "op": "test",
    "path": "/integration_files/1/sha256",
    "value": "0d2c039897bdf10d8bad001176787c143e090d34a22a604f6508d27e7d6e8688"
  },
  {
    "op": "replace",
    "path": "/integration_files/1/sha256",
    "value": "42ebcbe701e569cc3c83d06f908424e2ef53e0f81e919545610997c5ddd9ca45"
  },
  {
    "op": "test",
    "path": "/integration_files/2/sha256",
    "value": "608787233220df496b8edcf121037c32045f864a9f8a25a06a3318e2c319fea9"
  },
  {
    "op": "replace",
    "path": "/integration_files/2/sha256",
    "value": "8c9f9e463edc77baa281390d6476d9abb53bc82cf9ee33cf403919c203ba7122"
  },
  {
    "op": "test",
    "path": "/integration_files/3/sha256",
    "value": "e18dac03616342a55b98ee6ba817469ce625b0649fa065d8698f2044dc50c518"
  },
  {
    "op": "replace",
    "path": "/integration_files/3/sha256",
    "value": "ec90a93fd0c9b9631e30dbf4deae8d6da785f097cb1dcb5e2b1c93ef06697582"
  }
]
```

实际25路径（相对W）：

- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsCurrentStreamConfiguration.kt`
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsMediaPlatformPort.kt`
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamConfiguration.kt`
- `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsCurrentStreamConfigurationTest.kt`
- `engine/client/windows/src/lib.rs`
- `engine/client/windows/src/native.rs`
- `engine/client/windows/src/sink.rs`
- `engine/client/windows/src/stream_observation.rs`
- `engine/host/windows/src/config.rs`
- `engine/host/windows/src/lib.rs`
- `engine/host/windows/src/observation.rs`
- `engine/host/windows/src/process.rs`
- `engine/host/windows/src/stream_change.rs`
- `engine/host/windows/src/stream_modes.rs`
- `engine/host/windows/src/worker.rs`
- `engine/host/windows/upstream/0001-oreach-controlled-host.patch`
- `engine/host/windows/upstream/NOTICE.md`
- `engine/host/windows/upstream/STREAM-MODES.md`
- `engine/host/windows/upstream/patch-hashes.json`
- `engine/host/windows/upstream/stage.py`
- `tests/media/windows-host/host_harness.rs`
- `tests/media/windows-host/run_stream_change.py`
- `tests/media/windows-host/stream_change.rs`
- `tests/media/windows-host/stream_change_evidence.py`
- `tests/media/windows-host/test_stream_change_evidence.py`


临时证据均在T：396-source-baseline.json、396-baseline.py/json、396-patch-check.py/json、396-integration3-delta.json、396-parent-hashes.json、396-parent-lock-delta.json、396-syntax.py/json、396-review.py/json、396-s0-projection.log、396-parent-s0-check.patch、396-input-queue-model.py/json、396-evidence-final.log及各既有回归原始日志。临时stage中的.exe是静态文本夹具，没有启动。

## 未关闭的集成与运行阻断

- 395 RUNTIME、411 route、412 cached restart、Ornova profile/pin、父FFI四适配器及I1 controller/input barrier尚待合到同一候选；原生窗口队列需上述准确三路径扩展，现C0保留Unsupported。
- 原始result_ack采集由395认证reader提供；新verify缺文件/身份不符即失败。公共来源锁/catalog、producer integration3、两处S0文本断言及云端测试名单待父集成收delta。
- 本轮没有同SHA真实C++/Rust/Kotlin编译、rustfmt或双机媒体结果；这些实际结果决定可用状态。8项host及4项factory私有测试必须在云端执行；真实Stop/commit/receipt交错还须与395运行回归联验。

源码提交及父仓状态在末尾回填。父仓仅本报告不提交；没有push/dispatch/cancel、代理派生或通信。


## 最终提交与交接状态

三笔提交在指定分支`codex/windows-current-stream-change`，严格从完整CONTRACT_SHA线性派生：

| 提交 | 完整SHA | 精确路径数 |
|---|---|---|
| W1：Windows主机同批准生命周期与integration3 | `58115978b44885176b460504c67b9017bc83acba` | 13（含必须随模块编译的host私有测试源码） |
| W2：407 getter消费、ticket/owner绑定与音量 | `0b1f4bc17d9b59808a585b27bd7afa1cfa523582` | 4 |
| W3：同owner平台委托、harness与双机验收入口 | `0f7a69b3d2526b0388617755f104bf6a6711bd3d` | 8 |

最终HEAD：`0f7a69b3d2526b0388617755f104bf6a6711bd3d`。三次均逐路径git add并commit --only；合计25文件。提交后工作树/暂存区干净；逐blob与最终审查SHA256一致，完整基线diff及各commit show --check通过。证据在T/396-final-state.json。

源码、测试入口与限定提交已交付；真实启用依赖上节父集成事项及同SHA云端结果。独占树保留供集成。父仓仅本报告保持未提交，没有推送、运行编排或代理通信。

父集成新增必需JUnit名单（当前源码共6项）：

```json
{
  "class": "io.github.chenming0v0.oreach.desktop.media.shared.WindowsCurrentStreamConfigurationTest",
  "methods": [
    "actualInitialOptionsRemainBoundWhenNextPreferenceChanges",
    "controllerDelegatesTheSameOwnerAndDefaultUnsupportedHasNoRequests",
    "foreignSessionAndUnconfirmedRevisionCannotAttach",
    "legacyStatusFailureStaysOutOfTheMediaStopPath",
    "platformKeepsSurfaceVolumeAndFullscreenAcrossUnsupported",
    "retirementBeforeLateStatusCannotReviveTheOwner"
  ]
}
```

新双端runner需要checkout中存在CONTRACT_SHA与实际整合RUNTIME_SHA的祖先对象；云端配置fetch-depth=0，供脚本执行真实Git祖先校验。源码/安装产物必须仍为同一候选。
