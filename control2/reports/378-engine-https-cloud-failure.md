# 378：真实 HTTPS 双 Engine 云端失败修复

交付状态：已提交 `b4206380cd57d25404f31e35f6aed91c994843a9`，指定工作树干净。原云端panic已精确定位，修复可达的主机异步就绪验收竞态；28项Python/mock回归、9组时序前后对照和408文件静态检查通过。修复后Rust构建、格式、Clippy和完整HTTPS运行由主集成云端验证。

## 实施前方案、来源、写集与换行

已全文读取378任务、CLOUD-ONLY和372/356/337报告，并读取真实入口 `engine/ci/control_plane_e2e.py`、`engine/core/tests/control_plane_e2e.rs`，沿 `devices.rs`、`lib.rs::probe`、`session.rs`、`control_plane/{transport,established,signaling,polling,reference,renewal}.rs` 核对批准、建连、诊断、撤销和退出路径。任务文件明确授权继续实施、临时工作树及精确路径提交；本次独立执行。

- 父仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；仅写本报告。
- Oreach来源：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。
- 基线及初始HEAD：`470f56317c82d790f476f22bc39d4c91a5740a08`。
- 指定独占工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-378-engine-https`。
- 分支：`codex/engine-https-cloud-failure`。
- 云端失败源码：`835d2dca3b2854508043f9711eb36f6aee3704eb`。上述核心调用链、入口、Rust测试和Cargo依赖共11文件已逐一对比Git blob，与基线字节一致。
- 固定Onexus：`012538b12decc6b16ce09b2f1e9fbf7b61c7edfe`；不更新后端SHA。
- 临时材料：`C:/Users/HEI/.fastctx/world/conversations/codex-39bcc68b/scratch`。原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)`为只读参考，本任务依据实际Engine源码与云端产物。
- 创建后工作树干净，`git diff --check`通过；入口、测试及相关生产文件为LF，Git属性为`text=auto eol=lf`，没有CRLF差异。报告与新文件使用UTF-8/LF。

计划精确写集：

1. `engine/core/tests/control_plane_e2e.rs`：修正客户端返回后立即对主机probe的异步就绪竞态；在有界等待中核对本次批准的会话与身份，真实双向probe继续一次执行、错误即失败。
2. `engine/ci/control_plane_e2e.py`：将日志校验与失败诊断接入原场景执行；保留原真实HTTPS代理、明确批准、场景清单、360秒单项/1800秒整组/900秒构建时限和ExitStack清理。
3. `engine/ci/control_plane_e2e_evidence.py`：仅处理本地日志的单项/零跳过门槛与去敏诊断，输出退出码、日志摘要和可信panic位置；不输出完整panic正文或凭据。
4. 父仓本报告。临时Python/mock复现与回归、下载档案和结果仅落scratch。

先以纯Python模型复现主机发布connected滞后于客户端返回的合法调度，再实施最小修改，使用相同输入比较修复前后。针对主机始终不就绪、错误会话、失效/拒绝、真实probe失败、非零退出、超时、零项/跳过及清理失败执行拒绝验证。模型需绑定实际源码顺序，Python编排需用mock执行原函数；本机封锁真实socket和运行服务/构建的子进程。

## 修改前取得的原始证据

push run `46743573371` / attempt `1`，linux job `142989246115`，来源 `835d2dca3b2854508043f9711eb36f6aee3704eb`。`Real HTTPS registration and approved peer connection`于 `2026-12-01T21:11:50Z`–`21:12:08Z`失败。下载精确artifact `15538794466`，名称 `engine-control-plane-validation`，17805 bytes，SHA-256 `9292786e30307441f369f294bd10d8938a010ea8386a5b596b0501db40401ba3`，与API和上传日志一致，ZIP CRC全部通过。API run/job/artifact的head、run与attempt已关联。

原始 `control-plane-test.log:23`：panic在 `core/tests/control_plane_e2e.rs:160:85`，`probe`调用unwrap收到 `Error { code: "unavailable", message: "引擎已关闭、连接已取消或会话不可用" }`；cargo退出101，`0 passed; 1 failed; 0 ignored`，17.18秒。Python第196行只是转发非零退出。HTTPS摘要72项，已完成拒绝、待批准取消、第三会话的两次幂等批准及双方候选发布，最新会话为revision4；没有本场景主动撤销设备或关闭第三会话的请求。

