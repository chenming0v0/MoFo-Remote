# 任务168：Oreach hosted matrix 与打包就绪审查

审查日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标仓：`Chenova-Oreach`，分支 `dev2`。

## 结论

Oreach `dev2` 仍在旧提交 `7e098535ca24a7b35610494f42b936c0c611a193`；审查快照时 GitHub 的 Ornova `dev2` 已推进到 `fd3e7c0cb80da3a6e18f925e1381e0b0415e1d11`。Oreach 中的 manifest、transport workflow、transport evidence 和 README 仍固定 `959f725ab9547e41a704ad4ebacf94ab6ae60847`，`engine/Cargo.lock` 则固定 `acd6a0291b26f33d301587065ccc170a17cc8417`。所以新 SHA 之前必须先把所有 Ornova 引用统一到集成认可的最终提交，再通过 hosted lock-refresh 审核并回填完全匹配的 Cargo.lock。

旧 hosted 结果都绑定 `7e098535…`。Rustfmt、MSYS gettext 源归档和 Android 首帧失败有对应的未提交修复记录，但没有新 SHA 的 hosted 重跑。Transport workflow 对 Ornova 的旧固定值也已在工作树改为 `959f725…`，仍落后于审查时的 Ornova `dev2`，且 Cargo.lock 未同步。

打包候选可以与真实媒体验收分开准备：`release-media-control2.yml` 的 build 模式会校验确切 producer SHA、attempt、必需 job、artifact 名和 GitHub SHA-256。其 producer 校验不要求整场 media run 为 success，因此在媒体交互 job 被跳过时，只要精确的 native/source/NDK producer job 与 artifact 成功，Windows/Android 候选仍可独立构建。这个候选状态不能通过正式媒体 gate 或晋级；当前提交版的 media workflow 仍要求交互 job 成功，而 `release-acceptance` 尚未接入，虚拟显示设备验收也被公开 Windows runner 的测试签名启动策略阻断。

本轮仅审查报告指定的状态、报告、Oreach `dev2` CI/release 文件与 GitHub 只读元数据。`.github/workflows/media-control2.yml` 的判断采用 Oreach HEAD 版本以及报告154/任务162的既有说明；任务162的中途工作树内容不作为本报告结论。没有 dispatch、build、提交、推送、Release 操作、密钥值读取或下级代理派发。

## 基线、pin 与 lock-refresh 合同

GitHub ref 在 2026-11-30 `04:52:23 UTC` 快照为：Oreach `dev2=7e098535ca24a7b35610494f42b936c0c611a193`，Ornova `dev2=fd3e7c0cb80da3a6e18f925e1381e0b0415e1d11`。Ornova ref 在审查期间发生推进，集成前必须重新查询 ref，并以最终被审核的 Ornova SHA 为准。

Oreach 所有 Ornova pin/校验接点如下：

| 路径 | 审查时内容 | 作用 |
|---|---|---|
| `engine/Cargo.toml` | `rev=959f725ab9547e41a704ad4ebacf94ab6ae60847` | Rust workspace 依赖声明。 |
| `engine/Cargo.lock` | `rev=acd6a0291b26f33d301587065ccc170a17cc8417`，`precise` 也为该 SHA | Cargo 实际锁定源码；与 manifest 不一致。 |
| `.github/workflows/media-transport-control2.yml` | checkout ref `959f725ab9547e41a704ad4ebacf94ab6ae60847` | Transport hosted workspace 的 Ornova checkout。 |
| `tests/media/transport/cloud_evidence.py` | `ORNOVA_SHA=959f725ab9547e41a704ad4ebacf94ab6ae60847` | 运行证据校验的预期来源。 |
| `tests/media/transport/README.md` | 示例/合同 pin 为 `959f725ab9547e41a704ad4ebacf94ab6ae60847` | Transport 接入与检出说明。 |
| `engine/ci/check_transport_lock.py` | 不写死 SHA；检查 manifest revision 与 lock 的 query/precise SHA 相同，并锁定 Quinn/rustls 版本。 | Engine `--locked` 编译前的 fail-fast 检查。 |
| `tests/media/transport/static_check.py` | 不写死 SHA；要求 workflow checkout ref 与 `cloud_evidence.py::ORNOVA_SHA` 相同。 | Transport 的固定来源静态合同。 |

