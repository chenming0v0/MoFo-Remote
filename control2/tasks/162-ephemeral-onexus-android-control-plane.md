# 任务162：Android 双端系统测试使用临时真实 Onexus 控制面

## 背景与目标

任务154已将两台 API34 AVD 的 host media 系统场景接入 `media-control2.yml` 最终 gate，但 job 目前依赖 Oreach 仓库不存在的 `OREACH_MEDIA_TEST_PASSWORD`、`CONTROL_PIN`、`CONTROL_USER` secrets 及 `OREACH_MEDIA_CONTROL_URL` variable，还需要一个外部 HTTPS Onexus 服务。若按当前配置发新SHA，job只会因配置缺失而失败，真实系统场景无法跑。用户要求不要让其起床配置秘密；在同一 GitHub Ubuntu runner内可启动真实 Onexus Rust服务、在临时sqlite中生成一次性账号/证书，并经 emulator host alias 提供给两台AVD。

## 目标方案

hosted job 自动checkout 一个完整固定40位 SHA 的公开 `chenming0v0/Chenova-Onexus` 源，编译实际 `onexus-server`，只在 job 的 `$RUNNER_TEMP` 运行：

- 监听 `0.0.0.0:8443`，配置 HTTPS origin 为 Android emulator 的 host alias `https://10.0.2.2:8443`，TURN可用 `--no-relay`；不部署、不公网暴露。
- 用一次性本地TLS证书覆盖 IP SAN `10.0.2.2` 和 `127.0.0.1`。应用走实际 `ControlPlaneClient` pin verifier，使用证书 DER SHA-256 pin，不关闭CA/SAN/name校验；runner本机引导请求信任该一次性cert。
- 开启 Onexus `registration=open`，用 Python标准库随机生成 username/password，通过真实 `/v0/auth/register` 创建测试账号。通过 `GITHUB_ENV` 与 `::add-mask::` 仅在同一 job传递 URL/PIN/用户名/口令，值不写源码、workflow文本、step摘要或可下载artifact；输出诊断禁止回显。
- 服务只允许 job与 emulator host alias 可访问；运行后可靠轮询health/readiness、日志脱敏、退出后杀死本次PID并清理临时数据库、key/cert/account文件。Onexus证书和凭据不得进入 artifact。

## 必读材料

`C:/Users/HEI/Desktop/MoFo-Remote(2)` 根仓与Chenova-Oreach `dev2`；任务/报告 91/94/104/112/114/149/154，Onexus任务/报告76/88/89/98/101/107/151，Oreach `media-control2.yml` 的 `android-host-pair` job 与 `cloud_pair.py`，Onexus `server/Cargo.toml`/`server/src/cli.rs`/`api/auth.rs`/`api/mod.rs`/`config.rs`/`tls.rs`。先检查当前差异和文件CRLF，在task162记录方案，然后修改。

## 独占写入范围

只允许修改：
- `Chenova-Oreach/.github/workflows/media-control2.yml` 中 Android 临时backend/host-pair 必需步骤
- `Chenova-Oreach/tests/media/app/android/cloud_pair.py` 及同目录新建的临时测试backend启动/清理脚本和 pin-lock JSON
- `Chenova-Oreach/tests/media/app/android/README.md`
- 本任务及 `control2/reports/162-ephemeral-onexus-android-control-plane.md`

不得修改 Onexus源码/manifest/lock、Oreach production/commonMain/commonTest、媒体/平台测试逻辑、其他 workflow/job 和代理工作路径；不提交或推送，不派生/联系其他代理。

## 实施要求