补证：同来源PR run `46743591612` / attempt `1`，linux job `142990162670`的该步骤已成功；artifact `15539414576`，49712 bytes，SHA-256 `d64bf1b70325fbcacc9fda3ded89153ce06c861134084b03be86590006a51bee`，API digest与实下载一致且CRC通过。报告checkout/event SHA为 `c4980a18a1f6985708275bbed233982ae2a2a2d8`，source head仍为835；全部9场景passed，首项 `1 passed; 0 failed; 0 ignored`，32.02秒。已通过GitHub提交API确认合并父提交为 `79cebcf1763058a877c4a862f7e2fc867ead072e` 和 `835d2dca3b2854508043f9711eb36f6aee3704eb`，从该合并提交读取的Python编排及Rust场景与835、指定基线字节完全一致。两份artifact的创建时间也均落在对应attempt的上传步骤窗口内。PR的成功属于修复前历史补证。

源码依据：`devices.rs:155`使用`start_control(selection, false)`；其256–257行直接返回connecting。客户端等待仅接收自身worker的reply。`established.rs:155–159`分别安装本端引用、发布本端connected并发送本端reply；两个Engine没有共同就绪屏障。`lib.rs:373–374`在本端非connected时立即拒绝probe。旧Rust第154行只join客户端，159–160行立即按host→client顺序probe；同仓媒体测试已在`support/control_media.rs:131`等待主机就绪。

原日志没有记录失败probe的端点或当时状态，因此精确运行中的线程交错不能从旧产物重建；可确认的失败位置及源码中的可达就绪竞态是本次最小修复依据。授权吊销日志在panic之后输出，与Engine析构清理路径相符；旧日志不足以将其判为先发生的生产撤销故障。

## 验证与交付安排

本机仅源码/文档编辑、静态解析、Python文件/hash/归档/mock和GitHub只读下载。真实Rust编译、rustfmt/Clippy、完整双Engine HTTPS链交主集成云端执行。按精确路径`git commit --only`提交后，在此记录完整SHA、实际写集、静态/mock结果、材料摘要和云端验收条件。ticketed通过合同、Android、Windows媒体、共享UI及workflow均不进入写集；不推送、dispatch、cancel、派生或联系代理，不使用clean/reset --hard/rm -rf。


## 最终修改与复审结论

实际提交仅3文件，103行增加、6行删除：

- `engine/core/tests/control_plane_e2e.rs:83` 新增8秒上限、50ms轮询的主机就绪等待。只允许connecting继续等待，connected必须绑定本次批准的session；idle/failed等终态立即失败。
- 同文件174行在客户端真实connect返回后等待主机；175行起核对双方connected、session/control_session、对端device、公钥、diagnostic grant、认证引用session/route。192行的真实probe仍每端一次，失败立即panic并标明host/client与错误码；成功回执额外核对session与对端device。
- `engine/ci/control_plane_e2e_evidence.py:17` 从日志原始字节计算SHA-256，只输出可信测试入口panic位置、数量、退出码和固定检查码。通过条件为一次`running 1 test`、精确测试名、一个`ok / 1 passed / 0 failed / 0 ignored / 0 measured`汇总且无panic；其他测试被exact过滤的计数允许非零。
- `engine/ci/control_plane_e2e.py:197` 在正常返回、非零返回和超时退出时落盘每场景`test-result.json`。非零返回继续抛`CalledProcessError`，超时继续抛`TimeoutExpired`，日志计数不符抛`RuntimeError`；只有检查和ExitStack清理都完成才记录场景passed。233行加入run_attempt以绑定云端重试。

本次没有生产问题的直接证据，生产源码保持原字节。原有32项Rust断言全部保留；拒绝/取消段和probe之后的续租/设备撤销/旧route拒绝/另一profile隔离段按原字节保持。Python的SCENARIOS、HTTPS故障代理、TLS信任校验、准备循环、stop_process与清理回调逐项核对未改；900/360/1800秒时限和exact/ignored命令保留。固定Onexus、Ornova依赖、ticketed通过合同及workflow均保持原字节。

