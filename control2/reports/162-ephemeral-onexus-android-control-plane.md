# 162：Android 双端系统测试的临时真实 Onexus 控制面

## 结果与状态

`android-host-pair` 已接入固定 SHA 的真实 `onexus-server`。GitHub-hosted job 使用 Onexus 自带 `Cargo.lock` 构建 `onexus-server`，在 `$RUNNER_TEMP` 创建一次性 SQLite/TLS 状态，等待真实 HTTPS health，调用真实注册 API 创建随机账号，再把 HTTPS URL、DER SHA-256 pin、用户名和密码经 `add-mask` 与同一 job 的 `$GITHUB_ENV` 传给两台 API34 AVD。TURN 明确关闭，因此这项集成只覆盖双 AVD 可达的本地直连控制面和媒体路径。

task154 的两个 AVD、七个 Android 系统场景、完整失败收集、上传步骤和最终 `windows-media-gate` 依赖保持有效。Artifact 会先递归脱敏失败 trace/logcat/tar，并从上传树移除私钥、SQLite、Onexus 私有配置等文件。审计发现任何受污染内容都会令 audit step 失败；清理后目录仍安全时继续上传剩余诊断，同时 job 与最终 gate 保持失败。若仍有残余秘密或上传路径边界不合规，则跳过 artifact 上传。

本机完成 11 个纯文件 fixture、YAML/Bash/Python AST 和限定路径静态检查。没有运行 Cargo、Onexus 服务、ADB、AVD、Android app 或媒体。真实编译、TLS 握手、注册往返、系统权限和七场景仍待新 SHA 的 GitHub-hosted job。

## 基线与核对

- 根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标仓：`Chenova-Oreach`，分支 `dev2`，开工 HEAD `7e098535ca24a7b35610494f42b936c0c611a193`。
- Onexus 子仓工作树当时已有 `Cargo.toml`、`sessions.rs`、`socket.rs`、`udp.rs` 并行差异，本任务没有修改 Onexus 仓。GitHub 公开 `Chenova-Onexus` 的 `dev2` 在核对时指向 `97058ed969eab0efbcc10774d03eb8497d57fac6`；其 workspace 包含 `server`，二进制包名为 `onexus-server`，toolchain 为 Rust 1.100.1。此 SHA 的 Ornova manifest revision 和 lock query/precise 均为 `acd6a0291b26f33d301587065ccc170a17cc8417`。
- GitHub raw HTTPS 对固定 SHA 的 `Cargo.toml`、`Cargo.lock`、`server/Cargo.toml`、`cli.rs`、API、auth 与 TLS 源码共七个文件均返回 200，且字节级 SHA-256 与本地公开 git object 相同。
- 对照 task154/report154、task/report 91、94、101、104、107、112、114、149、Onexus task/report 76、88、89、98、101、151，读取 `CLOUD-ONLY.md`、Onexus CLI/config/TLS/auth/API、Oreach `engine/core/src/trust.rs`、Android harness、目标 workflow 与既有失败收集。固定 Onexus API 为 `GET /v0/health` 与 `POST /v0/auth/register`；注册 JSON 为 `username`、`password`，成功响应 201 含 `account_id`、`username`、`created_at`。
- Oreach pinned verifier 对叶证书 DER 做 SHA-256 精确 pin，再校验 IP SAN、证书有效期和 TLS 握手签名。证书由一次性 ECDSA P-256 key 生成，双 IP SAN 是 `10.0.2.2` 与 `127.0.0.1`；Android 使用 `https://10.0.2.2:8443`，runner bootstrap 通过信任该证书的标准 TLS context 连接 loopback，并独立比较 peer 证书 DER pin。未关闭 CA/name 验证。
- Oreach 的 Cargo.lock 不包含 Onexus。workflow 独立 checkout 精确 Onexus SHA，以该仓已提交 lock 使用 `cargo +1.100.1 build --locked --release --package onexus-server --bin onexus-server`。checkout 前后由 pin JSON、HEAD、workspace、toolchain、package 和 Ornova query/precise lock 合同检查约束。
- workflow、task、README 开工时为 UTF-8/LF，无 CRLF 或孤立 CR。Oreach 工作树已有 task154 的 Android 双端差异以及 workflow 中其他并行的 `windows-wasapi-tone` 工作；保留原内容和最终依赖。

