# 任务201：Oreach dev2 CI 失败复盘

复盘日期：2026-11-30（Asia/Shanghai）。唯一工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。目标仓：`chenming0v0/Chenova-Oreach`，分支 `dev2`。

## 结论

旧 SHA `58441e1939e7f8b60dda4ca2244ac47daeeecdef` 的两个失败 run 分别暴露了三项不同状态：

- Transport QUIC/Tailnet matrix 的共同静态 pin 断言已有当前本地修复覆盖。旧校验把 `959f725...` 写死，但同 SHA workflow 实际 pin 为 `acd6a029...`；两个 matrix job 因此都没进入编译或真实传输测试。当前 diff 依据 `cloud_evidence.py` 的 `ORNOVA_SHA` 与 workflow checkout ref 做精确交叉核对，静态校验通过。
- `tailnet-consent` 的 pending 到期场景仍未解决。旧 SHA hosted run 中 `tailnet_pending_expires_and_never_revives` 在真实 Tailnet session 启动成功、同 suite 其他三项通过的情况下，等候 `state=expired` 70 秒后仍超时。相关测试/support和实际 signaling 控制流未被本地 diff 修改；当前没有修复证据。
- Windows Sunshine 的 gettext 签名源码归档失败已有 task194 本地修复及针对性 fixture 证据，但没有新 SHA Windows hosted 验收。签名在旧失败中是有效且完全信任；失败发生在旧源码归档实体验证器。

另外，task192 的标准 hosted Windows 交互媒体验收接线也尚未运行在新 SHA。Transport pin 已更新到已通过的 Ornova SHA `b48125bf327183d352675bf034823ddd6eb9312f`，但 Oreach Cargo.lock 仍指向 `acd6a029...`，所以完整 Oreach hosted 验收必须等 hosted lock-refresh 候选经审查并回填后进行。

## 分支、dirty diff 与输入 revision

GitHub Oreach `dev2` ref 与本地 HEAD 均为：

`58441e1939e7f8b60dda4ca2244ac47daeeecdef`

两目标 run 均是 `pull_request` event、attempt 1、head branch `dev2`、head SHA `58441e...`。远端在复盘结束的只读查询中仍指向该旧 SHA；当前本地更改尚未形成新提交。

Oreach dirty tree 包含大量并行 staged/unstaged/untracked 文件。本轮对当时快照留存只读二进制 diff 于会话 scratch，未写回仓库：

- 未暂存 `git diff HEAD`：469802 bytes，SHA256 `f9d012b47d4c2fac9e3debe4c7ddf18e04e5ad6147302a5b3be73c7878e694bd`。
- index diff：28327 bytes，SHA256 `6644e55bd55e09f92e177765d371bb9fe2ad56c080adc25e36a8e124aaef7c8f`。

这些是本次读取的状态指纹；不代表这些改动已经独立审核或适合一次性提交。关键路径行尾均为 UTF-8/LF，无 CRLF。

Ornova 依赖侧已有完整成功结果：其远端 `dev2` 为 `b48125bf327183d352675bf034823ddd6eb9312f`。push run [46384477850](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46384477850) attempt 1 的 branch-policy、lock、source、Linux、Windows、Android、`turn-relay`、final `gate` jobs 全成功；PR run [46384486049](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46384486049) attempt 1 全成功。该 SHA 是 Oreach 当前本地统一 pin 的目标。

Oreach 当前本地 task179 接点如下：

| 文件 | 当前工作树 pin | HEAD 旧值/状态 |
|---|---|---|
| `engine/Cargo.toml` | `b48125bf327183d352675bf034823ddd6eb9312f` | 旧值 `acd6a0291b26f33d301587065ccc170a17cc8417` |
| `.github/workflows/media-transport-control2.yml` | `b48125...` | 旧值 `acd6a...` |
| `tests/media/transport/cloud_evidence.py` | `b48125...` | 当前正向预期从此处读取 |
| `tests/media/transport/README.md` | `b48125...` | 旧值 `acd6a...` |
| `tests/media/transport/static_check.py` | AST 提取 `ORNOVA_SHA` 并检查 workflow pin 相等 | HEAD 直接硬编码 `959f725...` |
| `engine/Cargo.lock` | **仍是 `acd6a...`** | 与 manifest 的 `b48125...` 不一致 |