本次确证的是第160行probe失败及源码中的就绪竞态。8秒等待修复的是双方独立发布状态的合法间隔；没有重试失败probe、删除断言或延长既有场景时限。修复后的真实线程调度和端到端结果仍需云端产物确认。

## 本机复现与验证结果

本机验证仅使用文件、内存、静态解析与受控mock。时序模型以外层mock封锁socket和子进程；编排回归另加Python审计钩子，记录中的违规事件为0。GitHub取证单独使用只读API下载。

| 验证 | 结果 |
|---|---|
| 源码绑定的9组时序模型 | 修改前后按相同输入执行，符合预期 |
| 主机晚于客户端50ms或7950ms就绪 | 修改前立即unavailable；修复后等待到就绪再完成双向probe |
| 主机已就绪 | 修改前后均通过 |
| 主机一直connecting | 修复后8000ms超时失败，不发probe |
| 等待期间取消或失败 | 修复后100ms观察到终态立即失败 |
| 已connected但属于旧session | 修复后拒绝，不发probe |
| 就绪后的真实probe返回unavailable/timeout | 仍失败，仅尝试一次 |
| Python/mock回归 | 28项通过，0失败、0错误、0跳过 |
| 原始push日志重验 | 拒绝exit101，提取`engine/core/tests/control_plane_e2e.rs:160:85` |
| 原PR九份成功日志重验 | 全部接受，包含交错诊断输出和非零filtered out |
| 非零退出、超时、零项、ignored、错名、缺汇总、重复汇总 | 均拒绝；非零/超时保留原异常 |
| 清理与增量报告 | 成功、失败、超时均执行两后端和两代理清理；清理失败不上报场景passed，旧passed报告被failed替换 |
| 去敏 | panic线程名、绝对路径前缀和模拟Bearer正文不进入JSON；未知路径仅计数 |
| 原有逻辑保护 | 原32项断言、九场景、代理/TLS/清理、各超时与CLOUD-ONLY门禁保持 |
| 仓库静态检查 | `engine/ci/check_static.py`检查408文件通过；UTF-8/LF、TOML、Python AST、绑定配置通过 |
| 提交校验 | 精确三路径，commit blob与最终文件摘要一致，`git diff --check HEAD^ HEAD`通过，工作树干净 |

时序脚本是读取真实源码顺序后构建的Python模型，不执行Rust。它说明该竞态可达和等待条件的拒绝行为；真实HTTPS修复结果以主集成新候选的云端产物为准。

复验入口：

```bash
python -B "C:/Users/HEI/.fastctx/world/conversations/codex-39bcc68b/scratch/reproduce_378.py" --root "C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-378-engine-https" --phase after --output "C:/Users/HEI/.fastctx/world/conversations/codex-39bcc68b/scratch/378-after.json"
python -B "C:/Users/HEI/.fastctx/world/conversations/codex-39bcc68b/scratch/validate_378.py"
```

## 主集成云端交接

整合提交 `b4206380cd57d25404f31e35f6aed91c994843a9` 后，用新的精确候选SHA执行既有Engine control2。固定Onexus仍为 `012538b12decc6b16ce09b2f1e9fbf7b61c7edfe`；先按原workflow完成Rust 1.100.1格式、构建、Clippy及既有测试，再执行以下原入口（工作目录为Oreach/engine，仅GitHub-hosted）：

```bash
python -B ci/control_plane_e2e.py --onexus-bin ../build/onexus-control-plane/target/release/onexus-server --backend-sha 012538b12decc6b16ce09b2f1e9fbf7b61c7edfe --output "$RUNNER_TEMP/control-plane49-evidence"
```

验收条件：

