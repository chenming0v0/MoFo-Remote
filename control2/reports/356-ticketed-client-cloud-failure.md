# 356：携票客户端云端失败修复

交付状态：已在指定独立工作树修复可复现的关闭验收竞态、补充去敏失败诊断并提交；24项Python回归通过，工作树干净。完整真实云端链路仍待父任务复审整合后验证。

## 实施前方案、基线与独占范围

已完整读取任务356、CLOUD-ONLY、329/337/342任务与报告，并读取当前携票编排、校验器、代理、抓包解析器、Rust集成测试及生产候选、transport、会话关闭、引用与媒体授权实现。任务356明确授权在独立工作树实现、验证和提交；本任务独立执行，不派生或联系其他代理。

- 父仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。
- Oreach基线：`71a4df200c0598da40a419c9f1cc0418111d10b6`，由当前dev创建指定工作树。
- 工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-356-ticketed-fix`。
- 分支：`codex/ticketed-client-cloud-fix`；独占owner：任务356。
- Onexus固定来源：`012538b12decc6b16ce09b2f1e9fbf7b61c7edfe`；Ornova固定来源：`1c2c613f3a61eea277e22368598407875ee8a011`。
- 源仓与指定工作树初始干净，`git diff --check`通过；现有携票Python、Rust测试及workflow均为`i/lf w/lf`，属性`text=auto eol=lf`，没有CRLF差异。
- 父仓已有其他任务WIP保留；原型`C:/Users/HEI/Desktop/MoFo-Remote(3)`只读。

计划独占编辑以下精确路径，实际提交以最终清单为准：

1. `engine/core/tests/ticketed_punch.rs`：修正有源码依据的关闭异步清理等待，保留关闭、撤销、旧引用与旧transport拒绝断言。
2. `tests/transport/ticketed_punch_diagnostics.py`：新增独立失败诊断小模块，只输出固定分类、可信源码位置及日志hash，不输出原始panic正文、票据或身份凭据。
3. `tests/transport/ticketed_punch_run.py`：把去敏诊断纳入失败证据，非零退出仍失败。
4. `tests/transport/test_ticketed_punch.py`：补充失败诊断与落盘的纯Python/mock回归，保留全部既有协议回归。
5. 父仓本报告；临时复现脚本、下载产物和结果全部存于`C:/Users/HEI/.fastctx/world/conversations/codex-da033ab9/scratch`。

先以Python静态/内存模型复现当前关闭检查的时序差异，再做最小修改并重放相同输入；运行既有协议回归与新增诊断回归，复核来源、换行、精确写集与diff，最后按确切路径`git add`和`git commit --only`。本机不编译Rust或启动协议/应用；实际云端编译与完整链路由父任务复审整合后执行。本任务不推送、不dispatch、不取消云端任务。

## 已校验的精确云端证据

- push run：`46735645594`，attempt `1`；job：`142966103771`，名称`ticketed-punch`，结论`failure`。
- run、job、artifact关联head均为`71a4df200c0598da40a419c9f1cc0418111d10b6`。
- artifact：`15535684081`，名称`engine-ticketed-client-46735645594-1`，大小`10801`字节。
- ZIP SHA-256：`ba17544b6cc8e6bf1db0beac7f17771907f2c02ec96cbaf241fa1bd1f6e65afa`，与GitHub API digest及原job日志一致；ZIP全部条目CRC通过，内含`ticketed-client-evidence.json`。
- 下载：`C:/Users/HEI/.fastctx/world/conversations/codex-da033ab9/scratch/356-artifact-15535684081.zip`；解出的JSON及元数据、校验记录保存在同目录。
- Onexus与客户端二进制构建步骤均成功。实际测试于`2026-12-01T20:30:19Z`至`20:30:37Z`失败；JSON为`status=failed`、`phase=client_chain_verification`、`check=engine_test_failed`、`engine_exit_code=101`、`cleanup.remaining_process_groups=0`。
- 已完成`pending_cancelled`与`primary_authorized`；后者时间`1796157037.0843947`，对应HTTP关闭成功时间`1796157037.097255`，没有`primary_closed`。
- 首次正向会话真实取得双方不同票据：端口45829与51273向48371发送2个携票请求，收到2个事务与XOR映射均匹配的回复；相同端口间有双向25个QUIC数据包。Rust到达`primary_authorized`前已验证TLS身份、双方租约与双向会话绑定DATAGRAM。
- 临时Worker的punch为true，生产feature、公网NAT及硬件媒体标记均为false。

当前证据把失败缩小到首次关闭后的Rust断言路径。原始`engine.log`仅在临时目录保存并被清理，产物没有panic位置，不能从`CheckError`断言服务端签票/STUN故障。

## 实施前时序核对

`media_manager/authorization.rs::Authorization::is_cancelled`在QUIC关闭时即可使媒体租约验证失败；`control_plane/established.rs`以25ms轮询退出媒体授权循环，随后才撤销`AuthenticatedSessionRef`。现有`assert_closed`先等待租约和QUIC取消，再立即断言双方Engine引用失效，未等待独立的引用清理完成。这一可达时序与本次云端退出区间一致，具体历史panic行因旧证据缺失仍待新的去敏诊断确认。

修复不得删除或放宽原有permit、批准、期限、四会话隔离、跨会话重放、捕获零丢包、真实STUN与同socket QUIC门槛；没有生产STUN/QUIC失败证据时不改生产源码，也不改Onexus或依赖pin。


## 修复结论与实际修改

本次云端可确定的故障阶段是**首个已授权会话的关闭验收**：签票、真实UDP/STUN、同socket QUIC/TLS与双方DATAGRAM已到达；关闭成功回执之后、`primary_closed`之前Rust非零退出。旧产物未保存panic位置，无法追溯当次具体panic行。

源码与内存时序复现确认了该区间内一个实际可达的测试竞态：`Authorization::is_cancelled`先根据`MediaSession::is_closed`返回true，使`revoked`结束等待；`established::serve`中的独立线程尚可处于25ms睡眠，其`reference.revoke()`还未执行。旧`assert_closed`只等待两个QUIC取消句柄，随后立即检查对端`authenticated_session().is_err()`，会在这个合法清理间隔误失败。

- `engine/core/tests/ticketed_punch.rs:116`：在原10秒等待窗口内同时等待双方QUIC取消及双方Engine认证引用失效。原租约撤销、DATAGRAM/open_bi拒绝、当前引用拒绝、保留引用失效、旧route不可复用全部保留。没有修改生产撤销机制，也没有通过手工撤销引用制造通过。
- `tests/transport/ticketed_punch_diagnostics.py:13`：新增29行独立诊断模块，提取Rust panic数量与来源清单内的仓库路径/行/列、日志SHA-256；忽略未知路径，正文、线程名、绝对路径前缀和凭据不输出。
- `tests/transport/ticketed_punch_run.py:200`：客户端返回后先保存退出码、checkpoint和`engine_diagnostics`，再进行抓包校验；抓包校验失败也不会丢掉已执行客户端的诊断。非零退出与测试数门槛原样保留。
- `tests/transport/test_ticketed_punch.py:183`：新增4项纯Python/mock回归，覆盖Rust位置格式及路径映射、未知路径与凭据去敏、无panic不代表成功、客户端失败与抓包失败时诊断落盘。

生产源码、Onexus、Ornova、依赖锁、工作流、原HTTP观察器、STUN/PCAP解析器和协议校验器均未改动。无需修改后端。真实客户端请求、批准、期限、撤销、跨会话重放、同socket与零丢包门槛继续由原代码执行。

## 本机验证与准确边界

临时材料全部位于`C:/Users/HEI/.fastctx/world/conversations/codex-da033ab9/scratch`。

1. 原基线20项Python回归通过；修改后24项通过，0失败、0错误。使用Python AST逐项确认原20个测试函数及原完整内存夹具保持原逻辑。
2. `reproduce_356.py`从实际Rust文件提取等待条件，并核对`Authorization::is_cancelled`及`established::serve`的源码顺序。在相同内存调度下：旧代码在0ms误触发引用断言；修改后等待至50ms轮询时通过。引用始终未撤销的负例在修改后仍于原10秒边界超时；已经完成清理的场景前后都通过。
3. 原始云端JSON未被改写。修改后的校验器仍分别以`engine_test_failed`及`engine_checkpoints_incomplete`拒绝此退出101、仅2个checkpoint的产物。
4. `validate_356.py`重新校验精确ZIP digest/CRC、全部Oreach来源文件的基线blob摘要，并逐项关联首次正向会话的批准、两张原票、两个STUN请求/回复、事务、期限、候选端口、XOR映射和双向QUIC。上述证据只证明已到达的首次正向会话，整体云端结果仍为failed。
5. 测试执行时额外Mock封锁真实`socket.socket`与`subprocess.Popen`；只允许各回归内部受控Mock覆盖，防止本机意外运行服务。UTF-8/LF/无BOM、Python AST、精确四路径写集、原workflow及依赖/协议校验器字节不变、`git diff --check`均通过。

Rust时序复现属于源码绑定的Python内存模型；修复后的Rust尚未编译或真实执行。旧云端panic具体位置及此次修改能否完整消除该run的失败，须由新云端产物确认。没有把本机模型结果或首个会话的部分成功记为完整E2E通过。

复现入口：

```bash
python -B C:/Users/HEI/.fastctx/world/conversations/codex-da033ab9/scratch/reproduce_356.py --root "C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-356-ticketed-fix" --expect after --output C:/Users/HEI/.fastctx/world/conversations/codex-da033ab9/scratch/356-after.json
python -B C:/Users/HEI/.fastctx/world/conversations/codex-da033ab9/scratch/validate_356.py
```

## 父任务云端交接

父任务复审并整合本次提交后，推送候选SHA，执行既有`Engine control2`的`ticketed-punch` job（GitHub-hosted Ubuntu 24.04）。本任务不推送、dispatch、取消或等待后续云端任务。

- 固定Onexus `012538b12decc6b16ce09b2f1e9fbf7b61c7edfe`、Ornova `1c2c613f3a61eea277e22368598407875ee8a011`；复用现有Rust 1.100.1、Node 24.22.3、npm 11.19.1及锁文件。
- 云端编译命令保持`cargo +1.100.1 test --locked -p oreach-core --test ticketed_punch --no-run --message-format=json`；实际编排入口保持`tests/transport/ticketed_punch_run.py`，按现有workflow提供backend、build messages与output路径。Rust格式/Clippy由云端原有对应检查执行。
- 必须取得完整8个checkpoint，四个独立会话、三次批准、两次正向双方真实签票/同socket STUN→QUIC、仍有效的跨会话原响应拒绝与合法host回退、待批准取消、关闭、目标设备撤销、旧租约/引用/transport失效、抓包零丢包及零残留进程组。
- 新artifact仍为`engine-ticketed-client-<run_id>-<run_attempt>`。核对精确候选head、来源摘要、API digest与ZIP CRC，再检查`status=passed`及`engine_exit_code=0`。如果仍失败，读取新增`engine_diagnostics.panic_locations`并以该候选源码行定位；不存在位置时不能推断某个具体断言已失败。
- 目前缺少修复后的Rust编译/格式/Clippy、完整真实链路，以及旧run的确切panic行。原失败run未到达重放与设备撤销阶段，这两项须在新云端实际运行。
- 临时测试Worker明确`PUNCH_ENABLED=true`；线上与默认开关保持关闭。公网NAT、硬件媒体及生产feature三个标记继续为false。

## 文件与验证材料摘要

| 文件 | SHA-256 |
|---|---|
| `engine/core/tests/ticketed_punch.rs` | `8d2686a0daa03e1d8936553a59db06f760829285b94a3963466cf2357ad1612e` |
| `tests/transport/test_ticketed_punch.py` | `931f8f4e042ba73bb2433b4d3a5cc4125ddc4e22bb404b5f8064c3f2b7a8b19a` |
| `tests/transport/ticketed_punch_run.py` | `ecc586a179dc859286340e6dbfb26616a033c1e8c2eca8b854eaad86485d1326` |
| `tests/transport/ticketed_punch_diagnostics.py` | `8a8b2a24ef546ef1930626a668f71093965659bf34e7c4e650d09db97acad0cb` |
| scratch / `reproduce_356.py` | `08e555529578b6b8f421c65c2a07c992e05986a48c9d8d571923fd7a39f30b43` |
| scratch / `validate_356.py` | `2b26605b4e522a2975c5d55661ea5dcd6a6aba02ea2eb00af9473da9e0204826` |
| scratch / `356-before.json` | `a668bf073cf89befe8718489abd7845993e8083cc102ac07b52f6de5743bfbcf` |
| scratch / `356-after.json` | `4e846425394ef216ac8229369e6429a927be0b7011d7fa22d57801cb765db77d` |
| scratch / `356-baseline-tests.json` | `31fbc2c8af7da4cc8b17ff28f7b4c84f9b0290d947f47004bb4744ebe165829c` |
| scratch / `356-local-validation.json` | `3528c87fd2bd66908dfd1fe7f4af07eb37605497a531ee2810727c3caf9d1604` |
| scratch / `356-artifact-verification.json` | `b7d59db5998a1a8228b9c40e82ad61a8fb5c4e7e516eddb00dfc5e57acbe535b` |


## 提交与最终状态

- 提交：`a5627b6f3fac274d9ab6eba00e4483d758ced72d`。
- 父提交：`71a4df200c0598da40a419c9f1cc0418111d10b6`。
- 分支：`codex/ticketed-client-cloud-fix`。
- 标题：`test: 修正携票关闭验收时序并保留失败位置`。
- 已按上述四个精确路径执行`git add`与`git commit --only`，共4文件、92行增加、6行删除；本报告留在父仓指定路径，由父任务收集。
- 提交后`git status --porcelain=v1 --untracked-files=all`为空，`git diff --check HEAD^ HEAD`通过；提交blob、工作树字节与本机验证记录中的四文件SHA-256全部一致。
- 提交后记录：`C:/Users/HEI/.fastctx/world/conversations/codex-da033ab9/scratch/356-post-commit.json`，SHA-256 `afbcaebc913d49c2401ace97b9148083eccbe99eb2bd145e6ecfa212a9382c79`。
- 全程未派生或联系其他代理，未推送/dispatch/取消云端任务，未执行本机Cargo/rustfmt/Gradle/Java/Node/npm/FFmpeg/ADB/浏览器/应用/生产网络E2E，未使用clean、reset --hard或rm -rf。

真实云端证据链接：[失败job](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46735645594/job/142966103771)、[精确artifact](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46735645594/artifacts/15535684081)。
