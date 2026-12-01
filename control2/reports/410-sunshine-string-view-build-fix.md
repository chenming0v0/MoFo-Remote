# 410：Sunshine string_view 云端编译最小修复

## 实施前记录

- 独占 owner：本会话 `codex-2a10c4f5`；不派生或联系其他代理。
- 父仓 `R = C:/Users/HEI/Desktop/MoFo-Remote(2)`；Oreach `O = R/Chenova-Oreach`；`C:/Users/HEI/Desktop/MoFo-Remote(3)` 只读。
- 指定工作树 `W = R/.temp/agent-worktrees/oreach-410-sunshine-build`，分支 `codex/sunshine-string-view-build-fix`。
- 固定基线已从 O 解析：`b498fa0dd6d8299c7a13aee2285abfac80648ec2`。建树使用该完整 SHA，不随 dev 后续变化。
- scratch `T = C:/Users/HEI/.fastctx/world/conversations/codex-2a10c4f5/scratch`。
- 已全文读取任务410、CLOUD-ONLY、报告360/377及任务377；已阅读实际受控补丁、apply_patch.py、patch-hashes.json、stage.py、来源锁相关记录、完整 catalog、相关 Windows host 和来源许可纯 Python 回归与生成器。
- O 初读工作区及暂存区干净，`git diff --check` 通过；目标补丁、摘要、来源锁、catalog 和 host 回归均 index/worktree LF，`core.autocrlf=false`。上游许可保留原始字节，不规范化其行尾。
- 实际失败来自候选 `56cbaae80a43895fd6259bc86fea5be226d44dd7`、media run `46753400524` attempt `1`、windows-sunshine job `143029287479`。父下载日志 `C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/403-sunshine56-failed.log` 第3062行报 `src/video.cpp:2721:98` 无法将 `const std::string_view` 传入 `const std::string&`，第3066行明确指向观察头 `configured_stream` 第8参数 backend。
- 复用既有固定归档 `R/.temp/media-plan36/Sunshine-738edb646494753fed1a4e4155389ae8e6e11fba.tar.gz`；已核 SHA256 `c87d9ef6bf52c0948b510beed3db379d2dad7f3fcea1a4218b4b40079dfd66bb`，17个补丁 before 均与归档原字节/新增空内容一致。仅提取必要文件至 T。

## 方案

1. 从固定完整 SHA 建指定独占工作树，保存基线文件摘要、精确写集及 LF 检查。对比失败候选与基线的受控文件，确认同一实际错误仍存在。
2. 在 T 编写临时 Python 验证脚本，对固定归档副本应用旧补丁，复现真实 `encoder_t::name` 为 `std::string_view`、const encoder 参数和 `configured_stream` 第8参数为 `const std::string&` 的源码条件。核对同函数其他参数类型与调用。
3. 仅将调用点第8参数改为 `std::string(encoder.name)`。观察头由补丁生成，保持签名/消费者及真实 encoder/backend 值；五档配置、码率、fps/IDR 门槛与原算法保持原字节。
4. 对新的 `src/video.cpp` 计算 after 摘要，更新 patch-hashes.json；同步来源锁的受控补丁两处 SHA 及摘要文件一处 SHA。用现有 `collect_licenses` / `source_lock.dump` 从锁和现存许可生成完整 catalog，核实最终只有 lock_sha256 改变。
5. 在 T 的原始副本核对 before → dry-run → apply → after → 重复检查，验证篡改/部分应用拒绝及 stage integration2 marker 一致；纯文件 mock stage，不启动其产物。执行现有 Windows 精确观察/编码选择纯 Python 回归及显式选择的来源锁/catalog/归档纯文件回归，禁止子进程/网络误入构建，不设置 GITHUB_ACTIONS。
6. 核对全树变化、LF、diff、固定上游及完整来源链，只对明确四路径 `git add` / `git commit --only`。回填完整 SHA、全部新 hash、验证证据和同 SHA 云端待验项。

## 精确写集

Oreach 预计且限定四个文件：

- `W/engine/host/windows/upstream/0001-oreach-controlled-host.patch`
- `W/engine/host/windows/upstream/patch-hashes.json`
- `W/third_party/media/upstreams.lock.json`
- `W/licenses/media/catalog.json`

现有 apply_patch.py、stage.py 和观察头无需修改；现有回归加 T 中前后对照脚本覆盖本次修复，不增加仅匹配实现文本的仓库测试。发现必要扩展前先更新此记录。父仓仅写本报告且不提交，临时证据仅 T。

## 执行边界与当前状态