1. 精确候选对应的完整9场景passed，每场景日志确实执行一个指定ignored测试，`1 passed; 0 failed; 0 ignored`；新`test-result.json`中`check=passed`、exit0、panic0，日志摘要与归档文件一致。
2. 首场景真实双HTTPS注册、明确批准/幂等批准、同session mTLS身份及双方probe、真实时间续租、取消、设备撤销和profile隔离全部通过。若失败，读取新候选panic位置；role probe错误与主机等待超时均保持失败。
3. 验证原900/360/1800秒时限、进程退出和证据上传。主报告run_id/run_attempt/sha、固定backend SHA、API artifact head/digest/上传窗口、ZIP CRC及单项日志均须对应同一次运行。
4. 既有ticketed-punch独立job仍按原合同验收。835历史成功与此次HTTPS修复分开记录；本次不改变其通过标准。

当前仍待云端：修复后Rust编译、cargo fmt、Clippy，以及新候选完整真实HTTPS九场景。没有将模型、mock或原PR成功计为修复后E2E通过。

## 提交、来源链接与材料

- 提交：`b4206380cd57d25404f31e35f6aed91c994843a9`。
- 父提交：`470f56317c82d790f476f22bc39d4c91a5740a08`。
- 分支：`codex/engine-https-cloud-failure`。
- 标题：`test: 修正HTTPS双引擎就绪验收竞态`。
- 使用精确三路径`git add`和`git commit --only`提交；父仓本报告由主集成收集。
- [原失败job](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46743573371/job/142989246115)、[原失败artifact](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46743573371/artifacts/15538794466)。
- [历史PR补证job](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46743591612/job/142990162670)、[PR补证artifact](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46743591612/artifacts/15539414576)。

| 提交文件 | SHA-256 |
|---|---|
| `engine/core/tests/control_plane_e2e.rs` | `314ad47920bc8d2b8f65e225fb775e86f0f35305679489392b1c7636ed892f30` |
| `engine/ci/control_plane_e2e.py` | `1e3c7e7611e920493b669db87743421d43d21a0ff89991359d6986bcdf5843c1` |
| `engine/ci/control_plane_e2e_evidence.py` | `0e5a1de75c96375396029037407f6ee5894047a84bad26d93759a6d23ca5906c` |

全部临时材料位于 `C:/Users/HEI/.fastctx/world/conversations/codex-39bcc68b/scratch`。完整路径、大小及摘要记录在该目录的`378-post-commit.json`。主要材料如下：

| 材料 | SHA-256 |
|---|---|
| `pr-source-verification.json` | `490eefe24fe12805bae8137211b66adab4a87fc2e4700b647abfaad8099ac4b8` |
| `source-baseline-verification.json` | `f62b0a908e698ceec7c99dbcb5e06c6f722e53e90c58e99f426de160912e8257` |
| `378-run-artifact-binding.json` | `b6394ec9792fb6e5a71c3b235feb1c075fe348145b628ef713746886c6b34039` |
| `378-real-log-recheck.json` | `2608b4b28738f92057ef31c8800f4ff34ecdbd0ea04da154d590179700d1adea` |
| `reproduce_378.py` | `900d152e4fc07eb438fd2720d16b090d5804f73171ccdfa1aa14188d69f57cc2` |
| `validate_378.py` | `9fa62a0b9995a4e071201374e26af1d62a6c8cda539736d3e5638715ee92bded` |
| `378-before.json` | `9e9d2ecd2ac20d55bfd038bdbf36079e81b60765ce691df2a97f62953cc58de8` |
| `378-after.json` | `e2ece4069afb05f43014d9e743c1a19f41d619a79f2f62c3e2ef436c0feef887` |
| `378-python-mock.json` | `44b209ae4897dfb829993d4e41c7d4d4b77a23d77374b2fde071cb33af51ea00` |
| `378-static-review.json` | `4f508cd919fd05925edfb83de0e4f7d510841be5089612229c6b205f88a561fa` |
| `378-post-commit.json` | `0bd9097a97f5e3f8ee5d036c426459a85de3cc648706ee3133a7b11aefeb69bb` |

全程未派生或联系代理，未push/dispatch/cancel，未运行本机cargo/rustfmt/Java/Node/Gradle/FFmpeg/媒体/网络E2E，未使用clean、reset --hard或rm -rf。父仓写入仅此指定报告。