## 实现与数据流

1. `tests/media/app/android/onexus-pin-lock.json` 固定公开仓、40 位 revision、`onexus-server` 包与 Rust 1.100.1。workflow 以该 SHA checkout 到 `onexus-source`；构建前 helper 会核验源码 workspace、manifest 和同一 SHA 的锁文件 revision。浮动分支只用于只读初始核对，不参与 hosted 构建。
2. Hosted Rust build 将 `CARGO_TARGET_DIR` 放在 `$RUNNER_TEMP/onexus-target`。支持脚本只允许 `GITHUB_ACTIONS=true` 且 `RUNNER_ENVIRONMENT=github-hosted`，要求 artifact 与私有目录是 runner temp 下互不包含的路径。私有目录权限限制为 runner 用户，证书 key、Onexus 配置、SQLite/WAL、PID 和服务 stdout/stderr 留在私有树。
3. OpenSSL 生成一天有效、serverAuth 用途的自签 P-256 证书。脚本检查 SAN 精确包含两个 IP，并分别执行 IP 校验；叶证书 DER 的 SHA-256 是 Oreach 所需 pin。真实 CLI 执行 `init --url https://10.0.2.2:8443 --bind 0.0.0.0:8443 --registration open --no-relay --tls-cert ... --tls-key ...`，再运行 `serve --config ...`。服务没有部署到公网，也不启动 TURN。
4. 进程内用系统安全随机数生成 `ci_` 加16位十六进制用户名和32字节 URL-safe 随机密码。URL、用户名、密码先发送 GitHub mask 命令；pin 生成后也立即 mask。runner 健康请求与注册请求都使用验证服务端证书和 hostname 的 TLS context，并对真实 peer DER 做 pin 比较。只有 health JSON 合法且真实 `/v0/auth/register` 返回符合合同的 201 后，才逐项 mask 四个运行值并写入 `$GITHUB_ENV`。
5. Android step 继承同一 job 环境，原 `cloud_pair.py` 把值作为真实 instrumentation 参数传给 app。它不启动替代后端；两台真实 app 各自注册真实设备，沿真实共享申请/批准 UI、真实 session、QUIC、系统投影/录音权限、OS 音频与输入链路运行七场景。`run_case` 七条命令及原 scenario status/hash 验证保留。
6. 无论后端启动或 Android 场景成功与否，always-run 清理读取 job 环境和暂存 `$GITHUB_ENV` 文件中的敏感值，脱敏私有服务日志，向准确记录的服务进程组发 SIGINT，超时后依序升级 SIGTERM/SIGKILL，随后删除整个临时数据库、证书、key、配置和账号文件。清理状态只写布尔/枚举值，不保存秘密。
7. `cloud_pair.py` 调用共享递归审计器：扫描常规 evidence 文本与文件名、识别 Onexus token 形态、脱敏 tar 内成员路径/metadata/内容；秘密落在不可安全脱敏的二进制时移除该二进制并令该场景失败。更新受影响的 `SHA256SUMS` 后才封存。独立 artifact audit 再检查 runner temp 路径边界、残余秘密、私钥/SQLite/配置/账号文件名与内容；发现私有数据会从上传目录/归档移除，安全条件不满足则不上传该 artifact，Android job 与最终 gate 仍失败。

## 静态验证

运行 `python -B -m unittest -v test_onexus_ephemeral`（工作目录 `Chenova-Oreach/tests/media/app/android`），11/11 通过：