在当前复核快照中，`python -B tests/media/transport/static_check.py` 成功；`python -B engine/ci/check_transport_lock.py` 按设计失败，准确报告 manifest=`b48125...`、lock=`acd6a...`。这是已知的 lock-refresh 前置状态，不能记作 lock 已更新。Oreach 远端仍为旧 SHA，因此无新 SHA hosted 结果。

## Run 46363099098：六通道媒体传输

[GitHub Actions run 46363099098](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46363099098) — workflow `Control2 six-channel media transport`，`.github/workflows/media-transport-control2.yml`，`pull_request`，attempt 1，head SHA `58441e...`，结论 failure。

| Job | Job ID | hosted 结果 | 原始失败证据 |
|---|---:|---|---|
| `branch-policy` | `141662506673` | success | 通过。
| `transport (quic)` | `141662536181` | failure | Step `Check static ABI and cloud contracts` 的 `tests/media/transport/static_check.py:28` 因硬编码 `ref: 959f725...` 断言退出码 1；后续 evidence artifact 因目录不存在而失败。未进入编译/QUIC 测试。
| `transport (tailnet)` | `141662536479` | failure | 同一行28、同一静态断言失败；未进入编译/Tailnet matrix。其 artifact 目录同样不存在。
| `tailnet-consent` | `141662536213` | failure | 编译和真实两节点/testcontrol 启动成功，实际执行 4 项 consent 测试，其中 3 成功、1 失败。

### Transport 静态断言根因及覆盖情况

GitHub API 读取了 SHA `58441e...` 下的原始文件，独立确认：

- `tests/media/transport/static_check.py:28` 要求字面量 `ref: 959f725ab9547e41a704ad4ebacf94ab6ae60847`。
- 同一 SHA `.github/workflows/media-transport-control2.yml:67` 实际固定 checkout `ref: acd6a0291b26f33d301587065ccc170a17cc8417`。

所以两个 route job 的共同失败是旧合同本身彼此不一致，不是 Rust 编译或真实网络失败。当前 diff 让 `static_check.py` 从 `cloud_evidence.py` AST 提取完整40位 `ORNOVA_SHA`，再要求 workflow 固定 Ornova checkout 恰好等于该 SHA；这样静态合同不会再依赖第二份易漂移字面量。当前 `media-transport-control2.yml`、`cloud_evidence.py`、manifest 和 README 已统一指向 Ornova `b48125...`。当前本地静态检查实测通过。

覆盖结论仅限静态根因。由于 lock 尚未刷新，正式 `check_transport_lock.py` 当前正确拒绝，真实 QUIC/Tailnet transport matrix 还没有新 SHA 结果。

### Tailnet pending expiry 独立失败

run artifact 元数据中的 consent 文件为 `tailnet-media-consent-58441e1939e7f8b60dda4ca2244ac47daeeecdef-1`，artifact ID `15351243243`，GitHub digest：

`sha256:076d3c1d41137a542a22b9bd0cbad31c2734af7e4643b86594869af4d665cf12`

下载原始 ZIP 后，其 SHA256 与 GitHub digest 相同；ZIP 内 `sha256.json` 指定的7个文件也全部逐个核对通过。`result.json` 记录 Oreach SHA `58441e...`、run `46363099098`、attempt `1`；真实 hosted 的 compile、Go native build 和 testcontrol 启动都退出0。`tailnet_media_consent.log` 报告：