1. 先确认 Onexus固定 SHA对Oreach接口和Cargo.lock可用；用JSON pin文件固定 `repo`、精确revision与包名。checkout只允许checkout这个精确 SHA；若源码不可公开读取、包名不符或lock不兼容，报告具体事实，不用浮动main/tag，也不编译mock代替。
2. 优先把 Onexus build与服务启动放进 task154 的 `android-host-pair` job；确保数据目录、证书key、SQLite和one-shot密码均在runner私有临时路径，关闭relay服务；过程先收集启动health、pin、account setup状态，缺任一项即 fail closed。
3. 证书 SAN/IP pin构造必须与Oreach Android Rust WebPKI实际验证路径匹配；验证 HTTPS hostname通过并精确pin指纹。不得通过 `curl -k`、HTTP明文、放宽 Android CA校验或信任任意证书。runner本地注册请求可用临时一次性根/叶证书上下文；应用侧仍走真实pin verifier。
4. 使用短随机 ephemeral用户名和足够强的一次性密码；mask值；仅 env-file传递给随后的 Android步骤；`cloud_pair.py` 现有敏感证据正则要对失败 trace/logcat/文件做替换，并检查密码未出现在 artifact。server stdout/stderr只存runner临时log，上传前严格脱敏；禁止以加密或hash方式在公开artifact留存账户password。
5. Onexus服务注册真实账号后，两台 AVD 必须以同一临时账号分别注册真实device、通过真实app的共享/批准/媒体session与QUIC/OS音频/输入测试；Onexus认证/会话JSON经TLS pin真实往返。Onexus关闭或不提供TURN时，明确本job仅覆盖双AVD可达的本地直连控制面/媒体链路；不能冒充默认TURN或公益CF后端通过。七个系统场景、最终gate和失败证据全保留。
6. 增加Python标准库纯文件fixture，覆盖服务启动参数、固定checkout SHA、TLS SAN/pin、随机账号环境传递与mask命令、health/注册失败、服务退出清理、runner artifact路径不含tls-key/SQLite/secrets。不要本机执行Onexus server、Cargo、Android/ADB/AVD。
7. 静态验证 YAML/Bash/JSON/Python AST、命令合同和限定path diff/行尾；真实cargo build、Android instrumentation、TLS handshake、系统媒体行为只在新SHA的GitHub-hosted job里验证。

## 务实原则

只用真实Onexus API和真实系统媒体/Android权限链；随机临时环境解决账号/URL配置，不引入mock业务后端。任何runner资源、DB、密码或私钥都不得进入 artifact。若公开Onexus精确SHA或锁的工程条件阻止job运行，保留task154 fail-closed，写清阻断及替代最小真实runner合同，不找辰林索要凭据。

## 最终报告

写report162，列固定Onexus SHA、临时证书/host alias验证策略、真实注册接口、job数据流与mask/cleanup、正负fixture准确输出、secret/artifact审计和待新SHA hosted命令。明确这是临时 Onexus service集成测试而非公共CF/TURN部署验收。未提交推送。

## 核对结果与实施方案（2026-11-30）

### 修改前核对

- GitHub 公共仓库 `chenming0v0/Chenova-Onexus` 的 `dev2` 当前指向固定 SHA `97058ed969eab0efbcc10774d03eb8497d57fac6`；该提交的 Cargo workspace 包含 `server`，其包/二进制名为 `onexus-server`，`server/Cargo.toml` 为其 package manifest。
- 固定提交 `Cargo.toml` 的 Ornova revision 与同提交 `Cargo.lock` 的 query/precise revision 都是 `acd6a0291b26f33d301587065ccc170a17cc8417`；这份 SHA 的自身锁与 manifest 一致。Oreach Android Engine 的 Cargo.lock 不引用 Onexus，Onexus 作为独立 runner 源码按自身锁 `--locked` 构建。
- 固定提交 API 提供 `GET /v0/health` 与 `POST /v0/auth/register`；注册 JSON 字段为 `username`、`password`，用户名仅允许 3–32 位小写 ASCII、数字、下划线，密码长度 12–128。Onexus init 支持自带 TLS cert/key、`registration=open`、`--no-relay` 与 `0.0.0.0:8443` bind。
- Oreach `engine/core/src/trust.rs` 对叶证书 DER 做 SHA-256 精确 pin，再由 WebPKI verifier 校验 server name、有效期和 TLS 签名。临时证书需含 `10.0.2.2` 与 `127.0.0.1` 两个 IP SAN，Android 访问 host alias，runner bootstrap 只信任该临时证书并校验 loopback IP。
- Onexus 与 Oreach 目标源文件均为 UTF-8/LF、末尾换行完整、无 CRLF/孤立 CR。Oreach 当前已有并行未提交差异：workflow 含 task154 以外的 `windows-wasapi-tone` job 和 Android push path；`cloud_pair.py` 与 Android README 含 task154 双端七场景及失败证据改动。以上均保留，Android 七场景、同 run APK、失败上传和最终 gate 依赖保持原样。

