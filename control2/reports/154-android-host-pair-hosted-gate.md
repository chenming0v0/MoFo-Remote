# 154：Android host 双端系统媒体 hosted gate

## 交付状态

已把真实双设备 host 系统路径接入 `media-control2.yml`，并令它成为最终 `windows-media-gate` 必需依赖。Hosted job 使用同次 `android-client` 构建的正式 APK，在 API34 x86_64 两台 AVD 上运行真实 host/client instrumentation；缺少云端凭据、服务不可达、设备/媒体/权限测试失败或证据不完整都会阻断 gate，并尽量上传诊断。

**当前没有新 SHA hosted 结果，不能声称真实系统场景已通过。** 仓库中没有本 job 需要的临时账号、PIN、控制面 URL 配置，也没有可在本任务范围内启动的 Onexus 服务。job 会记录缺少的配置名称并失败上传证据；配置齐全、改动进入新 SHA 后才会实际启动双 AVD 和系统测试。没有提交、推送或手动触发 Actions。

## 基线与实施方案

- 工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；仓库：`Chenova-Oreach`；分支 `dev2`；开工 HEAD `7e098535ca24a7b35610494f42b936c0c611a193`。
- 未发现适用于工作根、Oreach 仓库或本次目标目录的 `AGENTS.md`。已读任务154、任务91和报告94、104、112、114、116、149。任务91存在，报告91不存在。
- Oreach 在开工前有大量并行工作树改动。`.github/workflows/media-control2.yml` 已含任务116的未提交 `windows-wasapi-tone` job 和 gate 依赖差异；该内容保留。本任务只在其上增加 Android host-pair 路径，并保留其他并行差异。
- 四个目标 Oreach 文件开工时都是 UTF-8、LF、末尾换行完整，无 CRLF 或孤立 CR；限定路径 `git diff --check` 通过。
- 旧失败 run `46294303680` 的 artifact 位于 `.local/control2-ci/android-media-evidence-46294303680/`。旧 `SHA256SUMS` 校验通过；instrumentation 在 `AndroidMediaSinkTest.realSurfaceOpusRecoveryAndSecondConnection` 因“真实首帧未呈现”失败。artifact 有旧 client instrumentation、logcat 和 BUILD-INFO，但没有 host 双端记录、设备端失败 JSON 或 collection-status，因此不作为任务154通过证据。

代码修改前核对到：`android-client` 只在 API34 x86_64 单 AVD 上运行 `AndroidMediaSinkTest` 和 `ClientInputMapperTest`；没有 job 调用 `HostSystemTests`、`ProductionHostDeviceHarness` 或 `cloud_pair.py`。Host harness 要求两台独立真实 Engine 身份和真实 HTTPS 控制面，主路径经过共享申请/批准 UI，再由系统弹窗授权 Projection 和录音权限。API34+ host harness 等待实际 resize callback 与正尺寸后才返回，并检查捕获区/显示尺寸后开放输入。

仓库当前可见的 repository secrets 名称只有 `CONTROL2_KEYSTORE_B64`、`CONTROL2_KEYSTORE_PASSWORD`、`CONTROL2_KEY_ALIAS` 和 `CONTROL2_KEY_PASSWORD`，用途均为签名。repository variables 列表为空。既有 workflow 源码引用 `vars.OREACH_OFFICIAL_ORIGIN`、`vars.OREACH_MEDIA_CLOUD_READY` 和 `vars.OREACH_MEDIA_TESSERACT`；当前账户查询组织级 Secrets/Variables API 返回404。未读取、输出或记录秘密值。

## Workflow 与双设备安排