| Fixture | 结果 |
|---|---|
| JSON 固定仓/SHA/package/toolchain 与 workflow ref/build 命令一致 | 通过 |
| `init`/`serve` 参数、`registration=open`、`--no-relay` 和 bind | 通过 |
| 双 IP SAN 正反输入、DER SHA-256 与 mask 命令形态 | 通过 |
| 随机用户名/密码格式、四项 `add-mask` 顺序与 env-file 内容 | 通过 |
| health 与真实注册响应正/负状态、字段检查 | 通过 |
| runner TLS context 要求 hostname 和有效受信证书 | 通过 |
| SIGINT/SIGTERM/SIGKILL 清理序列及 runner-temp 私有目录边界 | 通过 |
| nested log 与 tar 成员脱敏、媒体 PNG 不变、SHA 清单刷新 | 通过 |
| Onexus token 和嵌套 `onexus-data/config.json` 清除 | 通过 |
| artifact 内误入私钥/SQLite 的移除、残留计数与拒绝通过 | 通过 |
| Python helper AST/compile 静态解析 | 通过 |

另用 PyYAML 解析 workflow，13 个 Bash `run` step 通过 `bash -n`，6 段内嵌 Python 通过 AST，4 个外部 Python 文件 AST 解析通过。静态合同检查确认固定 ref 只有一个、host-pair 含七条 scenario 命令、四项旧 secrets/variable 引用已从 job 移除，最终 gate 仍依赖 `android-host-pair`，artifact upload 受 audit `upload_safe` 条件控制；没有 `curl -k` 或 `CERT_NONE`。

目标 tracked paths 的 `git diff --check` 通过。task、workflow、README、三个 Python 文件和 pin JSON 均为 UTF-8、无 BOM、仅 LF、末尾换行完整。没有运行任何 Onexus/Rust 编译或服务，也没有 Android/ADB/AVD/媒体执行；这些结果不代表 hosted/system 测试通过。

## 修改路径

Oreach：

- `.github/workflows/media-control2.yml`
- `tests/media/app/android/cloud_pair.py`
- `tests/media/app/android/onexus_ephemeral.py`（新增）
- `tests/media/app/android/onexus_artifact_audit.py`（新增）
- `tests/media/app/android/onexus-pin-lock.json`（新增）
- `tests/media/app/android/test_onexus_ephemeral.py`（新增纯文件 fixture）
- `tests/media/app/android/README.md`

工作根记录：

- `control2/tasks/162-ephemeral-onexus-android-control-plane.md`
- `control2/reports/162-ephemeral-onexus-android-control-plane.md`

没有修改 Onexus 源码/manifest/lock、Android production/commonMain/commonTest、Gradle/Cargo manifest/lock、其他 workflow/job、媒体场景实现或其他代理工作路径；没有暂存、提交、推送、派生或联系代理。

## 新 SHA GitHub-hosted 验收

把当前 dev2 工作树改动纳入新的 Oreach SHA 后，`media-control2.yml` 的最终 gate 会自动要求 `android-host-pair`。本任务没有创建新 SHA 或触发 Actions。待 hosted 运行时复核：

```bash
gh run list --repo chenming0v0/Chenova-Oreach \
  --workflow media-control2.yml --branch dev2 --limit 5
gh run view <RUN_ID> --repo chenming0v0/Chenova-Oreach \
  --json headSha,status,conclusion,jobs

gh run download <RUN_ID> --repo chenming0v0/Chenova-Oreach \
  --name media-android-host-pair-<RUN_ID>-<RUN_ATTEMPT> \
  --dir .local/control2-ci/android-host-pair-<RUN_ID>
```

成功判据是同一新 SHA 的 Android build、Onexus `--locked` release build、pin/workspace/package/lock contract、证书 SAN 与 runner hostname/DER pin、真实 health、真实账号注册、服务清理与 artifact audit 全通过；七个 Android 场景和证据核验通过；`windows-media-gate` 成功。若 Onexus 构建、TLS、健康、注册、清理、证据审计或任一系统场景失败，job 必须留失败并阻断最终 gate。该结果只验收临时服务和 AVD 直连，不覆盖公共 CF/TURN 部署或 relay 网络验收。