- `tailnet_explicit_consent_rejection_cancel_and_fresh_retry`：ok。
- `tailnet_live_lease_survives_initial_window_and_logout_revokes`：ok。
- `tailnet_pending_expires_and_never_revives`：failed。
- `tailnet_stop_busy_retains_owner_until_cleanup_retry`：ok。
- 失败为 `engine/core/tests/tailnet_media_consent.rs:93` 的 `support::wait(Duration::from_secs(70), ...)` 到期，`engine/core/tests/support/tailnet_media.rs:51` 抛出“真实Tailnet等待超时”。等待条件是 host `Pair::state(...)["state"] == "expired"`。
- `testcontrol_exit_code=0`，artifact `media_presented=false` 与该 authorization-only 测试的目的相符；没有证据说明失败源于测试控制服务中途崩溃。

当前 `tailnet_media_consent.rs` 与 `support/tailnet_media.rs` 没有 dirty diff；task190 涉及的 `engine/core/src/control_plane/{established,lease_state,material,mod,transport}.rs` 差异只有 Rustfmt import 排序。当前差异没有改变 pending expiry 等待或对应服务端 signaling 行为。因此此失败的修复覆盖判定为 **未覆盖**。单次 run 未保留超时点 `Pair::state` 快照，现有证据无法区分过期 transition 缺失与 hosted timing/状态可见问题；下一次失败需要先保存最后状态、revision、expires_at 与控制端退出证据，再按实测根因修复。必须保持生产60秒窗口和“过期邀请不可接受/不可复活”的断言。

## Run 46363099032：Media Source / Sunshine Windows

[GitHub Actions run 46363099032](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46363099032) — workflow `Media Source Control2`，`.github/workflows/media-source-control2.yml`，`pull_request`，attempt 1，head SHA `58441e...`，结论 failure。

| Job | Job ID | hosted 结果 |
|---|---:|---|
| `source-license` | `141662506624` | success |
| `protocol-mtu` | `141663194352` | success |
| `windows-sunshine` | `141663194516` | failure，step 7 `Build, audit, and package Sunshine` |

失败日志末尾记录 MSYS2 签名输出 `VALIDSIG` 与 `TRUST_FULLY`，随后调用 `prepare_packages` → `validate_source_archive(src)`，以 `ValueError: 源码包没有上游源码实体或有效 Git 镜像` 退出；对象为 `mingw-w64-gettext-1.0-1.src.tar.zst`。这项旧失败不是签名信任失败，也尚未进入 Sunshine 构建。

当前 task194 修复已覆盖同一控制流根因：`prepare_packages` 传入已签名包 `p`；`base == mingw-w64-gettext` 时无条件要求同目录 PKGBUILD 与 `.SRCINFO`，按 package version 和受信任 package homepage 核验来源，并要求 PKGBUILD/.SRCINFO 的 source/SHA 列表一致且源码 tar 中恰有唯一 `.tar.lz` 成员、内容摘要相同。专用检查成功前不会走通用普通实体回退。task194 报告记录纯 Python fixture 29/29、三种 task189 `helper.py` 绕过反例拒绝，以及真实 gettext 源归档 SHA256 `cca0d0c8f60353faccc5ad40405240014e4a7ccc8b1c6ca9f4626aef3097d26e`、大小10,267,655字节通过。上述是本地/文件级证据，Windows GitHub-hosted 的 MSYS2验签与Sunshine构建仍待新SHA。

`control2/tasks/195-review-gettext-empty-recipe-fallback.md` 的独立审查任务存在，但 `control2/reports/195-review-gettext-empty-recipe-fallback.md` 在本轮快照不存在；因此不记录 task194 独立复审完成。

run artifacts 均未过期；GitHub metadata 的 ID、大小与 digest 如下：

| Artifact | ID | 大小（bytes） | GitHub SHA-256 |
|---|---:|---:|---|
| `media-source-license-46363099032-1` | `15350339599` | `308025038` | `2ab144d21fa70649955ef2e7388f48dd86c7b2cd5bcfa92c2272a7a6331d3593` |
| `media-source-signatures-46363099032-1` | `15351123902` | `12124` | `7e5dfde9b1e2777900c4f9605a43d101874d6f9fd972e5f64ecf25887c5984be` |
| `media-protocol-mtu-46363099032-1` | `15351412406` | `86783` | `4486db763b8462415d7b34ed35c4cf6eb4d0a86ca37f7494e2ec171b48d147a8` |
| `media-windows-failure-46363099032-1` | `15351945021` | `83812` | `c7be066afbcd0654a37d5a66ac2ab840bfd5d26698c84d14be18a23ea24f9bd3` |