- 在 `android-client` artifact 中增加正式 debug app APK 与 androidTest APK；host-pair 下载同一 run ID/attempt 的 artifact，记录并复核 APK SHA-256、checkout SHA、workflow run、AVD build fingerprint 和 `cloud_pair.py` SHA。
- 新增 `android-host-pair`，使用 GitHub-hosted `ubuntu-24.04`、KVM、API34 x86_64 Google APIs 两台 AVD，serial 固定为 host `emulator-5554`、client `emulator-5556`。两台设备验证真实 API/ABI；模拟器保留音频设备，不使用 `-noaudio`，因为 host 必须执行 Android `AudioPlaybackCapture`。
- job 限时150分钟，设备启动等待最长六分钟；脚本逐台启动/停止录像、配置 UDP 端口重定向、保存完整双端 logcat 和 app-private evidence/fixture tar。所有可运行场景逐项执行；单个用例失败不会跳过后续用例。每场景输出 run-status、instrumentation 原始 adb 退出码、收集命令退出码、必需证据清单与 SHA-256。失败仍保存 runner/logcat/pull 错误和能够取回的系统证据。
- host AVD 通过 Android `ACCESSIBILITY_SETTINGS` 系统界面打开并启用正式 `RemoteAccessibilityService`，脚本回读 `enabled_accessibility_services`；没有用 `settings put secure`、`pm grant` 或伪造权限状态。录屏同意/拒绝、录音拒绝/同意、旋转、框架 stop 和媒体播放仍由真实 Android UI/API 执行。
- 固定运行七个真实系统场景：录音权限拒绝时30秒真实观看与 GameStream 输入、允许系统播放捕获与 AudioTrack 回放、旋转后真实像素点击、Projection 框架 stop 和 owner 回收、拒绝 Projection、权限等待期间取消、API34 已消费 Projection token 再次创建 display 被拒绝。Audio 正向场景运行 `--audio`；JUnit 要求 host 捕获增长及 client 播放头至少48,000帧。API34 resize 门槛由既有 harness/assertion 检查；没有录音捕获或播放头不增长会失败，不能以 unsupported/not-run 冒充音频通过。
- `windows-media-gate.needs` 加入 `android-host-pair`，该 gate 已逐项要求所有 needs 为 success。`push.paths` 增加 `androidApp/**`，Android host/system 测试改动能够触发 workflow。
- job 使用新配置名称：secrets `OREACH_MEDIA_TEST_PASSWORD`、`CONTROL_PIN`、`CONTROL_USER`；variable `OREACH_MEDIA_CONTROL_URL`。URL 必须是 runner 和两台 AVD 都能访问、证书有效的外部 HTTPS 服务。配置通过隔离 GitHub-hosted job 的 secret 环境变量传入；脚本在文本证据和 runner 文本日志中替换这些值。测试 harness 现有接口要求将密码作为 AndroidJUnitRunner instrumentation 参数传到临时 AVD，凭据不会写入代码、workflow stdout 或报告。
- artifact 名为 `media-android-host-pair-<run-id>-<attempt>`；即使 job 失败也运行封存与上传。配置缺失会先落 `configuration-check.txt` 和失败 collection state；AVD启动、用例和证据验证失败都阻断 gate。

## Hosted 硬约束

目前缺少真实 hosted 执行所需的三个 repository secrets 和一个 repository variable；我没有相应的临时账号、PIN 或服务 URL，不能替辰林创建凭据。workflow 本身也不启动 Onexus 服务，外部 HTTPS 控制面必须预先存在，并可从 runner/AVD访问。任务范围不包含部署 Onexus 或其他仓库。

本任务没有提交新 SHA，故 Actions 不会读取本地工作树改动；没有新 SHA hosted run。GitHub-hosted runner 上两 AVD 同时启动的实际配额/稳定性也未测量，不能给出实测资源估算。Workflow 使用 KVM、六分钟 boot timeout 和150分钟 job timeout；配额不足或启动失败会留证据并失败关闭。当前 gate 只声称计划运行 API34 x86_64；它不覆盖 API24/29/33、arm64 真机或正式发布环境。

## 静态验证

- 用 PyYAML 解析 `.github/workflows/media-control2.yml`；校验 `android-host-pair.needs`、同 run APK artifact、always-run artifact upload 和最终 gate 依赖。
- 从解析后的新 job 提取七段 Bash 并逐段运行 `bash -n`；提取的六段内嵌 Python 与 `cloud_pair.py` 均通过 AST parse。
- 在临时 Python 子进程设置 hosted 环境标志但不提供密钥，实际调用 `cloud_pair.py` 命令合同；脚本在任何设备命令前以非零退出，列出缺少的四个配置名称，没有输出任何值。CLI `--help` 暴露必需真实系统用例。
- 旧失败 artifact 的 SHA-256 manifest 全部通过校验；本次四个 Oreach 目标文件与本报告、任务文件均通过 UTF-8/LF、无 BOM/CR/尾随空白和末尾换行检查；限定路径 `git diff --check` 通过。
- 未运行 Gradle、ADB、模拟器、AVD、Android app、媒体、Cargo 或其他本机设备/构建命令。静态解析没有被计作类型编译或系统运行通过。

## 修改路径

Oreach：

- `.github/workflows/media-control2.yml`
- `tests/media/app/android/cloud_pair.py`
- `tests/media/android-host/README.md`
- `tests/media/app/android/README.md`

工作根记录：

- `control2/tasks/154-android-host-pair-hosted-gate.md`
- `control2/reports/154-android-host-pair-hosted-gate.md`

改动未暂存、提交或推送；未运行任何代理或联系外部人员。后续 hosted 验收必须在四项配置补齐且此工作树改动进入新 SHA 后，复核同一 run 的 `android-host-pair`、`android-client` 与 `windows-media-gate` 结果及上传 artifact。当前状态为“门禁代码接入、真实双端验收待云端条件”，不是媒体功能完整通过。
