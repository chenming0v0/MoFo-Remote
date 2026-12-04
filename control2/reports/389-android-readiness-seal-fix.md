# 389：Android 冷启动采样与退出封存竞态修复

## 实施前方案、基线与独占范围

执行 owner：`codex-bfa45a4d`。任务依据 `control2/tasks/389-android-readiness-seal-fix.md`；已全文读取 CLOUD-ONLY、382 最终报告、335 报告，以及当前 readiness、diagnostics、I/O 和 android-host-pair workflow 实际逻辑。不派生或联系其他代理。

基线固定为 `f0e76a14ca2ba02813cda5e985ea3d4d840595e2`。从该提交创建独占工作树 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-389-readiness`，分支 `codex/android-readiness-seal-fix`。现有 Oreach 工作区干净；父仓已有报告和其他任务 WIP，原样保留。374 的 59 项名单、原 13 轮与配置 3 场景均以此基线为准。

精确实现写集：

- `scripts/media/android_device_readiness.py`
- `scripts/media/android_device_readiness_diagnostics.py`
- `scripts/media/android_host_pair_cleanup.py`（必要的独立退出 helper）
- `tests/media/android-host/test_device_readiness_cold_boot.py`
- `tests/media/android-host/test_host_pair_cleanup.py`
- `.github/workflows/media-control2.yml` 中 android-host-pair 的冷启动、cleanup、seal 接线及对应纯 Python 检查。

父仓仅写本报告。387 的 Windows probe workflow 段、其他 Windows jobs、scan、产品媒体/JNI、59 项名单、16 个系统场景、总 gate 均不在写集。原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)` 只读。

行尾基线：`.gitattributes` 为 text/auto + LF；readiness、diagnostics、原回归和 workflow 均 i/lf、w/lf，`git diff --check` 通过。新文件显式 UTF-8/LF；最终逐文件复核 BOM、CRLF 与 diff 范围。

实施顺序：

1. 复核 382 精确 ZIP、73 条原始响应与封存后追加日志，只读保留原始证据。临时验证与 mock 输出统一放本会话 scratch/389。
2. 在原 monotonic 总预算内，仅将 boot/preflight 的明确 null-root 或精确本次路径缺失视为可重采样。每次沿用唯一 XML 路径，保存前后 window/process/logcat、PNG、dump/read 原始响应和快照状态。诊断先拒绝产品/系统 ANR、crash 与未知授权窗口；其他 XML 错误照常阻断。有效 hierarchy 后继续原 HOME→Settings→HOME 和稳定性检查。
3. 原样重放 73 条响应到基线复现 ParseError，再对修后代码重放：追加合法新快照可进入原完整门禁，持续缺失耗尽原预算仍失败；注入产品/系统故障、授权窗口、旧 XML 与普通坏 XML 验证拒绝优先级。
4. 将本任务两台 emulator 启动到独立进程会话，记录精确 PID 身份。既有 EXIT trap 调用有界 TERM/等待、必要定向 KILL/等待，收集本任务会话与证据日志写入进程、退出状态和端口检查，随后由 shell wait 回收原子进程并保留业务 rc。cleanup 失败使原成功变失败，原失败码优先保留。
5. audit/seal 前独立核验所有证据写入进程已停止及 Onexus cleanup 成功；封存与上传以该结果为前提。用 Python/mock 复现退出追加发生在 seal 前、最终摘要稳定、清理失败保留原错误和定向终止范围。
6. 运行与本次改动直接相关的纯 Python 原回归、新回归、精确重放和静态 workflow/范围校验。用精确路径 git add、git commit --only；提交后报告完整 SHA、变更文件、验证结果与同 SHA 云端原 13+配置 3 场景待验状态。

执行约束：本机仅 Git、文件读取/编辑及 Python 文件、归档、hash、静态/mock。禁止 ADB、模拟器、服务、应用、媒体、浏览器、编译、Cargo/rustfmt、Node、Java/Gradle、FFmpeg；不 push/dispatch/cancel，不 clean/reset --hard/rm -rf。

## 原始证据核验

已复核 `source=71a4df200c0598da40a419c9f1cc0418111d10b6 / run=46735646567 / attempt=1 / artifact=15542551010`。原 ZIP 为 `C:/Users/HEI/.fastctx/world/conversations/codex-b727c1bc/scratch/382/archives/15542551010.zip`，149061 字节，SHA-256 `888bc5e960ffac71961cc1131a78fe8f37193039f5281467efbd41678ccc218c`，163 条目 CRC 全通过。

