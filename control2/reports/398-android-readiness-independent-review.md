# 398：Android 冷启动与退出封存独立复审及修正

## 实施前方案、基线与独占范围

执行 owner：`codex-c315d991`。已全文读取任务 398、CLOUD-ONLY、任务及报告 389、实际报告 `382-android-pair-abi-evidence.md`，并读取 389 diff、readiness/diagnostics/I/O 与 cleanup 实际源码。任务明确授权独占工作树复审及必要修复；不派生或联系其他代理。

精确基线：`56cbaae80a43895fd6259bc86fea5be226d44dd7`。独占工作树 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-398-readiness-review`，分支 `codex/android-readiness-independent-review`。已拣选 `4469876c2a53890561974b479c743dad36cfdec5`，拣选结果 `773dbaceeeaa95c9f2c3c6118213612c1b0ac2c3`，无冲突；后续修正以此提交为复审基线。

允许源码写集仅：

- `scripts/media/android_device_readiness.py`
- `scripts/media/android_device_readiness_diagnostics.py`
- `scripts/media/android_host_pair_cleanup.py`
- `tests/media/android-host/test_device_readiness_cold_boot.py`
- `tests/media/android-host/test_host_pair_cleanup.py`
- `.github/workflows/media-control2.yml` 中 android-host-pair 的冷启动、退出、seal 及关联纯 Python 步骤。

父仓仅写本报告且不提交。Windows、scan、产品/JNI、59 项名单、原 13 轮及配置 3 场景、最终 gate 为受保护范围。原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)`、382 证据和 389 scratch 均只读。父仓既有报告及子仓 WIP 原样保留。

LF 检查：拣选后六文件全部 `i/lf w/lf`，`.gitattributes` 为 `text=auto eol=lf`，`git diff HEAD^ HEAD --check` 通过。新报告和临时脚本使用 UTF-8/LF；修改前后复核 CRLF/BOM 与 diff。

实施方案：

1. 完整复核剩余源码、三组回归和 workflow 顺序；核对原 360 秒截止、精确路径/null-root 匹配、故障优先级和原 HOME→Settings→HOME 门禁。
2. 在本 owner 的 fastctx scratch/398 编写独立 Python 验证脚本，以固定 73 条原始响应及真实 Linux `/proc` 格式文件模型验证 stat 字段、PID/start_ticks/session/后代与日志写句柄；所有进程、signal/kill/setsid/exec 均 mock，不读取本机 `/proc` 做实验。
3. 复核 EXIT trap 的业务 rc、有界 TERM10 秒/KILL5 秒、wait 条件、端口释放与日志 hash，检查 Onexus cleanup、always audit、seal 和 upload 的依赖顺序。仅对已复现且影响真实运行的问题作最小修正。
4. 运行原 42、新 16 与 17 项纯 Python 回归及必要复现，保留修前失败和修后结果；核验原 ZIP/hash/73 响应不变、精确写集和受保护 workflow/场景内容不变。
5. 如需修正，精确路径 `git add`、`git commit --only`，使用英文前缀、专业中文标题及详细正文、中文代码注释；交付完整拣选与后续 SHA、变更文件、发现依据、验证及同 SHA 云端待验项。

本机操作限定 Git、Python 文件/归档/hash/静态/mock；不执行 ADB、模拟器、应用、服务、媒体、浏览器或任何编译；不 push/dispatch/cancel，不 clean/reset --hard/rm -rf。

## 独立复现与修正决定

拣选基线的原 42、新 16、新 17 项回归均通过。另编写 `scratch/398/independent_398.py`：使用固定 Prometheus procfs revision `077bd05b4902acad5754999a3f2188a6c541144c` 的 Linux stat/fdinfo/net 原始文本建立文件模型，所有 signal/setsid/exec/subprocess 均 mock。stat 的 ppid/session/start_ticks、复杂 comm、读写句柄、PID 身份复核、父进程先退/后出现的会话子进程、脱离会话子进程、TERM/KILL 截止及日志稳定性均通过。

