# 114：Android 证据不完整时阻止 hosted 误绿

- 审查与实现日期：2026-11-30
- 仓库：`Chenova-Oreach`，分支 `dev2`
- 范围：`tests/media/android-client/cloud_instrumentation.sh`、任务 114 记录和本报告。没有修改 workflow，也没有提交。

## 根因

任务 112 的 runner 会在 instrumentation/setup 返回失败码时继续尝试 `adb logcat -d` 和拉取设备文件，并生成采集状态与 SHA 清单。但 `final_exit_code` 只由 setup/instrumentation 决定：instrumentation 返回 0 且输出含 `OK (...)` 后，即使 logcat 失败、设备证据 pull 失败或拉取目录为空，脚本仍返回 0；Python 清单生成失败也只写错误文本，仍保留并返回 0。因此 `android-client` 可能成功结束，而 artifact 缺少必需诊断或有效校验清单。

`media-control2.yml` 中 Seal 与 artifact 上传使用 `if: always()`，只会在 job 失败后继续封存和上传已有文件，不会改变 runner 退出码。`windows-media-gate` 同样使用 `if: always()`，但会遍历 `needs` 并要求每个依赖的 `result == success`。因此让 runner 对证据不完整返回非零，就会使 `android-client` 失败并阻止最终 gate 误绿，无需调整 workflow。

## 修复

- setup 或 instrumentation 已有的非零码继续优先返回；logcat、pull、空证据与 manifest 故障都不会覆盖原始码。
- instrumentation 成功后，logcat 退出非零、pull 退出非零、pull 成功但证据文件数为零，分别进入 `collection.gate_failures` 并令最终状态非零。
- `collection-status.json` 将 `instrumentation.result` 与整体 `final_exit_code` 分开记录。测试成功但证据失败时仍显示 `instrumentation.result=passed`，同时记录 `logcat.state=collection_failed`、pull 状态和具体 `gate_failures`。
- 成功生成清单时，状态文件记录 manifest 已生成及 `collection-manifest.json` 路径；原有逐文件 hash 与 `SHA256SUMS` 流程保留。
- Python 清单生成失败时，若此前没有失败码则最终返回 1；已有 setup/instrumentation 失败码保持不变。脚本写入包含 manifest 失败码和最终退出码的 shell 回退状态，并移除可能已部分生成或已失效的 `collection-manifest.json`、`SHA256SUMS`，避免上传伪有效 hash。错误详情保存在 `collection-manifest-error.txt`。
- runner 失败日志区分 instrumentation 失败与日志、设备证据或清单生成失败。

## 验证

通过 `bash -n tests/media/android-client/cloud_instrumentation.sh` 与 Oreach 限定路径 `git diff --check`。目标脚本、任务和报告以 UTF-8/LF 保存，没有 CRLF。

九条 mock 使用 scratch 中固定的绝对路径 stub：`C:/Users/HEI/.fastctx/world/conversations/codex-aeb5b59d/scratch/task114-absolute-stubs/`。`BASH_ENV` 中的 `adb` 函数只调用绝对 `adb-stub`；`python3` 函数只调用绝对 Python 转发 stub 或固定返回 73 的失败 stub。测试子进程的 `PATH=/usr/bin:/bin` 不包含 Android SDK platform-tools，并预检了 `adb`、`python3` 都解析为 stub 函数。每个场景的 trace 均确认 instrumentation、logcat 和 pull 是经 stub 执行。没有调用本机 adb、adb.exe、emulator、Gradle、应用、媒体、Sunshine/Moonlight、驱动或项目构建。

| 场景 | 预期/实际 runner 码 | 状态要点 | Hash 检查 |
| --- | ---: | --- | --- |
| 测试成功，logcat 与设备证据完整 | 0 / 0 | instrumentation `passed`；logcat `collected`；pull `collected`；无 gate failure | manifest 与 `SHA256SUMS` 全部复算匹配 |
| 测试成功，logcat 失败 | 1 / 1 | instrumentation 仍为 `passed`；logcat `collection_failed`；记录 `logcat_failed` | 全部复算匹配 |
| 测试成功，设备证据 pull 失败 | 1 / 1 | pull `pull_failed`；记录 `device_media_evidence_pull_failed` | 全部复算匹配 |
| 测试成功，pull 成功但证据为空 | 1 / 1 | pull `pulled_empty`；记录 `device_media_evidence_empty` | 全部复算匹配 |
| instrumentation 原始码 19，日志和设备证据完整 | 19 / 19 | instrumentation `failed`；收集完整 | 全部复算匹配；失败输出保留 |
| instrumentation 原始码 19，设备证据 pull 失败 | 19 / 19 | pull `pull_failed`；保留 pull stderr 与失败状态 | 全部复算匹配；instrumentation 码未被覆盖 |
| 测试与收集成功，manifest generator 返回 73 | 1 / 1 | manifest `generation_failed`，状态和错误文本包含 73 | 无效 manifest/SHA 文件被移除，状态声明 `sha256_file=null` |
| instrumentation 原始码 19，manifest generator 返回 73 | 19 / 19 | manifest `generation_failed`；保留 instrumentation 码 19 | 无效 manifest/SHA 文件被移除 |
| 设备证据 pull 失败且 manifest generator 返回 73 | 1 / 1 | 同时记录 pull 与 manifest failure | 无效 manifest/SHA 文件被移除 |

六个清单可正常生成的场景逐项核对 manifest 中的路径、文件大小、SHA-256，并重新计算 `SHA256SUMS` 每一项；状态文件与 manifest 本身都包含在 sums 中。三条 generator 故障场景均确认回退状态 JSON 可解析、最终码非零且部分 hash 文件已移除。失败 instrumentation 文本、logcat 错误和 pull stderr 均保留。

## GitHub-hosted 重验

修复仍在未提交工作树；当前没有包含该改动的新 SHA 或 hosted 结果。提交到 `dev2` 后运行：

```bash
gh workflow run media-control2.yml \
  --repo chenming0v0/Chenova-Oreach \
  --ref dev2

gh run list \
  --repo chenming0v0/Chenova-Oreach \
  --workflow media-control2.yml \
  --branch dev2 \
  --limit 5

gh run view <RUN_ID> \
  --repo chenming0v0/Chenova-Oreach \
  --json headSha,status,conclusion,jobs

gh api repos/chenming0v0/Chenova-Oreach/actions/runs/<RUN_ID>/artifacts \
  --jq '.artifacts[] | select(.name | startswith("media-android-client-")) | .name'

gh run download <RUN_ID> \
  --repo chenming0v0/Chenova-Oreach \
  --name media-android-client-<RUN_ID>-<RUN_ATTEMPT> \
  --dir .local/control2-ci/android-client-<RUN_ID>
```

先核对 run 的 `headSha` 包含本修复。成功样例必须满足 `final_exit_code=0`、instrumentation 为 `passed`、logcat 为 `collected`、设备证据为 `collected` 且 `file_count > 0`、`gate_failures=[]`；在 `SHA256SUMS` 所在目录运行 `sha256sum -c SHA256SUMS`。失败样例必须令 `android-client` job 失败；若 instrumentation/setup 有原始码，状态和 step 退出码都应保留该码。Seal/upload 继续上传诊断，`windows-media-gate` 应因依赖 job 的 `result=failure` 而失败。