后续刷新顺序：

1. Ornova 先完成并取得待集成的成功提交；Oreach 的 `Cargo.toml`、transport workflow、`cloud_evidence.py` 与 README 同步到同一个最终 SHA。
2. 该 manifest 进入 Oreach `dev2` 后，`lock-refresh-control2.yml` 会因 `engine/**/Cargo.toml` push path 自动启动；也支持无输入的 workflow_dispatch。它运行 `cargo update --workspace`，执行 `check_transport_lock.py` 和 `cargo metadata --locked`，上传 `engine-lock-review-<sha>-<attempt>`，内含 `Cargo.lock`、`Cargo.lock.diff`、metadata 与 `BUILD-INFO.json`。
3. 集成方核对 artifact 的 repository/ref/SHA/run/attempt、Ornova query revision、lock precise revision、固定 crates 版本和 lock SHA-256；审核后再把候选 `Cargo.lock` 回填并提交。Engine、transport 和正式打包都必须在同时含 manifest 与审核锁的新 SHA 上重跑。

当前自动检查会在 Engine 后续测试、Clippy、build 前拒绝 manifest/lock 不一致。即使只把 `media-transport` 与 `cloud_evidence.py` 的两个 `959f725…` pin 改到新值，transport 也必须先通过 Ornova 同 SHA 来源静态合同，再取得该 SHA 的 hosted QUIC/Tailnet 结果。

## Oreach `dev2` 的 workflow 入口与产物

以下清单按 GitHub `dev2` tree 中 11 份 YAML 核对；media workflow 的触发与输入来自 `7e098535…` 提交版本。