确认一个现实采样竞态：`snapshot()` 的采样前 Launcher ANR focus 被 `diagnose_context()` 暂记为 clear（留待 XML 核实），但采样后弹窗消失时，最终只用后置 focus/XML 诊断，前置未核实弹窗被遗忘。独立脚本分别注入“弹窗在 dump 期间消失 + null-root/本次 XML 缺失”和“弹窗消失 + 后置合法 XML”，两者修前都返回 `ready / system_ui_ready` 并发送完整交互输入，违背前后故障优先和未核实弹窗不能被重试/HOME 掩盖的要求。该场景属于异步 UI 采样期间窗口变化，与既有 Launcher ANR 恢复及 382 冷启动窗口切换路径直接相关；是注入响应复现，不记为新增云端故障。

最小修正方案：产品/系统故障和未知前台检查之后，若采样前 ANR focus 在采样后发生变化，返回 `blocked / unverified_dialog`；仍存在的 Launcher 弹窗沿用原 XML/PID/日志核实和一次恢复流程。增加两项对应冷启动回归。临时脚本最初的 PID 复用模型保留了本任务日志写句柄及旧父子关系，其“不选择子进程”的断言错误；修正文件模型后该项通过，不列为源码问题。修前确认记录为 `independent-confirmed-before.txt`：13 项中仅上述两项失败。

## 修正与验证结论

已修正上述一个问题，追加源码修改仅 `scripts/media/android_device_readiness.py` 的五行前置 ANR focus 检查，以及 `tests/media/android-host/test_device_readiness_cold_boot.py` 的两项回归。产品/系统故障仍优先；原已核实 Launcher 弹窗的一次恢复、HOME→Settings→HOME、稳定性检查及 360 秒总预算均通过回归。独立反例修后两种情况都在第一轮采样返回 `blocked / unverified_dialog`，输入、恢复、重采样均未发生。

退出 helper 复审通过，无需追加修改。真实 Linux 格式样例核对 `stat` 第 4/6/22 字段分别为 ppid/session/start_ticks（截去 comm 后索引 1/3/19）；原始 vim 样例取得 5392/5392/82375，含括号 comm 样例也匹配。fdinfo 八进制读写标志与 inode 匹配可区分日志写入者和只读者；PID 复用后的 start_ticks 不符禁止发送信号。文件模型验证同 PID 的 setsid→owner 记录→exec、父进程 zombie/已回收而会话子进程仍活、晚出现的会话子进程、已观察到的脱离会话后代均正确处理，只读日志的其他任务未被选中。

TERM 10 秒后必要升级 KILL，最迟 15 秒结束轮询；无法停止的直接子进程不会进入 shell wait。实际 workflow 的 trap 文本顺序与条件已静态绑定，Python 文件/mock 模型覆盖原成功、业务失败 37、清理失败、两者均失败、wait 127、父进程早退六种情况；最终 rc 分别为 0/37/1/37/1/37，真实 shell/wait/signal/exec 调用为 0。进程退出尾部先写入再 finalize；无后续写入时 hash 稳定，cleanup 后追加会被 verify 拒绝。TCP LISTEN、TIME_WAIT、IPv6、UDP 格式与残留端口拒绝均已核对。

workflow 顺序保持：EXIT cleanup/finalize → always emulator verify → always Onexus cleanup → always secret audit → 清空临时环境 → 条件 seal → 条件 upload。实际 YAML 的 20 组条件求值通过：只有 emulator 与 Onexus 清理成功才 seal，audit 安全且 seal 成功才 upload；业务失败后安全退出仍可保留封存的失败证据。Onexus 清理退出码、audit 写入和最终 seal 时机已对照实际源码；seal 后没有本 job 的日志或审核写入步骤。本次未新增 cleanup/workflow 改动。

| 验证 | 结果 | 本 owner scratch/398 记录 |
|---|---|---|
| 原就绪回归 | 42/42 | `final-original.txt` |
| 冷启动回归 | 18/18（原 16 + 本次 2） | `final-cold.txt` |
| 原退出清理回归 | 17/17 | `final-cleanup.txt` |
| 独立 Linux 文件模型及前后故障复现 | 13/13；修前仅两个弹窗反例失败 | `independent-after.txt`、`independent-after/results.json` |
| 固定 73 条响应重放 | 7/7；每组前 73 条响应逐字节相同 | `replay-final.txt`、`replay-verification.json` |
| 实际 workflow 条件/退出模型 | 20 组条件 + 6 个退出分支通过 | `workflow-verification.json` |
| Python AST、YAML、LF/BOM、diff、保护范围与原证据 hash | 通过 | `scope-review.json` |