source/license、MTU 与签名产物证明各自 job 成功；它们不证明 Windows Sunshine job 成功。failure artifact 保留了该次失败诊断。

## 192–200 与额外依赖文档的相关性

- task/report192：当前本地实现 Windows 标准 hosted 交互媒体准备、SDL/WASAPI 音量验证和两轮 native-loopback 配对；只完成 Python/YAML/文件 fixture，尚无新 SHA hosted 证据。
- task/report193：Ornova Coturn `--version` 探针修复已由后续 Ornova 新 SHA 纳入运行；最新成功 Ornova run 见本报告“分支、dirty diff 与输入 revision”。
- task/report194：gettext fail-closed 修复，覆盖 `46363099032` 根因，待新 SHA Windows hosted 验收。
- task195：独立复审任务仍有文件，但报告缺失。
- task/report196、200：Onexus Linux 包执行位复盘/复审，与这两项 Oreach 旧 run 无直接根因关系。
- task/report197–199：Ornova TURN PMTU/evidence/ready-send 修复；最新 Ornova `b48125...` 通过 full push 与 PR gate。其成功不能代替 Oreach 新 pin/lock及本仓 matrix 运行。
- 辅助依赖文件：task179 已规定把 Oreach manifest、transport workflow、`cloud_evidence.py` 与 README 统一到最终 Ornova SHA，并使用 hosted lock-refresh 审核候选；report179 在本轮不存在。report190 证明旧 SHA 上10个 Engine 文件的 task190差异只是 hosted Rustfmt 所需 import 排序/换行，当前工作树与 Actions formatter 输出一致。当前 `engine-control2.yml` 尚无该修复的新 SHA 运行。

## 按依赖排序的下一步

本报告只制定顺序，不执行任何提交、推送或 workflow。为避免把不匹配的 lock 当成完整验收，推荐拆成两个 Oreach SHA：