| Workflow | 自动触发 | workflow_dispatch 输入 | 主要 job / 关键产物 |
|---|---|---|---|
| `engine-control2.yml` | `dev2/main2` 每次 push；PR 到 `main2` | 无 | Linux fmt、合同、真实 HTTPS/UDP、tests、Clippy、build；后续 Windows 与 Android arm64。产物 `engine-control2-lock`、`engine-validation-linux`、`engine-validation-windows`、`engine-control2-linux-x64`、`engine-control2-windows-x64`、`engine-control2-android-arm64`、`engine-control-plane-validation`。 |
| `lock-refresh-control2.yml` | push 命中 Cargo manifest、checker 或本 workflow path | 无 | 只生成待审核锁，不回写仓库；`engine-lock-review-<sha>-<attempt>`。 |
| `media-control2.yml` | `dev2/main2` 的 path-filtered push；HEAD 版本没有 `pull_request` trigger | `clients_expanded_lock`、`sunshine_expanded_lock`、`interactive`；锁路径默认空，interactive 默认 false | Windows native producer、source/Sunshine、Kotlin、Android NDK/API/APK smoke、交互媒体与最终 gate。关键 producer artifact 为 `media-native-clients-<run>-<attempt>`、`media-windows-sunshine-<run>-<attempt>`、`media-ndk-<abi>-<run>-<attempt>`；另有 `media-android-client-*`、`media-kotlin-*`、`media-host-tools-*`、证据 artifact。此入口被路径修改或 workflow 自身变更触发；任务162最终版本须在接续时按已完成提交核实。 |
| `media-source-control2.yml` | `dev2/main2` push 与到 `main2` 的 PR，均按源码/许可/tests path 过滤 | `windows`（默认 true）、`expanded_lock`（默认空） | `source-license`、真实 `protocol-mtu`、Windows Sunshine build。产物 `media-source-license-*`、`media-protocol-mtu-*`、`media-windows-sunshine-*`、`media-source-signatures-*`，失败诊断为 `media-windows-failure-*`。当前未提交 workflow 增加 `test_spdx_coverage.py` 回归，需在命中路径的新 SHA 验证。 |
| `media-transport-control2.yml` | `dev2/main2` 每次 push；到 `main2` 的 PR | 无 | QUIC/Tailnet route matrix 和 Tailnet consent。产物 `media-transport-<route>-<sha>-<attempt>`、成功记录 `media-transport-release-<route>-<sha>-<attempt>`、`tailnet-media-consent-<sha>-<attempt>`。 |
| `tunnel-control2.yml` | `dev2/main2` 每次 push；到 `main2` 的 PR | 无 | Linux Go/Tailscale tests 与 ABI、Windows DLL、Android arm64；产物 `tunnel-linux-evidence-<sha>`、`tunnel-windows-x64-<sha>`、`tunnel-android-arm64-<sha>`。 |
| `shared-ui-control2.yml` | `dev2/main2` 每次 push；到 `main2` 的 PR | 无 | `:app:desktopTest`；`shared-ui-test-results`。 |
| `virtual-display-control2.yml` | `dev2/main2` push 与到 `main2` 的 PR，仅 `virtual-display/**` 或 workflow path | `device_test`（默认 false）、`device_image`（windows-2025/windows-2022，默认 windows-2025） | helper/driver build 与实际设备 job；产物 `vdd77-helper-*`、`vdd77-driver-*`、`vdd77-device-*`、`vdd77-acceptance-*`。默认跳过 device 时 acceptance 会失败关闭。 |
| `windows-control2.yml` | 无 push/PR；reusable workflow 或手动调用 | `producer_run` 与 `producer_attempt` 必填，attempt 默认 `1`；workflow_call 两者必填 | 从相同 SHA producer 装配并运行 Windows EXE、便携 ZIP、安装/卸载 smoke；候选 `media-windows-candidate-<run>-<attempt>` 与 `media-windows-candidate-assets-<run>-<attempt>`。 |
| `android-control2.yml` | 无 push/PR；reusable workflow 或手动调用 | `producer_run` 与 `producer_attempt` 必填，attempt 默认 `1`；workflow_call 两者必填 | Android arm64 release 与 x86_64 debug/APK instrumentation、API24/37 smoke；候选 `media-android-candidate-<variant>-<abi>-<run>-<attempt>`、`media-android-candidate-assets-<run>-<attempt>`、`media-android-smoke-api<api>-<run>-<attempt>`。 |
| `release-media-control2.yml` | 只在 release workflow/scripts/tests path 的 `dev2/main2` push | `mode`（build/promote，默认 build）、`producer_run`、`producer_attempt`（默认1）、`candidate_run`、`candidate_attempt`（默认1）、`evidence_run`、`evidence_attempt`（默认1）。policy 要求 build 有有效 producer_run；promote 有 candidate/evidence run | build reusable 调用 Windows/Android 工作流，输出 `oreach-windows-dist.zip`、`oreach-android-dist.zip` 及上述 candidate artifacts；promote 输出 `Chenova-Oreach-complete-media-release-<sha>-<run>-<attempt>`。产品源码 push 不会自动触发完整打包。 |

`release-media-control2.yml` 的 build 需同源码 SHA 的 producer run/attempt；Windows producer 必须有 `windows-native` 与 `source-license`、`protocol-mtu`、`windows-sunshine` 成功；Android producer 必须有对应 ABI 的 `android-dependencies` 与 `source-license` 成功。Windows expanded lock 必须是审核后的 `locked` 模式，空路径首次生成的 bootstrap snapshot 不可用于正式候选。候选 workflow 固定 run/attempt 下载，不会搜索“最近成功包”。