完整 scratch 路径：`C:/Users/HEI/.fastctx/world/conversations/codex-c315d991/scratch/398`。独立脚本为 `independent_398.py`、`workflow_398.py`；原始响应重放与范围校验脚本 `replay_398.py`、`review_scope_398.py` 从已读 389 脚本复制到本 owner scratch，改为本次精确工作树和基线，原 389 scratch 未写。Linux 样例来自固定公开 GitHub 文件 [prometheus/procfs fixtures.ttar](https://github.com/prometheus/procfs/blob/077bd05b4902acad5754999a3f2188a6c541144c/testdata/fixtures.ttar)，下载 URL/摘要记录在 `procfs-sources.json`；仅解析文本，未执行第三方代码或访问本机 `/proc`。

## 原证据、保护范围与云端待验

原始失败仍为 source `71a4df200c0598da40a419c9f1cc0418111d10b6` / run `46735646567` / attempt `1` / artifact `15542551010`。ZIP 149061 字节、163 条目 CRC 通过，SHA-256 `888bc5e960ffac71961cc1131a78fe8f37193039f5281467efbd41678ccc218c`。163 个展开文件摘要与 389 只读基线清单一致。旧源码重放仍在 44.425088245 秒返回 ParseError；修后附加合法新响应通过完整原交互门禁，持续 null-root 缺失在 360 秒失败；产品 ANR/crash、系统 ANR、未知授权窗口均优先拒绝。追加部分是明确标注的 synthetic mock。

原 `emulator-host.log` 仍为 14419 字节，前 14173 字节 SHA-256 `5f6d35ebaf2d6616d313dc234b0b9eada7d98ca30adeca4c12f247feee8b3c89`，完整 SHA-256 `3d81290cf4e3dde9b607af00453f2b5a7e01cbc17652a702120193a1ef16ca31`，封存后追加 246 字节的原失败未改写。

累计 diff 严格限指定六文件。workflow 仅 android-host-pair 的 389 接线变化；其余 jobs、顶层及该 job 的业务场景编排逐字节/结构相同。原 13 轮与配置 3 场景完整编排片段 SHA-256 保持 `05592b13168abc5f761f8a7929551bdad7fdd93505ee6c5ad3d91bd4eb4f7812`。Windows、scan、产品/JNI、单端 59 项名单、原 13+3 系统场景和最终 gate 未变；原型及其他 WIP 未写。

本机复审与修正完成。真实云端仍需主代理集成后的同 SHA、同 run/attempt 验证两端冷启动、单端 59 项与原 13+配置 3 场景、0 skip、实际批准/consent/VD、播放/输入/音量/PiP、原业务 rc、定向 TERM/KILL/wait、端口释放和最终 SHA256SUMS。原 382 双端 0/13 状态保持，mock ready 不计入云端通过。本任务不 push/dispatch/cancel，不派生或联系代理，不提交父仓。

## 提交交付

从固定基线 `56cbaae80a43895fd6259bc86fea5be226d44dd7` 按以下顺序集成：

1. `773dbaceeeaa95c9f2c3c6118213612c1b0ac2c3`：指定 389 提交 `4469876c2a53890561974b479c743dad36cfdec5` 在本基线上的无冲突拣选，六文件。
2. `282cbbf804db71bfc0241a6610b53db7669d0f28`：`fix: 阻断采样期间消失的未核实 Launcher 弹窗`，仅 readiness 五行与两项冷启动回归，共两文件 29 行新增。

分支 `codex/android-readiness-independent-review`，独占工作树 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-398-readiness-review`。本次修正已按精确两路径 `git add`、`git commit --only`；原 389 尚未集成时，主代理可按上列顺序拣选两个提交。

累计交付文件：

- `.github/workflows/media-control2.yml`
- `scripts/media/android_device_readiness.py`
- `scripts/media/android_device_readiness_diagnostics.py`
- `scripts/media/android_host_pair_cleanup.py`
- `tests/media/android-host/test_device_readiness_cold_boot.py`
- `tests/media/android-host/test_host_pair_cleanup.py`

提交后六文件全部 `i/lf w/lf`，无 BOM/CRLF；完整基线到 HEAD 的 diff 检查通过，工作树干净。`scope-review.json` 已重新绑定最终 HEAD；提交后保护范围、原证据与 LF/AST/YAML 检查通过。本报告是父仓唯一写入文件，父仓未提交。交付供主代理全文复审后集成。
