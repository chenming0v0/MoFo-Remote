# 335：云端 Android 设备就绪 helper

## 实施前基线与独占范围

- 父仓 HEAD：`7dfa21abdbfa941c014e5c1b58c19bd49dd4cdc5`；父仓已有报告 WIP，保留原状。
- Oreach 当前 `dev` / HEAD：`0d2521723432a8b215d7d31fcf81f1d227b0beda`；实施前工作区干净，`git diff --check` 通过。
- 独占 owner：本任务会话 `codex-24c1d585`；不派生、不联系其他代理。
- 独立工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-335-android-readiness`，分支 `codex/android-cloud-readiness`，从上述 dev HEAD 建立。
- 实现写集：`scripts/media/android_device_readiness.py`、必要的 `android_device_readiness_*.py` 同前缀模块、`tests/media/android-host/test_device_readiness.py`、`tests/media/android-host/DEVICE_READINESS.md`。本报告按任务明确要求在父仓维护。workflow、配对编排、产品与测试断言全部只读。
- 行尾：`.gitattributes` 要求 LF；已查 workflow、scripts/media/README.md、android-host/README.md、cloud_pair.py 的 index/worktree 均为 LF。新实现显式写 LF，提交前检查 BOM/CRLF/diff。

## 当前逻辑与证据复现

`media-control2.yml` 基线 1061–1064 行同时启动两个 Pixel2 / Google APIs / API34 / x86_64 AVD；1068–1085 行分别 wait-for-device / 等 sys.boot_completed，随后 keyevent 82 和动画配置，没有验证 launcher 或 Settings 真正可交互。`cloud_pair.py` 基线 284–302 行开始安装、identity instrumentation、启用系统无障碍；没有每轮设备健康前置门禁。

复用原 ZIP：`C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/331-android-host-pair-164.zip`。33834103 字节、SHA256 `6cefb801fd41001eeffdf96433fcaa125931951f0011c36492d35b358a190a3f`、218 条目 CRC 全通过。来源 `16424e0d7d73e66cf15f9ba39ad5a0b6fe53f54e` / run `46718540953` / attempt `1` / host `emulator-5554`。

临时归档验证脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-24c1d585/scratch/verify_335_archive.py`；解析六份 host-files.tar 内 ui-action-failure.xml 和两份外层 accessibility-settings.xml，八项均确认为 Android 系统 alertTitle `Pixel Launcher isn't responding`，并有 `android:id/aerr_close`。归档复现摘要与原 XML 保存在同 scratch 的 `335-evidence/`。

host logcat 明确记录 launcher 进程 1087 的无焦点 Input dispatching timeout，同时记录 `com.google.android.gms.persistent` 进程 1424 的 SIM_STATE_CHANGED 广播 ANR。模拟器日志报告启动约 48.82 秒完成，仍不能证明系统交互健康。日志有负载值但没有足以确定资源不足为根因的对照实验。

## 实施方案

1. 将云端环境校验与 ADB 执行集中封装；真实执行仅允许 GitHub-hosted Linux，验证运行身份，拒绝本机与 self-hosted。本机只允许纯函数与注入 mock，CLI 不提供绕过开关。
2. 使用一个 monotonic 总截止时间覆盖 boot、探测、证据采集、恢复与稳定观察。保存 source/run/attempt/serial/phase、boot id、命令退出码和输出、UI XML/PNG、window/process/logcat 诊断及哈希索引。
3. 在 UI 操作前检查原始窗口、UI 和 ANR/崩溃记录；仅在精确系统弹窗、launcher 进程和窗口身份一致时允许一次定向 launcher 恢复。产品、未知应用、授权框和其他系统服务 ANR 阻断；系统服务 ANR 返回需要新的健康启动，不自动反复重启。
4. 验证 HOME 与系统 Settings 交互、焦点和连续健康观察；恢复后重新完整检查。每轮仅在业务 instrumentation/授权前调用，不在业务超时后自动恢复重跑。
5. 添加纯 Python mock 回归，涵盖健康、确证 launcher 恢复、产品/未知/系统服务阻断、恢复耗尽、总预算、工具失败、证据来源及本机零 subprocess。使用真实八项 XML/日志做临时分类复现。
6. 交付精确接线点与云端命令；建议先启动 host 并完成健康检查，再启动 client 并检查，最后复核双端。顺序启动用于减少同时冷启动干扰并隔离诊断，实际改善待新的同 SHA 云端运行确认。

## 最终交付