本机仅源码/文档编辑、Git/GitHub读取、Python 文件/归档/hash/静态/mock；不运行 C++/Cargo/rustfmt/FFmpeg/Node/Java/Gradle/浏览器/媒体/应用，不设置假 GITHUB_ACTIONS，不 push/dispatch/cancel，不 clean/reset --hard/rm -rf。固定上游 revision/归档、ABI/vendor、Ornova/Cargo.lock/Android/407 Windows client/公共v2/UI/workflow均保持任务写集外。

最小修复、来源摘要链、针对性文件验证和限定提交已完成。真实编译须由父集成推送后的相同候选 SHA 在云端验证。


## 实际错误及最终实现

已从 GitHub API 读取 [失败 job 143029287479](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46753400524/job/143029287479)，核实 head=`56cbaae80a43895fd6259bc86fea5be226d44dd7`、attempt=1、status=completed、conclusion=failure。同一 run 的 `sources-and-sunshine / source-license` 与 `sources-and-sunshine / protocol-mtu` 均 completed/success。API 原始响应保存在 `T/410-cloud-job.json` 和 `T/410-cloud-jobs.json`。失败候选与本任务固定基线的受控补丁、应用脚本、摘要、来源锁和 catalog 无差异。

固定归档 `src/video.h:385` 声明 `encoder_t::name` 为 `std::string_view`。`make_stream_encode_session` 接收 `const encoder_t&`，故 `encoder.name` 是 `const std::string_view`；观察头的 `configured_stream` 第8参数是 `const std::string&`。云端编译器在补丁应用后的 `src/video.cpp:2721` 准确报出此冲突。

最终补丁只改 `W/engine/host/windows/upstream/0001-oreach-controlled-host.patch:260`：

```cpp
        disp->output_name, disp->oreach_adapter, encoder.codec_from_config(config).name, std::string(encoder.name))) {
```

显式构造字符串后，backend 仍取实际 `encoder.name`。其余三个字符串实参分别来自 `std::string output_name`、`std::string oreach_adapter` 与返回 `const codec_t&` 的 `std::string name`，没有同类参数转换问题。该函数中只有一处 configured_stream 调用。探测路径 `table.backend = encoder->name` 使用 `std::string` 的 string_view 赋值，保持原样。

观察头生成源就是受控补丁内的新增文件段，本次无需改签名或消费者。应用前后逐字节比较确认：17个受控文件中仅 video.cpp 的上述一行不同；五档30/60/90/120/144、encoder/backend身份比较与JSON字段、实际参数读取、码率/fps/IDR门槛、编码选择/回退和其余16文件均保留原字节。apply_patch.py、stage.py及 integration2 stdout/metadata marker 保持一致。

## 完整来源摘要链

来源锁仅变更3处 SHA：Sunshine package patch一处，integration_files中的受控补丁与patch-hashes各一处。所有36包的 revision、归档 URL/SHA、许可路径和元数据保持原样。

通过现有 `provenance.collect_licenses` / `source_lock.dump` 在两个独立 scratch 目录生成36包、78份材料的完整索引和catalog，许可副本与原文逐字节一致，两个生成结果分别可重复。catalog最终只有 `lock_sha256` 一行变化，值等于当前来源锁实际字节 SHA。

| 对象 | 最终 SHA256 |
|---|---|
| `engine/host/windows/upstream/0001-oreach-controlled-host.patch` | `e18dac03616342a55b98ee6ba817469ce625b0649fa065d8698f2044dc50c518` |
| `engine/host/windows/upstream/patch-hashes.json` | `0d2c039897bdf10d8bad001176787c143e090d34a22a604f6508d27e7d6e8688` |
| `third_party/media/upstreams.lock.json` | `87fbcce5be5b4ee82c711db07af328b9610f64d1e89ea610ba129b53a81e19c6` |
| `licenses/media/catalog.json` | `0f56366e87b91ff7d2d89c4129a8b92fbecf698587f4b36f3b2e2df7d7c92fd9` |
| 应用后 `src/video.cpp` | `b13326823013b20a50c377d434add2b40f3df0c9e4bb02d238956dc4f8598a55` |
| 生成的许可 index（scratch产物） | `628ca5ccf6ee7b2f26fc7001f74275db1a7bbc7d3225f9003514a8ec4bcd4ffd` |
| 固定原始 Sunshine 归档 | `c87d9ef6bf52c0948b510beed3db379d2dad7f3fcea1a4218b4b40079dfd66bb` |
| 原始 `src/video.cpp` before | `a96e7192c670d938bccd01b66d540774cf9002eab08c7b4d9d436f607776db3c` |
| 未变 `apply_patch.py` | `1e63783b6d309fab17b89de7089f8062bb6bfd0d32b9502092a30a0014374a76` |
| 未变 `stage.py` | `608787233220df496b8edcf121037c32045f864a9f8a25a06a3318e2c319fea9` |