第 69 条 ui-dump rc=0、stderr 精确为 `ERROR: null root node returned by UiTestAutomationBridge.`；第 70 条 cat rc=0、stdout 为本次路径 `No such file or directory`。原终态 `blocked / invalid_diagnostic:ParseError`，耗时 44.42508824500004 秒，总预算 360 秒。13 个系统轮次均未开始。

`emulator-host.log` 全长 14419 字节，完整摘要 `3d81290cf4e3dde9b607af00453f2b5a7e01cbc17652a702120193a1ef16ca31`；前 14173 字节摘要精确等于原清单 `5f6d35ebaf2d6616d313dc234b0b9eada7d98ca30adeca4c12f247feee8b3c89`。末尾 246 字节为 emulator/pulseaudio/netsim 退出追加。

## 实现与最终本机验证

冷启动重采样限 `phase=boot / stage=preflight / 尚未取得有效 hierarchy`，仍使用原 monotonic 截止、最多 360 秒、每次命令最多 15 秒与剩余预算较小值，每次 pause 最多 2 秒。仅接受精确 null-root 或本轮唯一 XML 路径的缺失；null-root 携带合法旧 XML 时丢弃旧 XML，其他 ParseError 仍阻断。有效 hierarchy 后执行原 HOME→Settings→HOME 与 stable-home；pre-case 或已观察到有效 hierarchy 后的采样缺失直接失败。

每次保存前后 window/process/logcat、PNG、dump/read stdout/stderr、命令 rc/起始时间、boot 状态及 diagnosis/resample。合并采样前后已记录故障进行优先拒绝；产品故障优先于系统故障；未知授权/前台窗口以及无法核实的 launcher 弹窗不能被重试或 HOME 掩盖。原一次 launcher 恢复逻辑及全部原回归保留。

退出 helper 由 wrapper 在 exec emulator 前执行 setsid，记录同一个 PID、session、start_ticks。EXIT trap 按本任务身份、会话/子进程与 emulator 日志可写句柄定位目标，TERM 观察最多 10 秒，必要时对仍存活的精确 PID KILL 再观察最多 5 秒；shell 仅对已确认退出的原子进程执行 wait，记录退出码。保存 `emulator-*-owner.json`、`emulator-stop.json`、`emulator-stopped-pids.txt`、`emulator-waits.tsv`、`emulator-cleanup.json`、`emulator-seal-check.json`，包含定向信号、存活/退出进程、5554/5555/5556/5557 中已启动角色端口及稳定日志摘要。

业务非零码优先返回；清理失败把原成功改为失败。独立 verify 在 audit 前重新检查所有相关进程、日志写入者、端口及 cleanup 后的日志摘要；seal 需 emulator verify 与 Onexus cleanup 都成功，upload 需 audit 安全且 seal 成功。清理失败不产生可冒充稳定封存的上传产物；已经安全退出的业务失败仍保留失败证据并正常封存。

最终纯 Python 验证（均使用 `python -B`）：

| 验证 | 结果 | 记录 |
|---|---|---|
| 原 `test_device_readiness.py` | 42/42 通过 | scratch/389/final-original.txt |
| 新 `test_device_readiness_cold_boot.py` | 16/16 通过 | scratch/389/final-cold.txt |
| 新 `test_host_pair_cleanup.py` | 17/17 通过 | scratch/389/final-cleanup.txt |
| 原始响应重放与故障反例 | 7/7 通过，每组前 73 条原始响应逐字节核对 | scratch/389/replay-verification.json |
| Python AST、workflow YAML、LF/BOM、精确写集、原证据 hash | 通过 | scratch/389/scope-review.json |

上表 scratch 根目录为 `C:/Users/HEI/.fastctx/world/conversations/codex-bfa45a4d/scratch/389`。临时脚本为该目录的 `replay_389.py`、`review_389.py`；新回归是交付源码。真实 ADB、模拟器、应用、媒体及服务调用数为 0，重放中的 subprocess 入口全部设为抛错；退出测试中的信号/exec 操作均 mock。

精确重放结果：