- 提交：`bdd68a69ac7ff53a2cd691d7c83b50f54e4aab92`，`fix: 增加云端 Android 设备就绪门禁`。
- 分支：`codex/android-cloud-readiness`，基于 `0d2521723432a8b215d7d31fcf81f1d227b0beda`。
- 工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-335-android-readiness`；限定五个路径 `commit --only`，提交后 `git status --short` 无输出。
- 文件：`scripts/media/android_device_readiness.py`（219 行）、`scripts/media/android_device_readiness_diagnostics.py`（112 行）、`scripts/media/android_device_readiness_io.py`（129 行）、`tests/media/android-host/test_device_readiness.py`（458 行）、`tests/media/android-host/DEVICE_READINESS.md`（113 行）。均为新增文件。

实际实现提供 GitHub-hosted Linux 强制执行边界；每次命令前检查实际平台和 runner 环境，首次 ADB 前核对 HEAD、GITHUB_SHA 与 helper 文件的已提交状态。CLI 没有 mock/跳过开关，本机回归通过 Python runner 注入并把真实 subprocess.run 设为报错。

每个设备调用只有一个总预算（默认 180 秒、上限 360 秒），命令上限为剩余预算内的 15 秒；boot、原始诊断、恢复与稳定观察共享截止时间。仅精确匹配系统弹窗、焦点、进程 PID 与日志 ANR 后允许一次固定包 force-stop；操作前再核验身份，恢复失败保留原原因并在剩余预算内尝试后置采证。产品/未知故障、授权窗口、系统服务 ANR、缺失工具、超时及采证错误都保持阻断。就绪必须通过 HOME → Settings → HOME 输入及重复桌面观察。

## 验证结果

1. `python -B tests/media/android-host/test_device_readiness.py --work C:/Users/HEI/.fastctx/world/conversations/codex-24c1d585/scratch/mock-335-final -v`：42 项全部通过；输出目录包含各 mock 场景的命令、诊断、恢复、身份与哈希证据，明确标注 injected-mock。
2. 精确 ZIP 复用、大小/SHA256、218 条目 CRC、六份 tar 内 XML 加两份外层 XML：八项相同 launcher 系统弹窗断言通过。
3. `C:/Users/HEI/.fastctx/world/conversations/codex-24c1d585/scratch/replay_335_diagnostics.py`：对八份原 XML/logcat 使用实际 helper 分类器重放，均返回 `system_failure_requires_fresh_boot`；window/ps 明确注入 mock，因为原 ZIP 没有相应快照，不将其作为历史证据。结果在 `335-evidence/replayed-diagnostics.json`。
4. `C:/Users/HEI/.fastctx/world/conversations/codex-24c1d585/scratch/review_335_scope.py`：Python AST、UTF-8 无 BOM、LF、精确五文件写集、文件 SHA256 检查通过；摘要在 `335-evidence/scope-review.json`。
5. `git diff --cached --check`、提交后 `git diff HEAD^ HEAD --check` 通过；五文件均 i/lf、w/lf。与基线相比，workflow、tests/media/app、androidApp、composeApp、shared、engine 无差异，原 Android 功能、审批、UI 搜索预算及媒体断言源码保持原状。

## 准确接线接口

完整命令和片段见工作树 `tests/media/android-host/DEVICE_READINESS.md`。

- workflow 基线 1061–1085 行：先启动 host 并记录 PID，调用 helper `--serial "$host_serial" --phase boot --label initial-host --timeout 360 --output "$root/readiness/boot-host"`；成功后才启动 client，并对应调用 boot-client。用这两个调用替换原独立 wait-for-device/boot flag 预算。维持原 KVM、image、emulator 参数和失败 cleanup；原 API/ABI、动画配置保留。
- 每轮 `cloud_pair.py` 基线 `main()` 284 行 `try:` 内、291 行安装/identity instrumentation 循环之前：对 host/client 依次执行 `python -B <helper> --serial <serial> --phase pre-case --label <case/audio/role> --timeout 90 --output <case-root>/readiness/<role>`，`subprocess.run(..., check=True)`，让失败进入原 traceback/收集/run-status=failed 路径。
- 所有 helper 调用必须在系统无障碍授权、录屏和业务 instrumentation 之前；不得用来在业务超时后恢复并自动重跑。
- 启动和每轮证据放在现有 artifact 根目录内，沿用递归脱敏、upload_safe 和最终 seal。现有 artifact audit 会刷新各目录 SHA256SUMS；最终文件按该摘要校验，result.files 保留采集时摘要。

## 待云端状态

本次交付完成了 helper、纯 Python 回归、精确归档复现及接线说明；真实 ADB/AVD、恢复有效性及完整同 SHA 双端验收等待主代理接线后的 GitHub-hosted run。原失败归档包含 GMS persistent ANR，必须另起新的健康启动；不能仅关闭 launcher 弹窗就继续计算通过。建议顺序冷启动以隔离启动干扰，现有证据尚不能证明 CPU/内存不足为根因。

全程未派生或联系代理、未编辑 328 写集、未访问原型作修改、未 push/dispatch；本机仅进行文件/Git/Python 归档、hash、静态及注入 mock 操作。父仓其他既有 WIP 保留；本报告按任务要求留在父仓。
