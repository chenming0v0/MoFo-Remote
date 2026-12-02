# 437：认证 reader 原始 result_ack 采集与真实云端回归

状态：本任务完成。最终 SHA `6031d1d55739eb00a627b4471e58335ea1862ca0`，分支 `codex/stream-ack-cloud`；远端指向同一 SHA，指定工作树干净。
最终云端：[Current stream manager control2 / 46776222506 / attempt 1](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46776222506)。真实 GitHub hosted Ubuntu 24.04、固定 Rust 1.100.1，格式、编译、原 30 项 Rust 回归、新 6 项 Rust 方法及 27 项 Python 证据回归全部通过。

执行树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-437-stream-ack`。固定基线 `b6646467d70076b002da774a97a99b7ef2e5a03d`。已全文读取437任务、CLOUD-ONLY、396/430报告和stream-change-v2设计，核对实际控制reader/wire/Auth关闭链与Windows S1验证器；修改前工作树干净，core.autocrlf=false，写集均UTF-8/LF。
独立执行，未派生或联系代理。本机只执行Git、Python静态/文件/内存mock/hash/归档/CRC及GitHub编排。仅推送本任务分支并消费push自动run；未推dev/main、合并、发布、取消其他运行或启动本机媒体。

实施结果：在实际客户端StreamV2 Auth创建时读取显式环境配置，复用现有diagnostic::nonce产生独占capture_id，不新增泛化审计设施。唯一认证reader完成session/generation/role/current wire ID及有效lease检查后，只将实际result_ack的接收body投递到容量32的专用队列。ControlWire只增加内部返回body关联，v2 wire schema与冻结C ABI均未变。
每条记录保存原始JSON body的base64、长度、SHA256、接收序号和解析后的envelope。原始body保留字段顺序、空白和转义；envelope是同一body的解析投影。未保存4字节u32BE长度头，该值可由body长度确定。没有从Applied、status、host.finish或请求参数合成ACK。PIN、证书、认证key和其它控制消息均不进入该文件。
关闭语义：reader退出时关闭发送端；独立写线程排空队列，对原始文件flush、sync_all并关闭，然后写pending封存、flush、sync_all、close，最后rename为closed.json。Auth.close最多额外等待100ms并回收已完成线程，不把磁盘等待加入reader。慢盘可能令进程退出时缺少完整封存，runner对此明确失败；采集I/O错误及队列丢失不参与媒体结果判定。
验证器核对runner登记路径和摘要、Auth与source/run/attempt、关闭状态、丢失计数、原始字节与投影关系、原始envelope严格字段、接收顺序及双切请求/permit/from/to tuple。重复、乱序、缺ACK、截断、错身份、同名状态或本机finish冒充ACK均拒绝。原396的按集合匹配曾接受乱序，临时脚本已用固定Git对象复现并验证修复。

| 验证层 | 实际结果 |
|---|---:|
| 原Rust v2合同 | 8/8 |
| 原manager/wire | 18/18 |
| 原生命周期/配对 | 4/4 |
| 新认证reader/管理链 | 4/4 |
| 新有界写入/flush故障 | 2/2 |
| Python文件/mock证据 | 27/27（原20完整保留，新增7） |

新增Rust方法：

- `default_disabled_reader_receives_without_writing`
- `authenticated_reader_rejects_wrong_identity_and_retains_exact_received_bytes`
- `enabled_collector_preserves_two_manager_changes_and_closes_on_stop`
- `writer_open_failure_does_not_change_media_results`
- `media::manager::stream_ack_evidence::tests::bounded_queue_never_waits_for_writer_and_marks_loss`
- `media::manager::stream_ack_evidence::tests::flush_failure_never_produces_complete_summary`

独立下载复核了 97 份源码摘要并逐一比对最终Git blob；API run/head/attempt、artifact size/digest、ZIP成员CRC与实际测试方法均一致。全部被选方法零失败、零ignored；双tsnet专属方法保留原独立过滤，不计本任务通过。
真实认证QUIC测试故意分段发送带空白的原始body，拒绝错误session/generation/wire ID与角色，填满业务邮箱后reader仍处理后续消息。发送端另存的.sent.bin与接收文件逐字节相等。另一份来自真实Rust管理链两次切换的ACK，分别对应revision 1→2和2→3；后端为受控媒体适配器。
本任务完成核心ACK采集和回归；Windows最终双切的真实编码/解码/声音/输入与平台装配，仍由父在整合后的同一SHA验收。

| Run / attempt | Source SHA | 结果 | Artifact ID / bytes | ZIP SHA256 |
|---|---|---|---|---|
| [46775309927 / 1](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46775309927) | `7eaca239598508696edfc59d9aa4f3f5ee6b13ab` | failure | 15553053573 / 9418 | `d6851061e7bef6b3a7c6eebe3be8352d1a750f8f815a4bc4720f905566c983d3` |
| [46775485053 / 1](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46775485053) | `2747b6fe5fad4672a2401701a1678fc67d8172f8` | failure | 15552739447 / 19189 | `0754e367b4803d89345087655b5a1c074e61a943ca5531c38532b7efabdde180` |
| [46776037441 / 1](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46776037441) | `50d36fc0f0306336979000e4705f2910476d7a15` | failure | 15553119026 / 1486 | `789b78ac26904ce27fe8c7379caafa5fea7ae2d4a94bf89d608327caa120e433` |
| [46776222506 / 1](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46776222506) | `6031d1d55739eb00a627b4471e58335ea1862ca0` | success | 15554848669 / 20875 | `40de6bef26fa0695c4bfed3ae2e197f63b592af049107dc86b9c15660a7afdff` |

首轮仅格式失败，回填经核验的4路径rustfmt.diff。第二轮原30项、新4项认证测试与27项Python均通过，但写入私有测试因错误模块过滤执行0项，证据门禁明确拒绝；依据实际media.rs的path模块名修为media::manager。第三轮回填新增断言的一处真实云端换行。最终run执行全部6项新增Rust方法，队列饱和产生status=failed、dropped=2的真实封存；flush故障不生成完成summary。
各轮API JSON、原始artifact ZIP、完整step日志ZIP及摘要/CRC清单均位于 `C:/Users/HEI/.fastctx/world/conversations/codex-b0a83628/scratch/run-<id>-attempt-1/`。最终原始证据目录为 `C:/Users/HEI/.fastctx/world/conversations/codex-b0a83628/scratch/run-46776222506-attempt-1/artifact`。具体每个成员摘要及来源信息见同目录JSON报告。

396依赖只读消费，父由435正式整合；父仅拣入下表自身提交。

| 396原始提交 | 本树拣入提交 |
|---|---|
| `58115978b44885176b460504c67b9017bc83acba` | `31fb639ff5d1f93728a2a683fb6ce5fc1fac946b` |
| `0b1f4bc17d9b59808a585b27bd7afa1cfa523582` | `ac2a0a0b83ac54df602505087164e2c33e72c458` |
| `0f7a69b3d2526b0388617755f104bf6a6711bd3d` | `d196889c28bc0b24b6e95e3ae753fc88e6d9a79c` |

| 本任务提交 | 标题 |
|---|---|
| `7eaca239598508696edfc59d9aa4f3f5ee6b13ab` | feat: 采集认证控制读者的原始流回执证据 |
| `2747b6fe5fad4672a2401701a1678fc67d8172f8` | style: 回填认证回执采集的云端格式 |
| `50d36fc0f0306336979000e4705f2910476d7a15` | fix: 完成回执封存发布并修正写入测试入口 |
| `6031d1d55739eb00a627b4471e58335ea1862ca0` | style: 对齐回执失败封存测试的云端换行 |

所有提交均精确git add与commit --only。自身写集13路径；新生产小模块含4个Capture方法、1个Drop方法及4个私有写入函数，共9个函数/方法，不增加公共API或FFI导出。

| 自身修改路径（相对W） | bytes | SHA256 |
|---|---:|---|
| `.github/workflows/stream-manager-control2.yml` | 6057 | `87454c2a8bb7faa9525b4506f5a69903bbefbae189d9d8877d06e40b352dc09e` |
| `engine/core/Cargo.toml` | 1446 | `e386b1f86050444f0614f667b1e396ff298c69f18cc3afbad6b67414525deec5` |
| `engine/core/src/media_manager/control.rs` | 9320 | `59a1e64053aa5e9cc35a16ee45acc7e940a6b7c9659f9a5e76f82408e0dbba28` |
| `engine/core/src/media_manager/control_reader.rs` | 3883 | `a08c40ad8df441e1a050d544014a8810f4552f08dc20e6945234a006f5ce5f68` |
| `engine/core/src/media_manager/mod.rs` | 2041 | `4b16389a7d417ca94776b59b788729e43ebe0d3bffc83cdc1ed792397218d721` |
| `engine/core/src/media_manager/state.rs` | 17961 | `37ea20d9891b1b6f7e89c9d56a80386d481172cc5ef93829a61af31f01a79a61` |
| `engine/core/src/media_manager/stream_ack_evidence.rs` | 7094 | `db595d93ea419b46b2caa146c4b2c8dc52bf749d45407a20d13a7c8401b2b03a` |
| `tests/media/manager/cloud_stream_evidence.py` | 7153 | `d4c13aa5da98ee0d5265e235b1073fbb4c117c1bd33ce338bcf7ce51d4a2435e` |
| `tests/media/manager/stream_ack_evidence.rs` | 9157 | `9901e3914d489484cb264ae2f94bcd35ec8540cce93bbe01ece0bda17f7448fc` |
| `tests/media/manager/stream_ack_writer.rs` | 2050 | `7a23bab7c38f20d3f73bf9da59328441c425c7b5a82adcfa7dd3b948f30ab38f` |
| `tests/media/windows-host/run_stream_change.py` | 8187 | `5b6cd510fc7e119e60196c81c0f285c593f8e7e27d3a2ceda37427474dc825f4` |
| `tests/media/windows-host/stream_change_evidence.py` | 16632 | `f4c921d03604ad46eef0cbf140019faf506b471f3079f6ed3614e875c8a58eb0` |
| `tests/media/windows-host/test_stream_change_evidence.py` | 18755 | `3ac75dee8d068d3e61885475d4c189aaf1394e67b75becdbc65bdd6bc7a66d71` |

434独占tests/media/manager/stream_wire.rs、395 stream_support/状态机语义、公共v2合同、FFI、平台、client/route、来源锁及Cargo.lock均保持只读。工作流仅追加codex/stream-ack-cloud精确分支；原dev/430分支与全workspace格式门禁保留。ACK分支只对core/media-api做格式检查，因为396平台依赖由435负责；回填格式仅来自真实云端rustfmt.diff。

父FFI接线delta：无。采集注册位于实际authorize_parts，现有Engine到MediaManager的认证路径自动生效。父平台runner最小增量：在既有客户端run命令追加`--capture-result-ack`，并将本次`runner.json`登记的`ack_log`绝对路径传给verify。host不启用采集。

```text
python -B tests/media/windows-host/run_stream_change.py run --role client <396既有同SHA参数> --capture-result-ack
python -B tests/media/windows-host/run_stream_change.py verify --client <client-output> --host <host-output> --ack-log <client-output/runner.json登记的ack_log> --source-sha <整合候选完整SHA> --output <gate.json>
```

runner向实际子进程显式设置以下变量；通用本地runner也可显式传入，但本任务遵守CLOUD-ONLY，未在本机启动任何媒体：

```text
OREACH_STREAM_ACK_DIR=<预先创建的绝对独占目录>
OREACH_STREAM_ACK_SOURCE_SHA=<实际源码完整40位SHA>
OREACH_STREAM_ACK_RUN_ID=<当前真实GitHub run ID；本地runner使用独立run标识>
OREACH_STREAM_ACK_RUN_ATTEMPT=<当前attempt正整数>
```

文件来源：`ack-<capture_id>.jsonl`来自原认证reader入站ACK，`.closed.json`来自独立写线程。Windows runner使用--no-daemon子进程并在结束后核真实封存，随后把ACK与closed文件摘要纳入runner.json；verify拒绝外部未登记文件。输出目录缺失、配置不全、创建/写入/flush/sync失败、队列丢失或进程提前退出都会导致缺少可验收封存。

临时检查工具和结果：437-static-review.py/json、437-final-static.json、437-scope-audit.json、437-cloud-evidence.py、437-verify-final.py、437-raw-negative-replay.py/json及各run的independent-verification.json。最终真实ACK副本的8类文件反例全部拒绝：缺文件、截断、错Auth generation、同名状态伪造、队列丢失、flush失败、乱序、缺关闭封存；这些只计文件验证。父目录仅新增本报告与同名JSON，未提交父仓。