### 实施步骤

1. 在 Android helper 目录新增 JSON pin lock，固定 repo、完整 40 位 SHA 与 `onexus-server` 包名；workflow checkout 必须显式使用同一 SHA，并在构建前交叉核验 JSON、checkout HEAD、package manifest 与实际二进制路径。
2. 在 `android-host-pair` hosted job 用固定 Rust 1.100.1 对该源码执行真实 `cargo +1.100.1 build --release --locked -p onexus-server --bin onexus-server`。服务、SQLite、配置、证书、key、PID 和 stdout/stderr 日志全部放在独立 `$RUNNER_TEMP` 私有目录。
3. 同目录支持脚本生成短期 P-256 自签证书并显式验证两个 IP SAN，按叶证书 DER 计算 SHA-256。调用真实 Onexus `init --registration open --no-relay --bind 0.0.0.0:8443` 与 `serve`；runner 通过带临时 CA 的标准库 TLS context 访问 `127.0.0.1` 的 health/register，Android URL 使用 `https://10.0.2.2:8443`。通过随机账号创建真实注册记录后，将 URL、pin、用户名、强随机密码逐项 add-mask，并仅写入 `$GITHUB_ENV`。
4. 增加 always-run 后端清理，向服务发 SIGINT 并等待退出，必要时终止残余 PID；清理临时 SQLite/WAL、配置、私钥、证书、账号环境文件与脱敏日志，再让现有 evidence seal/upload 执行。失败阶段只写无秘密状态值，不输出凭据。
5. 扩展 `cloud_pair.py` 对嵌套失败日志、traceback、logcat、文本 fixture 和 tar 成员递归脱敏，生成 hash 前扫描残留 URL/pin/username/password；artifact audit 检查上传树与 Onexus 私有目录分离且不含 key、SQLite、配置或账号秘密。原七个系统场景与 fail-closed 判断不变。
6. 新增仅用 Python 标准库的临时目录 fixture，覆盖 pin/包名与 workflow SHA、CLI 参数、SAN/pin 解析、随机用户名/密码及 mask/env 传递、health/register 正负响应、临时进程资源清理和 artifact/tar 秘密审计。只做 Python AST、YAML/Bash/JSON、命令合同、限定路径 diff 与行尾静态检查；不在本机运行 Cargo、Onexus 服务、ADB、AVD、Android 或媒体。

## 执行状态（2026-11-30）

已接入固定公开 Onexus SHA `97058ed969eab0efbcc10774d03eb8497d57fac6` 的真实 `onexus-server` 构建、一次性 HTTPS/TLS pin、`/v0/health` 检查、`/v0/auth/register` 随机账号、job 内 mask/env 传递、always-run 进程/私有目录清理与递归 artifact audit。task154 七条系统场景和最终 gate 依赖保留。11 个纯文件 fixture、workflow YAML、13 个 Bash step、6 段内嵌 Python AST、四个 Python 文件 AST、目标行尾与 diff check 全部通过；具体事实和待 hosted 证据见 [报告162](../reports/162-ephemeral-onexus-android-control-plane.md)。无真实 Onexus/Cargo/Android/ADB/AVD/媒体运行，无提交、推送或代理联络。新 SHA GitHub-hosted Onexus build、TLS、注册、cleanup、artifact 和 Android 七场景结果仍待执行。