Android release 构建引用的 repository secret **名称**为 `CONTROL2_KEYSTORE_B64`、`CONTROL2_KEYSTORE_PASSWORD`、`CONTROL2_KEY_ALIAS`、`CONTROL2_KEY_PASSWORD`；GitHub API 返回这四个名字。本轮未读取这些秘密的值。Repository variables 列表为空；repository self-hosted runner 数量为 `0`。`OREACH_OFFICIAL_ORIGIN` 为空时按可选配置生成空 origin，不是当前候选构建的必然阻断。

提交版 media workflow 的 Windows 交互资源检查引用 `OREACH_MEDIA_CLOUD_READY` 与 `OREACH_MEDIA_TESSERACT`。两个变量都未配置，且没有匹配的 `oreach-cloud-media` runner；该基线中 `interactive-resource` 因未登记而输出 not-ready，`interactive` 被跳过，`windows-media-gate` 把 interactive 列为必须成功的 need，最终 gate 失败。报告154记录的 Android host-pair 旧接线还要求临时控制面 URL、账号、PIN 和密码；任务162的任务说明改为在 hosted run 内启动固定 SHA 的真实 Onexus HTTPS 服务和临时账号。本轮没有据任务162中途文件判断新 job，也不把 report154 的旧凭据阻断照搬到其最终实现。

## 旧 hosted run 与当前修复映射

GitHub run/job API 均显示下列 Oreach hosted 失败都绑定完整旧 SHA `7e098535ca24a7b35610494f42b936c0c611a193`、attempt `1`。

| Run | 真实 job 结果/首个失败 | 当前工作树修复与下一次需要的 hosted 证据 |
|---|---|---|
| [46294309310](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309310) Engine PR | branch-policy 成功；Linux 在 Rustfmt 失败；Windows、Android skipped，后续真实 HTTPS/UDP、tests、Clippy/build 未运行。 | 报告113修正日志列出的10个 `engine/core` Rust 文件格式，静态 token 审计通过。新 SHA 先会执行 `check_transport_lock.py`；manifest/lock 不一致必须先经 lock-refresh 修复，再由 Engine Linux/Windows/Android jobs 证明真实编译和测试。 |
| [46294309333](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309333) Media Source PR | `source-license`、`protocol-mtu` 成功；`windows-sunshine` 在 MSYS gettext 源归档验证失败。 | 报告108的 `scripts/media/package_sources.py`、`source_lock.py`、`windows_dependencies.py` 校验实际 gettext `.tar.lz`、PKGBUILD/.SRCINFO 来源与摘要；需让同 SHA 的 source-license 与完整 Windows Sunshine 构建通过。当前媒体许可测试还新增 SPDX coverage job。 |
| [46294309282](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309282) Transport PR | `tailnet-consent` 成功；QUIC 与 Tailnet matrix 都因 Ornova 固定来源断言失败。 | `engine/Cargo.toml`、transport workflow、`cloud_evidence.py`、README 当前同为 `959f725…`，但远端 Ornova 已到 `fd3e7c0…`；Cargo.lock 还为 `acd6a029…`。同步最终 Ornova SHA 后，要求 static check、两 route 真矩阵与 consent 在新 SHA 全部成功。 |
| [46294303680](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294303680) Media push | Windows native 和 Sunshine 都在 gettext 源归档失败；Android ABI 与 NDK依赖成功，Android client 的 `AndroidMediaSinkTest.realSurfaceOpusRecoveryAndSecondConnection` 报真实首帧未呈现，证据目录缺失后 pull 失败；interactive skipped，`windows-media-gate` failure。 | Windows 来源失败对应报告108；Android 首帧等待与失败证据收集对应报告149及112/114；WASAPI job 对应报告116；双 AVD host pair 接线对应报告154，hosted Onexus 改造正在任务162中。所有这些均要在完成的新 SHA 实跑，不能以静态测试代替。 |
| [46294309334](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309334) Shared UI PR；[46294309226](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309226) Tailscale tunnel PR | 对应旧 SHA 的 shared-ui 与 Linux/Windows/Android tunnel jobs 成功。 | 只证明旧 SHA 的 job。当前 commonMain/logout、Native/Android 等改动都须在最终 SHA 重新产生同一组结果和 artifact。 |
| [46294309255](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309255) Virtual display PR | helper 与 driver build 成功，device skipped，acceptance failure。 | 后续 [46342727765](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46342727765)（Windows 2022）和 [46343500409](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46343500409)（Windows 2025）确实启用 `device_test=true`，两次均在 `testsigning Yes` 启动策略检查处拒绝安装；helper/driver build 与官方 CAT/DLL 签名核验成功，设备 job/acceptance failure。报告155确认公开 runner 模板开启测试签名，当前个人仓库无合规 runner；真实安装、双屏像素与拓扑恢复仍阻断。 |
| [46274479768](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46274479768) Complete Media Release | run 总结为 success，但 policy 后的 windows、android、release-gate、promote 全部 skipped；无 artifact。 | 这是旧 SHA `0799d991a773a992362400108b54232a2c4ffdf5`，没有候选或晋级证据。另需把 `release-acceptance` job 接入 media workflow；当前提交版 `promote.py` 明确要求 evidence run 中该 job 成功。 |

