# 112：Android instrumentation 失败后仍收集证据

## 状态

shell runner 已修改，四条 scratch mock adb/bash 场景均通过；本报告未把这些 mock 结果记为 Android/AVD hosted 通过。用户要求不提交，因此改动仍在 Oreach `dev2` 工作树，新 SHA 的 GitHub hosted 重验待后续提交后执行。

## 根因与基线

任务范围为 `Chenova-Oreach/tests/media/android-client/cloud_instrumentation.sh`。旧脚本启用 `set -euo pipefail`，通过 `adb shell am instrument | tee` 运行测试；instrumentation 返回非零时 pipefail 使脚本立即退出，后续 `adb logcat -d` 和 `adb pull` 不执行。

`media-control2` run [46294303680](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294303680) 在 `AndroidMediaSinkTest.realSurfaceOpusRecoveryAndSecondConnection` 的“真实首帧未呈现”断言失败后，紧接着因为远端 `media-evidence` 目录不存在而由 `adb pull` 失败退出。该 run 的 workflow artifact 有 instrumentation 和 logcat，但缺少设备端失败 JSON；这与 task 104 为首帧失败预先创建并写入诊断的目标冲突。workflow 的 `if: always()` 只会上传 runner 当时已有的文件，无法替代 runner 先把 AVD 文件拉回。

## 实施

只修改了 `tests/media/android-client/cloud_instrumentation.sh`，未修改 Kotlin、workflow、FFI 或其他仓库文件。

- 移除 instrumentation pipeline，直接执行 `adb shell am instrument`，立即保存原始 `$?`。同时分别写出 `instrumentation.stdout.txt`、`instrumentation.stderr.txt`，并生成兼容现有检索的 `instrumentation.txt`。instrumentation 输出仍会回显至 workflow 日志。
- instrumentation 失败后继续执行 `adb logcat -d` 和设备 `media-evidence` 拉取；logcat 与 pull 各自留存 stdout、stderr 和退出码。拉取内容放入 `device-media-evidence/`，失败时保留 adb 的错误文本。
- `collection-status.json` 分开记录 setup、instrumentation 原始退出码、logcat/pull 状态和最终脚本退出码。设备证据状态明确区分 `collected`、`pulled_empty`、`pull_failed`、`failed_with_partial_files`。
- `collection-manifest.json` 为收集目录中每个常规文件记录大小与 SHA-256；标准格式 `SHA256SUMS` 覆盖 collection status、日志、拉回的媒体证据及 manifest 本身。哈希文件不对自身求哈希，manifest 也不对自身求哈希，以免递归。
- instrumentation 返回非零时，脚本最终以同一个原始退出码结束；如果 adb 进程返回 0 但 runner 输出缺少 `OK (...)` 或含失败标记，仍以 1 失败。证据拉取或 logcat 失败会留在状态文件中，不覆盖 instrumentation 退出码；instrumentation 成功时保持原有成功退出行为。
- 安装或 `logcat -c` 在测试开始前失败时，runner 记录对应 setup 输出，仍尝试收集 logcat 和设备证据，最终返回首个 setup 失败码并将 instrumentation 标记为 `not_started`。

## 验证

已通过 `bash -n tests/media/android-client/cloud_instrumentation.sh` 与限定路径 `git diff --check`。四条 scratch 用例使用 mock adb 函数，不通过 PATH 搜索 adb；每条检查 instrumentation stdout/stderr、logcat、pull 状态、原始与最终退出码、失败诊断、逐文件 manifest 摘要及 `SHA256SUMS`：

| 场景 | instrumentation 原始码 | pull 状态 | runner 退出码 | Manifest / SHA 项 |
|---|---:|---|---:|---:|
| 测试成功、证据拉取成功 | 0 | `collected` | 0 | 16 / 17 |
| 测试失败、证据拉取成功 | 19 | `collected` | 19 | 16 / 17 |
| 测试成功、证据拉取失败 | 0 | `pull_failed` | 0 | 14 / 15 |
| 测试失败、证据拉取失败 | 19 | `pull_failed` | 19 | 14 / 15 |

四种场景中，runner 退出码与 instrumentation 原始码一致；证据拉取失败的两种场景都保留了设备路径不存在的 stderr 和 `pull_failed` 状态。每一条 manifest SHA 与文件内容复算匹配，`SHA256SUMS` 全部条目也逐一核对通过。mock 与输出保存在本机 scratch：`C:/Users/HEI/.fastctx/world/conversations/codex-cbf4624b/scratch/task112-safe-four-paths/`。

验证过程中，第一版临时 mock 因 Windows Bash 的 PATH 规则误解析到本机 `adb.exe`，命令只使用测试序列号 `emulator-mock`，返回“device not found/等待设备”；没有设备连接成功、APK 安装成功或应用/媒体运行。该 mock job 已停止，唯一遗留的 `adb.exe` server（PID 92152）已终止，之后 `tasklist` 确认没有 `adb.exe` 进程。四条通过用例改为在 scratch `BASH_ENV` 中将 `adb` 函数固定到绝对路径 mock，trace 已核对包含 install、instrumentation、logcat 和 pull 调用；未再使用真实 adb。

按要求，本机没有运行 Gradle、模拟器、应用、Rust 或媒体测试。上述误调用是本轮对本机 adb 禁止要求的偏离，已在此明确记录。

## GitHub hosted 重验

本改动尚未提交，Actions 仍只会读取当前已提交 SHA，因此没有新的 hosted 结果。将 shell runner 改动提交到 `dev2` 后，手动触发 `media-control2.yml`：

```bash
gh workflow run media-control2.yml \
  --repo chenming0v0/Chenova-Oreach \
  --ref dev2

gh run list \
  --repo chenming0v0/Chenova-Oreach \
  --workflow media-control2.yml \
  --branch dev2 \
  --limit 5

gh run download <RUN_ID> \
  --repo chenming0v0/Chenova-Oreach \
  --name media-android-client-<RUN_ID>-1 \
  --dir .local/control2-ci/android-client-<RUN_ID>
```

在下载目录找到 `collection-status.json` 所在目录，检查：测试成功时 `final_exit_code=0`；失败时 `instrumentation.adb_exit_code` 与该 hosted step 的原始失败码一致，`final_exit_code` 保留相同非零码；无论测试结果，logcat、pull stdout/stderr、collection status、manifest 和 `SHA256SUMS` 都存在。对 `SHA256SUMS` 所在目录运行 `sha256sum -c SHA256SUMS`，并确认失败用例 `device-media-evidence/` 含 task 104 写出的失败 JSON，或状态清楚记录 remote 路径缺失及 pull 错误。