1. **固定并提交 Ornova pin。** 先提交 Oreach `dev2` 当前已经准备的 task179 pin/合同组：`engine/Cargo.toml`、`.github/workflows/media-transport-control2.yml`、`tests/media/transport/cloud_evidence.py`、`tests/media/transport/README.md`、`tests/media/transport/static_check.py`，统一 `b48125bf327183d352675bf034823ddd6eb9312f`。不得在此阶段把旧 `Cargo.lock` 声称为一致。推送生成 pin SHA `P1`。
2. **hosted lock-refresh。** P1 命中 `.github/workflows/lock-refresh-control2.yml` 的 `engine/**/Cargo.toml` push path；审核该 SHA 和 attempt 的 `engine-lock-review-<P1>-<attempt>` artifact、`Cargo.lock.diff`、`metadata.json`、`BUILD-INFO.json`、`lock_sha256`。确认 Ornova query/precise 均精确为 `b48125...`，固定 Quinn/rustls 版本仍相符，且候选确实来自该 run。不要把 P1 上因 manifest/lock不一致而失败的正式 `--locked` workflow 记为验收通过。
3. **回填候选 lock。** 只有审核完 P1 artifact，才把其中 `engine/Cargo.lock` 精确回填，生成锁一致 SHA `P2`。其他已复审 Oreach 改动可按既定独占范围合并到 P2，但保持当前 staged 状态和所有共享更改可追踪；不得在不审阅整份dirty diff时全量提交。推送后记录确切 P2及各workflow run attempt。
4. **同一 P2 上复跑 Engine 与 Transport。** `engine-control2.yml` 必须通过 Linux Rustfmt/static/lock、实际 tests/Clippy/build、Windows 与 Android；`media-transport-control2.yml` 必须通过 `transport (quic)`、`transport (tailnet)` 和 `tailnet-consent`。尤其确认 static checker不再因 pin漂移失败，两条真实route进入完整测试，并重新观察 `tailnet_pending_expires_and_never_revives`。若它再次超时，归档 artifact 中最后 state/revision/expires_at和testcontrol状态，再创建窄范围实证修复；保持 expiry门槛 fail-closed。
5. **同一 P2 上验证 gettext 修复。** 运行 `media-source-control2.yml` 完整默认 Windows=`true` 矩阵。验 `source-license`、`protocol-mtu`、`windows-sunshine` 均以同SHA/run/attempt成功，签名证据/expanded lock与成功 Sunshine bundle均可下载；确认旧 `validate_source_archive` 错误不再出现。
6. **同一 P2 上验证 task192 和其它已修改平台面。** 运行完整 `media-control2.yml`，显式 `interactive=true`，查看 `sources-and-sunshine`、`windows-native` 的 SDL/WASAPI slice、`interactive-resource`、`interactive`、Android host-pair与`windows-media-gate` 的 run-bound artifacts。要求真实 OCR/两轮配对、系统音频播放、SDL volume和所有精确 job成功；只接受artifact绑定 P2/run/attempt。因 dirty diff也修改 shared Kotlin、engine FFI/TS和虚拟显示源代码，另外在 P2核对并通过 `shared-ui-control2.yml`、`tunnel-control2.yml` 与 `virtual-display-control2.yml` 相应 jobs。虚拟显示设备验收必须记载实际 `device_test` 输入和runner策略；STATE已有公开Windows runner testsigning阻断记录，不能用helper/driver build冒充实机验收。
7. **发布候选留到上述同 SHA门禁后。** 只有对应 producer、真实媒体/授权证据与全部所需CI都绑定P2且成功，才按 readiness 168 的精确 run/attempt输入启动 Windows/Android候选构建与后续 acceptance/release流程。当前 reports 168/STATE记录尚有虚拟显示设备与 `release-acceptance` 接线阻断；本复盘不把 P1 lock artifact 或旧成功job冒充成发布条件满足。

Push 会依workflow配置自动触发多条工作流；上面是逻辑依赖/验收次序，实际仍逐项按精确 head SHA、run ID、attempt、job和artifact摘要审计。不要从较旧SHA或另一次attempt借用通过结果。

## 证据来源和复现限制

- root 状态：`control2/STATE.md` 2026-11-30接续与最新接手波次记录。
- task/report：`control2/tasks/192-hosted-windows-interactive-media.md`、`reports/192-hosted-windows-interactive-media.md`；task/report193；task/report194；task195；task/report196；task/report197；task/report198；task/report199；task/report200。另读 task179 与 report190。report195、report179不存在。
- GitHub Actions：Oreach runs [46363099098](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46363099098) 和 [46363099032](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46363099032)，均为 head SHA `58441e...` attempt 1；GitHub REST run/job JSON、完整 `--log-failed` 和对应 artifact metadata。
- Tailnet artifact ID `15351243243` 的 GitHub SHA256 与实际 ZIP内容核验相符；其中 JSON manifest列出的7个文件 SHA256全部通过。具体失败点为 test日志第33、45–52、70–72行。
- Windows source run失败日志记录签名可信后在 `windows_dependencies.py:160`（该 run SHA版本行号）被源码实体检查拒绝；task194 报告提供当前改动后的 fixture/hash证据。
- 当前 `tests/media/transport/static_check.py` 运行通过；当前 `engine/ci/check_transport_lock.py` 报告 manifest b481 与 lock acd6不一致。未运行任何本机 Cargo、Gradle、应用、媒体、Sunshine/Moonlight或设备测试；没有改产品代码或 workflow。
- 原始 run/job JSON、日志、artifact ZIP和dirty diff snapshot保存在 `C:/Users/HEI/.fastctx/world/conversations/codex-e827592c/scratch/oreach-201/`，未进入项目目录。
