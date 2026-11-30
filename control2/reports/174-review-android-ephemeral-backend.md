# 174：Android 临时 Onexus 后端独立复审

## 结论

在本次限定范围内，未发现可复现的 P1/P2 现实问题。固定 Onexus SHA、临时 HTTPS 证书、Android pin 验证路径、一次性账号传递与清理、artifact 脱敏以及最终 gate 接线在静态代码层面相互吻合。纯 Python 文件 fixture 独立运行 11/11 通过。

这不是 hosted 运行验收：当前 Oreach 变更仍未提交到新 SHA，没有真实 Onexus build、TLS handshake、注册往返或 Android 双 AVD 结果。报告将这些状态与本地静态/fixture 证据分开记录。

## 基线与审查范围

- 工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；根仓 `dev2` HEAD：`533298ced50a94267721b7778c356dddde1c0189`。
- Oreach：`dev2` HEAD `7e098535ca24a7b35610494f42b936c0c611a193`，目标实现存在未提交差异。审查覆盖 `.github/workflows/media-control2.yml` 的 Android job 与 gate、`tests/media/app/android/cloud_pair.py`、`onexus_ephemeral.py`、`onexus_artifact_audit.py`、`test_onexus_ephemeral.py`、`onexus-pin-lock.json`、Android README，以及完成 TLS 接线核对所需的 Oreach pin verifier 与 Android profile 参数路径。
- Onexus：审查固定提交 `97058ed969eab0efbcc10774d03eb8497d57fac6` 的公开源码对象；当前子仓 HEAD 与该提交相同。Onexus 工作区另有未提交差异，本审查没有读取或触碰这些差异。
- 七个 Oreach 目标文件均为 UTF-8、无 BOM、无 CRLF/孤立 CR、末尾 LF 完整。
- 只运行 `test_onexus_ephemeral` 的 Python 标准库 fixture：11 个用例通过，0 失败、0 错误、0 跳过。夹具内部使用自动清理的 `TemporaryDirectory`；未留下额外证据文件。本任务未指定持久证据目录。

## TLS 与真实 API

`onexus-pin-lock.json` 固定公开仓、完整 40 位 Onexus revision、包名与 Rust toolchain；workflow checkout 使用相同 SHA，并在 build 前由 helper 核对 checkout HEAD、workspace manifest、包名与 Cargo.lock。构建使用该提交自身的 lock 和 `--locked`（workflow 706–719；`onexus_ephemeral.py` 39–84）。

`make_cert` 为一次性 P-256 服务端证书指定 `CA:FALSE`、`serverAuth` 和 `10.0.2.2`、`127.0.0.1` 两个 IP SAN；SAN 输出必须恰好包含这两个 IP，且分别通过 OpenSSL `-checkip`。pin 是叶证书 DER 的 SHA-256（`onexus_ephemeral.py` 99–107、209–237）。runner bootstrap 只接受 `https://127.0.0.1:8443`，使用加载该临时证书的标准 TLS context，保持 hostname 检查与 `CERT_REQUIRED`，并在 TLS 握手后再次比较服务端 peer DER pin（154–178）。没有 `CERT_NONE`、明文 HTTP 或跳过证书校验的路径。

Onexus 固定源码的 `server/src/cli.rs:159–202` 将输入证书复制到临时 data dir，并将 SQLite 与 TLS 文件配置在该目录；`server/src/cli.rs:249`、`server/src/tls.rs:99–114` 会按 HTTPS origin 校验服务端证书名称及身份。`server/src/api/mod.rs:45–47, 368–380` 暴露 health 与注册路由；`server/src/api/auth.rs:71–124` 校验真实注册请求并返回账号记录。helper 等待真实 health 响应，再经 TLS 调用 `/v0/auth/register`，检查 201 与响应字段（`onexus_ephemeral.py` 110–124、181–194、350–359）。临时配置与服务数据库均位于私有 runner-temp 子目录，`--no-relay` 明确关闭 TURN。