旧 Media run `46294303680` 的 artifact 尚未过期，但它们是 `media-android-client-*`、`media-ndk-*`、`media-windows-failure-*` 等旧布局；没有 producer 所需的 `media-native-clients-46294303680-1` 或 `media-windows-sunshine-46294303680-1`。旧 release run `46274479768` 没有 artifact。因此没有旧 run 可以直接供新候选脚本使用。

## 最少必要的新 SHA hosted 覆盖

1. **先固定 Ornova 依赖。** 以最终审核的 Ornova SHA 更新 Oreach 上述 pin 接点；运行 hosted lock-refresh，审查锁候选并回填 Cargo.lock，产生同时含 manifest、pins 和审核锁的新 Oreach SHA。保存 lock artifact 的 run/attempt/BUILD-INFO、diff、metadata 与 SHA-256。
2. **同一 Oreach SHA 的自动 CI。** 核验 `engine-control2` 的 Linux fmt/lock/真实控制面/UDP/tests/Clippy/build 及 Windows、Android arm64 job；`shared-ui-control2` 的 common UI 测试；`tunnel-control2` 的 Go/Tailscale Linux、Windows DLL、Android arm64；`media-transport-control2` 的 QUIC、Tailnet 两 route 与 consent。每个结果及 artifact 都要核 `headSha`/attempt。
3. **媒体 producer 与 Android 系统路径。** 在完成任务162且 workflow 输入合同确定后，对含媒体改动的 SHA 运行 Media Native。优先使用已审核的 clients/Sunshine expanded lock 输入，不接受 bootstrap snapshot 作为 Windows 正式候选。要求 Windows native、source-license、protocol-mtu、Windows Sunshine、Android NDK/API/APK、Android client、Windows WASAPI 与最终 gate 的逐 job 结果和证据；Android host-pair 必须运行真实双 AVD 场景并上传同次证据。`windows-media-gate` 失败时，仍可从独立成功的准确 producer job 准备候选，但只能标记候选，不能标记完整媒体通过。
4. **构建 Windows EXE 与 Android APK 候选。** 手动运行 `release-media-control2.yml`，`mode=build`、精确同 SHA `producer_run`/`producer_attempt`。核验 Windows portable/setup/source/native-sources、安装/卸载和实际 DLL 加载；Android arm64 release 签名 APK、x86_64 instrumentation APK、API24与API37 16 KiB smoke；记录候选 asset hash、source ZIP、metadata 和 attempt。四个签名 secret 仅由 hosted job 使用。
5. **副屏独立验收。** 在满足签名启动策略的合规 hosted Windows runner 可用后，手动运行 `virtual-display-control2.yml`，设置 `device_test=true` 并选择 `device_image`。当前 Windows 2022/2025 公共 runner 都会在 `testsigning Yes` preflight 失败，不能把 helper/driver artifact 当设备验收通过。
6. **正式晋级。** 先接入同 SHA `release-acceptance`，以候选 APK/EXE/portable 运行 acceptance.py 要求的10类真实案例：四方向至少30秒画面、捕获与播放声音、OS输入反馈及释放；Android API24、API37 16 KiB、arm64 release/R8；取消重连清理、Tailnet media consent、受信任签名虚拟显示设备。保存原始非空证据及哈希，再以 `mode=promote` 提供精确 candidate/evidence run 与 attempt。只在 `promote.py` 核过完整原始证据与候选同字节后，接受 `Chenova-Oreach-complete-media-release-*` artifact。