| 响应序列 | 结果 | mock 总耗时 |
|---|---|---:|
| 失败源码原 73 条（与 f0e76a 基线三个 readiness 模块逐字节相同） | `blocked / invalid_diagnostic:ParseError`，原故障复现 | 44.425088245 秒 |
| 修后原 73 条 + 合法新快照及交互响应 | `ready / system_ui_ready`，6 个快照，完整原交互门禁 | 49.585088245 秒 |
| 修后原 73 条 + 持续 null-root/本次 XML 缺失 | `blocked / total_budget_exhausted`，144 个快照，无交互输入 | 360 秒 |
| 原 73 条 + 产品 ANR | `blocked / product_failure`，无交互输入 | 46.645088245 秒 |
| 原 73 条 + 系统 ANR | `blocked / system_failure_requires_fresh_boot`，无交互输入 | 46.645088245 秒 |
| 原 73 条 + 产品 crash | `blocked / product_failure`，无交互输入 | 46.645088245 秒 |
| 原 73 条 + 授权窗口 | `blocked / unhandled_foreground_window`，无交互输入 | 46.645088245 秒 |

追加响应均为明确标注的 synthetic mock，仅证明修复后门禁逻辑，真实云端就绪仍待新 SHA 运行。原 ZIP 与 163 个展开证据文件摘要均未改。

退出回归覆盖 TERM 后延迟日志追加、10 秒后定向 KILL、后出现/脱离原会话的本任务子进程、原业务失败 37 保留、原成功遇清理失败转 1、未 wait 或 127 拒绝、残留端口、cleanup 后再追加拒绝 seal、PID 复用不误杀、未启动模拟器的失败证据可封存。附加文件模拟直接检验 /proc stat 身份、可写与只读日志句柄区分、LISTEN 与 TIME_WAIT 区分，以及 wrapper 在同 PID 下 setsid→记录→exec 的顺序。

范围复核：只有 `android-host-pair` job 改变；其余 jobs（含 Windows/scan/总 gate）及 workflow 顶层逐字节/结构核对相同。原 13 轮及配置 suite 完整编排片段 SHA-256 修前修后均为 `05592b13168abc5f761f8a7929551bdad7fdd93505ee6c5ad3d91bd4eb4f7812`；单端 59 项对应 job、产品/JNI、16 系统场景源码未变。六文件 UTF-8/LF，无 BOM/CRLF，diff 检查通过。

## 同 SHA 云端待验

交付代码与本机静态/mock 验证已完成；真实云端必须使用包含本次提交的新 SHA、同 run/attempt 的来源证据，验证 host/client 顺序冷启动及完整就绪门禁，单端 59 项、原 13 轮 + 配置 3 场景全部执行且 0 skip，保留批准/consent/VD、播放/输入/音量/PiP、原业务退出码、定向 TERM/KILL/wait、端口释放及最终完整 SHA256SUMS。原 382 的 0/13 状态保持，不以 mock ready 计作云端通过。本任务不 push/dispatch/cancel。

## 提交交付

完整提交 SHA：`4469876c2a53890561974b479c743dad36cfdec5`。

提交标题：`fix: 修复Android冷启动采样与退出封存竞态`。分支 `codex/android-readiness-seal-fix`，父提交为指定基线 `f0e76a14ca2ba02813cda5e985ea3d4d840595e2`。

独占工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-389-readiness`。已按六个精确路径 `git add` 和 `git commit --only`；提交后工作树干净。六个文件如下：

- `.github/workflows/media-control2.yml`
- `scripts/media/android_device_readiness.py`
- `scripts/media/android_device_readiness_diagnostics.py`
- `scripts/media/android_host_pair_cleanup.py`
- `tests/media/android-host/test_device_readiness_cold_boot.py`
- `tests/media/android-host/test_host_pair_cleanup.py`

提交前 staged diff 与提交后 `git diff HEAD^ HEAD --check` 均通过；六文件 index/worktree 均 LF。提交后重新运行范围/来源审查并更新 `scope-review.json`，已绑定交付 HEAD。最终测试退出码在 `final-test-exit-codes.json`，全部为 0。

本任务父仓只写本报告，不提交父仓；既有 WIP 保留。未派生或联系其他代理，未修改原型，未 push/dispatch/cancel。未在本机执行 ADB、模拟器、服务、应用、媒体、浏览器或编译。