Oreach Android profile 以相同 lowercase SHA-256 fingerprint 发起登录并保存 profile。空 `certificate_pem` 在 `BackendClient` 中被省略，所以不会被解析成无效 PEM 或改变 pin 路径（`CloudControlProfile.kt:10–21`、`BackendClient.kt:13–18`）。正式 verifier 先精确比较叶证书 DER pin，再把 pinned leaf 加入本次 WebPKI 信任配置，并继续校验 server name、证书有效期与 TLS 握手签名（`engine/core/src/trust.rs:39–93`）；控制面请求使用该配置且禁止重定向（`engine/core/src/backend.rs:127–140`）。因此 runner 的 loopback bootstrap 与 Android 的 `10.0.2.2` 请求都匹配同一张含对应 IP SAN 的证书。

## 秘密传递与清理

账号由 `secrets` 随机生成：用户名为 64 位随机十六进制后缀，口令使用 32 字节 URL-safe 随机量（`onexus_ephemeral.py:127–134`）。URL、pin、用户名、口令在写入 `$GITHUB_ENV` 前逐项发送 `add-mask`；传递函数拒绝空值和换行（136–152、295–367）。测试 harness 从同一 job 环境读取这些值，不需要长期仓库 secret。

服务日志、配置、证书/私钥、SQLite/WAL、PID 和 env-file handoff 位于权限限制的私有目录。always-run cleanup 按 SIGINT、SIGTERM、SIGKILL 顺序停止准确记录的服务进程组，扫描并脱敏私有文本日志、清理 handoff env-file，再移除整个私有目录；cleanup 状态只保存布尔值（`onexus_ephemeral.py:402–502`）。workflow 随后清空四个 job 环境变量，再执行 evidence seal（972–995）。服务启动、health、注册或 Android 测试失败都会经过 cleanup step；cleanup 失败会令 job 失败并阻断最终 gate。

## Artifact 脱敏与 gate

`cloud_pair.py` 将失败 trace、双端 instrumentation、logcat 和 app evidence 写到 evidence 树；在生成最终 `SHA256SUMS` 前扫描 URL、pin、用户名、口令和 Onexus token，文本与 tar 成员按路径、metadata、内容递归脱敏；含秘密的二进制证据会被移除并令场景失败（`cloud_pair.py:414–450`）。独立 audit 再检查 evidence/private 路径边界，移除私钥、SQLite、Onexus 配置和 symlink，扫描常规文件及 tar 内容，并刷新嵌套 hash manifest；审计失败时即使安全的剩余诊断仍可上传，audit step 和 job 仍为失败（`onexus_artifact_audit.py:71–117, 120–160, 163–224`）。

`android-host-pair` 对固定 SHA 构建和同 run APK 作前置校验；七条系统场景全部执行，任一失败会写失败状态并保留可安全上传的证据（workflow 627–724、852–953）。清理与 audit 均为 `if: always()`；artifact upload 要求 audit 输出 `upload_safe=true`（972–1001）。最终 `windows-media-gate` 的 `needs` 明确包含 `android-host-pair`，并逐项要求所有依赖 `result == success`（1068–1087）。未发现 Android job 可跳过或 audit 失败后误放行最终 gate 的路径。

## Fixture 与 hosted 状态

独立回放覆盖固定 SHA/build 合同、真实 init/serve 参数、双 IP SAN 与 DER pin、随机账号及 mask/env 顺序、health/register 正负响应、TLS context 静态属性、停止升级/私有目录边界，以及 nested log/tar 和私有文件负例；结果为 11/11 通过。TLS fixture 检查的是证书 SAN 文本、pin 计算和 TLS context 配置，不会建立真实 TLS 连接。

本次没有运行 Onexus 服务、Cargo、Gradle、ADB、AVD、Android app 或媒体，也没有触发 GitHub Actions。task162 报告中的同类结果同样是纯文件 fixture；真实 Onexus 编译、Android pin 握手、health/register 往返、cleanup 与七个 Android 系统场景仍须在包含这些变更的新 Oreach SHA 上由 GitHub-hosted job 验证。当前没有这类新 SHA 或 hosted 结果。

## 修改记录

本次只新增本报告；未修改 workflow、Oreach/Onexus 源码、测试源、任务文件或 Git 索引，未提交/推送，未派生或联系其他代理。没有发现需要交给实现任务修复的现实问题。