由于 `release-media-control2.yml` 目前只在自身脚本/workflow/tests 路径 push 时自动启动，应用或 engine 新 SHA 不会自动完成 EXE/APK 打包。`windows-control2.yml` 与 `android-control2.yml` 本身也没有 push/PR trigger，须由统一 release build reusable 调用或提供 producer run/attempt 手动运行。

## 验证与本地记录

- Python/PyYAML 只读解析 Oreach `dev2` 的11份 workflow；逐项记录 push/PR/path/dispatch/workflow_call、输入、job 与 artifact 上传名称。
- GitHub API 核对 Oreach/Ornova `dev2` SHA、8个旧 run 的 event/SHA/attempt/job 结果、旧 artifact 名称/过期状态、repository secret **名称**、repository variable 名称、runner 数量及 release workflow 历史 run。未请求或记录 secret 值。
- `.local/control2-ci/readiness168/verify_readiness.py` 静态检查 producer 必需 job/artifact 名、Ornova pin/lock 接点、workflow dispatch 输入与 `release-acceptance` 接缝，并解析11份 workflow 的触发和产物；随后运行纯 Python 临时文件/归档 fixture：`tests/release_media/test_packaging.py` 13/13、`tests/release_media/test_android_archive.py` 2/2 通过。后者覆盖 producer 身份、旧 SHA/attempt 拒绝、候选/acceptance 数据合同。日志与结构化结果位于 `.local/control2-ci/readiness168/`。
- fixture 仅验证归档、SHA、ELF结构 fixture、producer身份和 promotion 数据合同；不代表 APK/EXE 编译、DSO加载、真实媒体、设备或 release acceptance 通过。
- 没有运行 Cargo、Gradle、Node、应用、Sunshine/Moonlight、模拟器、驱动或本机媒体。没有触发 GitHub Actions。

## 剩余阻断

1. Oreach `dev2` 仍是旧 SHA，Ornova pin `959f725…` 已落后远端 `dev2=fd3e7c0…`；Cargo.lock 仍为 `acd6a029…`，先统一 pin、hosted refresh 和审核回填。
2. Windows 真正交互媒体依赖未配置的 `OREACH_MEDIA_CLOUD_READY`、`OREACH_MEDIA_TESSERACT` 及零个匹配 self-hosted runner；当前提交版最终 media gate 会因 interactive skipped 失败。任务162只读审任务说明，待其完成后按新提交的最终 workflow 重新判定 Android host-pair 与完整 gate。
3. 虚拟显示真实设备在公开 Windows 2022/2025 hosted runner 遇到 `testsigning Yes` 并按策略停止安装；需要合规 runner 才能完成签名设备证据。
4. 当前没有 `release-acceptance` job 的已提交实现，也没有任何同新 SHA 候选或正式 release artifact；十类真实验收与促销晋级仍待接入/执行。

可复核资料：`.local/control2-ci/readiness168/verification.json`、`test_packaging.log`、`test_android_archive.log`；来源报告为 `control2/reports/148-hosted-ci-failure-handoff.md`、149、150、153、154、155、160、161、113、108、116。