旧 video.cpp after 为 `71e5793be1a2c1843b88df3534e90ff2b67732bf8db5c43f4b04dc64180eee97`。patch-hashes其余16个after及全部17个before均保持；完整清单就在本次提交的patch-hashes.json。

## 本机验证与证据

| 验证 | 实际结果 |
|---|---|
| 真实错误的源码条件复现 | 临时脚本对固定归档副本应用旧补丁，核实源声明、const实参、全部8参数和第8参数冲突；修后同一检查确认显式字符串转换。未执行C++编译 |
| 补丁完整应用 | 新旧补丁分别通过全部17个before → dry-run → apply → after；dry-run不改变原始副本，重复check/apply保持after；新补丁篡改和部分应用两种夹具均被拒绝 |
| stage与marker | 仅用不可执行的文本夹具进行文件复制，核实固定revision、integration=2、产物文件SHA及stdout V2 marker；未启动产物 |
| Windows 精确模式/观察 | ExactProbeTests 10/10通过，覆盖五档整轮、缺项/重复/身份错配、旧轮/进程、配置代次及实际码率/配置确认 |
| 编码选择及生命周期 | EncoderSelectionTests 5/5通过，保留AUTO/软件fallback、后端映射和PID/HTTP/取消/退出/restart/cleanup接线 |
| 来源锁/catalog/归档 | 显式选择IntegrationTests 8/8通过，包括补丁摘要/不重叠、完整来源许可正例、catalog/index元数据/路径/字节/同步重哈希漂移及材料缺失负例 |
| 纯文件回归合计 | 23/23通过，49个subTest，0失败、0错误、0跳过；期间审计钩子禁止所有子进程与网络，GITHUB_ACTIONS未设置 |
| 来源链最终核验 | 全部3条package patch、16条integration file实际摘要匹配；17个before/after与固定归档及应用结果一致；catalog绑定当前锁 |
| 精确写集及行尾 | 对1270个Git跟踪文件比较基线摘要，只有指定4文件变化，其余1266保持；4文件共6行新增/6行删除，UTF-8/LF/无BOM/无尾空白，git diff --check通过 |

源码复现阶段只允许 `patch --batch --fuzz=0 -p1` 文件转换子进程；纯文件回归阶段禁止所有子进程与网络。读取Git和GitHub所用命令独立于测试。没有通过设置runner环境绕过cloud guard。

临时入口及结果（全部位于T）：

- `410-source-check.py baseline`：`410-before-source.json`、`410-before-patch.txt`。
- `410-source-check.py after`：`410-after-source.json`、`410-after-patch.txt`。
- `410-file-regressions.py`：`410-file-regressions.json`、`410-file-regressions.txt`；包含全部23个测试名。
- `410-final-check.py`：`410-final-check.json`；来源链、写集、固定归档与LF的最终核验。
- `410-generation.json`、`410-catalog-generation-{1,2}/`：完整生成结果和摘要。
- `410-baseline-files.json`、`410-baseline-driver/`、`410-original/`、`410-before/`、`410-after/`：基线文件摘要和原始/补丁前后副本。

## 同SHA云端待验

父集成复审整合本提交并推送后，在实际整合候选完整SHA上重新执行既有来源许可与Windows Sunshine构建流程。核对source-license、protocol-mtu和windows-sunshine以及BUILD-INFO中的候选SHA、run/attempt、来源锁摘要一致；重点确认本次 `src/video.cpp:2721` 类型错误消失并完成其余C++编译/链接、integration2产物和后续Windows host精确模式/配置观察验收。

本任务交付为已完成的最小源码修复与文件验证；同SHA真实云端C++编译仍待父集成推送。当前不以Python/源码检查宣称编译成功。


## 最终提交与交付

- 完整提交 SHA：`dbcc2f602c00acd9baa4ebe1ecbe61eb6934137f`。
- 父提交：`b498fa0dd6d8299c7a13aee2285abfac80648ec2`；分支：`codex/sunshine-string-view-build-fix`。
- 工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-410-sunshine-build`。
- 标题：`fix: 修复 Sunshine 编码观察参数类型`；详细专业中文正文已进入提交。
- 实际提交严格限定上述4文件，共6行新增、6行删除；使用精确路径git add和git commit --only。
- 提交后核对Git对象中的4个文件与已验证文件字节/摘要一致，父提交准确，工作区和暂存区干净，UTF-8/LF及diff检查通过。证据：`T/410-final-commit.json`。
- 父仓仅更新本报告且不提交；本提交留在独占工作树供父集成复审整合。未派生或联系代理，未push/dispatch/cancel。

交付状态：任务410授权的最小修复、独占来源链同步、临时Python复现、针对性回归、精确提交和报告均完成；同SHA真实云端编译与后续完整验证待父集成推送。
