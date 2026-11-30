# 任务 148：GitHub-hosted CI 旧失败接手映射

审查日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

## 结论

四个 `dev2 → main2` PR 仍指向各仓当前已提交的旧 SHA。GitHub-hosted 日志所验证的是这些旧提交；本地未提交差异没有对应的新 SHA run。日志中的编译缺参、Rustfmt、Oreach transport pin、gettext 源码归档、Android 首帧和 preview 交互失败，当前工作树都有针对性修复；它们仍须在新 SHA hosted 重验。新 SHA 的 Oreach/Onexus Engine/Rust 验收还受 Ornova revision 与 Cargo.lock 尚未同步阻断。虚拟显示 acceptance 则明确缺真实设备结果，不能用 helper/driver 构建替代。

本任务只读取 PR、branch protection、Actions run 元数据与失败日志，并对照当前 workflow、源码差异和既有 task/report。未运行项目构建、Cargo、Gradle、浏览器、应用、媒体或本机服务；未改源码、workflow、Issue、Release，未提交/推送，未触发新 workflow，未派生或联系代理。日志原文没有保留；经筛选和敏感字段剔除的错误摘录位于 `.local/control2-ci/review148/failed-log-excerpts.txt`。该文件不含凭据。

## PR、SHA 与保护检查

API 返回的四个开放 PR 都以 `main2` 为 base、`dev2` 为 head。branch protection 均为 strict，唯一 required status check context 是 `branch-policy`。以下 base/head 都是 API 返回的完整 SHA；run URL 对应 GitHub 失败日志。

| 仓库 / PR | base `main2` SHA | PR `dev2` head SHA（当前已提交） | required check | 当前 head 最新失败 run |
|---|---|---|---|---|
| [MoFo-Remote #4](https://github.com/chenming0v0/MoFo-Remote/pull/4) | `c773dee7ab91f534d900e286e363cf4190fdb4e2` | `533298ced50a94267721b7778c356dddde1c0189` | `branch-policy`（strict） | [46287043533](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46287043533)，prototype 失败 |
| [Chenova-Ornova #3](https://github.com/chenming0v0/Chenova-Ornova/pull/3) | `fc4ffad32848fd09b17037e18d2d4f3d716e3167` | `959f725ab9547e41a704ad4ebacf94ab6ae60847` | `branch-policy`（strict） | [46293409218](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46293409218)，Linux Tests 失败 |
| [Chenova-Oreach #3](https://github.com/chenming0v0/Chenova-Oreach/pull/3) | `79cebcf1763058a877c4a862f7e2fc867ead072e` | `7e098535ca24a7b35610494f42b936c0c611a193` | `branch-policy`（strict） | Engine [46294309310](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309310)、Media Source [46294309333](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309333)、transport [46294309282](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309282)、virtual display [46294309255](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309255) 均失败；Media Native push run [46294303680](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294303680) 失败 |
| [Chenova-Onexus #4](https://github.com/chenming0v0/Chenova-Onexus/pull/4) | `2f15baec79dd24fd09da1d54b7b9103e63fb5421` | `97058ed969eab0efbcc10774d03eb8497d57fac6` | `branch-policy`（strict） | [46294198647](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46294198647)，Linux/Windows Rust build 失败 |

本地四个分支名仍为 `dev2`，各仓 HEAD 与 PR head 一致；Actions API 中表列失败 run 的 `headSha` 也与对应 PR head 一致。当前改动尚未提交。根仓 `HEAD` 记录的三个 submodule gitlink 分别为 Ornova `a4d54b7a04332cadab93d780a6eec67c275f83a0`、Oreach `ac7ff0088572f54b6c7a04ffa74317a8f1e9a164`、Onexus `4d3333fbd5674446232b09b424c329de7c616b77`，都不同于本地对应子仓 HEAD。集成根仓前必须将最终组件提交同步到 gitlink。

当前 PR rollup 还显示：根 `Control2 workspace` 的旧 SHA run 46287043566 成功；Ornova 的 branch-policy/lock/source 成功而 Linux Tests 失败、build 跳过；Oreach 的 shared-ui、Tailscale consent、source-license/protocol-mtu 等部分 job 成功，但同 SHA 的其他 workflow job 失败；Onexus CF run 成功。上述成功均绑定旧 head SHA，不构成当前工作树实现验收。

## 失败日志到当前修复映射

| 仓库 / 失败 run | 日志阶段与实际错误 | 当前工作树证据与分类 |
|---|---|---|
| 根 preview [46287043533](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46287043533) | `prototype` 的 “Exercise both viewports and capture evidence” 中 3 项 Playwright 失败：Windows 离线设备卡只露出底部 12px 时滚轮没有移动目标区；Android 自建服务器身份和 Tailscale 登录用例在 busy 按钮尚未启用时点击，分别未选中身份、未发出 Auth Key 登录 DTO。几何检查与 Wasm 阶段通过，Playwright 失败后 finish/发布步骤未运行。 | 当前 `design-preview/qa/geometry.mjs`、`interactions.mjs`、`accounts.spec.mjs`、`tailscale.spec.mjs` 有相应滚动边界和等待控件启用/确认状态改动；任务 105 记录前两类同步修复，任务 97 记录 12px 几何回归。当前 diff 还包括 41/40 交互、每平台 57 张截图及任务 143 的敏感 trace/截图/ZIP 递归脱敏门禁。归类：**针对性修复已在工作树，待新 SHA 的 preview hosted 重跑**。本次没有运行任务 147 所列的浏览器复核。 |
| Ornova [46293409218](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46293409218) / push [46293404235](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46293404235) | Linux `Tests` 编译 `impl/src/transport/media_stream.rs:115` 和 `:148` 时各报 `E0061`：`runtime::receive_two` 需要第五个 `bool` 参数。Rust 编译停止，旧 run 没有启动 TURN runner，不能说明真实 relay 结果。 | 当前 `media_stream.rs` 两处普通数据操作都显式传 `false`；任务/报告 109 依据 `runtime::receive` 契约说明该值保留普通取消语义。当前 workflow diff 加入真实 coturn isolated-network `turn-relay`、边界证据、redaction 和最终 gate（任务 121/122/137）。归类：**编译缺口已针对修复，旧 run 没有 relay 证据；待新 SHA 全 workflow 与真实 TURN gate**。 |
| Oreach Engine [46294309310](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309310) | `linux` job 的 `Static checks` 到 `cargo +1.100.1 fmt --all -- --check` 报 `Diff in`，涉及 `engine/core` 的 control-plane、routes 和 relay test 文件；后面的共享媒体合同、Engine 测试、真实 HTTPS/UDP、Clippy 和构建未执行。 | 当前 Oreach diff 含报告 113 所列 Rustfmt 整理（原日志覆盖的 control-plane、routes、`core/tests/relay/control_plane.rs` 等路径）。但 `engine-control2.yml` 先运行 `ci/check_transport_lock.py`；当前 `engine/Cargo.toml` 指向 Ornova `959f725…`，而 `engine/Cargo.lock` 的唯一 Ornova source 仍为 `acd6a029…`。任务/报告 107 的 checker 会在后续 `fmt` 前拒绝不一致锁。归类：**旧 Rustfmt 故障有本地修复待新 SHA；新 SHA 的 Engine hosted 仍被真实 revision/lock 不一致阻断，必须先审核并回填新 lock**。 |
| Oreach transport [46294309282](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309282)（push 同因 [46294303734](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294303734)） | QUIC 与 Tailnet 矩阵均在 `tests/media/transport/static_check.py:28` 的 Ornova 固定来源断言失败；编译/传输矩阵没有启动。独立 `tailnet-consent` job 11/11 成功，但不覆盖 QUIC/Tailnet route 矩阵。 | 当前 `media-transport-control2.yml` checkout pin 与 `cloud_evidence.py::ORNOVA_SHA` 都更新到当前 Ornova `959f725…`；静态检查从两者解析并要求一致。归类：**旧 SHA 来源错配已有本地修复；必须在 Ornova 下一新 SHA 可用后再次同步这两个固定值和依赖锁，再重跑 transport**。 |
| Oreach Media Source [46294309333](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309333) 与 Media Native push [46294303680](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294303680) | `windows-sunshine` 与 `windows-native` 在 Windows 源码封存中拒绝 `mingw-w64-gettext-1.0-1.src.tar.zst`：验证器找不到有效源码实体。Media Source 的 source-license/protocol-mtu 通过；两条 Windows 消费路径未完成封存/构建。 | 当前 `scripts/media/package_sources.py`、`source_lock.py`、`windows_dependencies.py` 等 diff 对 gettext 归档内部真实 `.tar.lz` 源、PKGBUILD/.SRCINFO 来源与摘要做核验；报告 108 记录 hosted 根因和修复。归类：**定向修复已在工作树，待 Windows hosted 重跑证明两条路径均能完成源码封存和后续构建**。 |
| Oreach Android media [46294303680](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294303680) | `android-client` 安装与 APK 构建完成，但 AVD instrumentation 在 `真实首帧未呈现` 断言失败；随后设备端 `media-evidence` 目录缺失，`adb pull` 也失败。`windows-media-gate` 因依赖失败而失败。 | 当前 `AndroidMediaSinkTest.kt` 等待有效、正尺寸、附着可见的 Surface，并在首帧/帧数/音频失败时先写诊断；`cloud_instrumentation.sh` 即使 instrumentation 失败也继续收集 logcat 与设备文件，并 fail-closed 检查 evidence/manifest。任务 104/112/114 有实现及 mock/静态证据，未证明 AVD 已修好。归类：**失败路径与诊断已针对性改造，待新 SHA AVD 实跑及 gate 复核**。 |
| Oreach virtual display [46294309255](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309255) | helper 与 driver build job 成功；workflow `device_test` 默认为 false，真实 `device` job 被跳过；`acceptance` 明确因缺实际安装、扩展显示、像素和恢复证据失败。 | 当前 workflow 的 acceptance 正确要求真实 device artifact；报告 103 说明当前 helper 尚无 Authenticode 签名发行资产，生产安装仍关闭。归类：**真实交付验收缺口仍存在**。需先提供符合信任清单的签名 helper/官方驱动资产，再对新 SHA 用 `device_test=true` 的 hosted Windows runner 运行；仅把输入设为 true 不能替代签名资产。 |
| Onexus Rust [46294198647](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46294198647) / push [46294192769](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46294192769) | Linux 与 Windows `Check source and contract` 均在 `cargo +1.100.1 fmt --all -- --check` 因 `server/src/api/sessions.rs`、`server/src/relay/socket.rs`、`server/src/relay/udp.rs` 的格式差异失败；后续 server tests/build 未运行。 | 当前 Onexus 三个文件的未提交 diff 与日志 Rustfmt 差异逐项吻合。当前 `Cargo.toml` 还指向 Ornova `959f725…`、`Cargo.lock` 仍精确固定 `acd6a029…`；两者需跟随成功的新 Ornova SHA 通过 hosted lock-refresh 候选锁审核后同步。归类：**Rustfmt 有本地修复；新 SHA Rust/CF 全验收待 revision/lock 集成及 hosted 重跑**。 |

Oreach 最新 `Shared UI control2` 成功 run 46294309334、Onexus CF 成功 run 46294198719/46294192774、根 `Control2 workspace` 成功 run 46287043566 均绑定上表旧 SHA。它们只可说明当时所 checkout 源码的对应 job 结果，不替代当前 profile/password、交付 verifier、preview 或其他未提交差异的 hosted 验收。

## 新 SHA 集成与 dispatch 顺序

以下命令是集成完成后供主集成流程执行的步骤；本任务没有执行它们。每个新 run 都需先核对 `headSha`、run ID/attempt、PR base/head 与 artifact，再判成功。

1. **先完成 Ornova，并获取其成功的新提交 SHA。** 把 `media_stream.rs`、TURN runner、boundary probe、protocol workflow 与日志脱敏改动整合进 Ornova `dev2` 后运行：

   ```bash
   gh workflow run protocol-control2.yml \
     --repo chenming0v0/Chenova-Ornova --ref dev2
   ```

   通过标准：`branch-policy`、lock/source、Linux 普通 fmt/tests/clippy/build、Windows/Android build、`turn-relay` 和最终 `gate` 全部成功；runner 确实在 hosted 隔离网络执行全部场景，包含双向 TURN/QUIC 与 1452 可达、1453 在 adapter 前拒绝；artifact 的 coturn 来源/摘要、当前 run SHA、结果与日志哈希一致，凭据脱敏回读成功。旧 run 的编译失败不提供 TURN 结果。

2. **再把 Ornova 成功 SHA 同步到 Oreach 与 Onexus，并刷新各自锁文件。** 更新 Oreach `engine/Cargo.toml`、Onexus `Cargo.toml` 的固定 Ornova revision；Oreach `media-transport-control2.yml` checkout ref 与 `tests/media/transport/cloud_evidence.py::ORNOVA_SHA` 也必须精确使用同一 SHA。分别在 manifest 集成提交进入各自 `dev2` 后，由 hosted lock-refresh 生成候选：

   ```bash
   gh workflow run lock-refresh-control2.yml \
     --repo chenming0v0/Chenova-Oreach --ref dev2
   gh workflow run lock-refresh-control2.yml \
     --repo chenming0v0/Chenova-Onexus --ref dev2
   ```

   审核每个候选 artifact 的 run/attempt/head SHA、Ornova `rev`/precise SHA、lock diff 和摘要后，才回填相应 `Cargo.lock` 并提交。Oreach checker 必须证明 manifest、查询 revision 与 precise commit 完全相同；Onexus lockfile/metadata job也须通过。当前 Oreach 和 Onexus 两份 lock 都仍是 `acd6a029…`，不能进入 `--locked` 正常验收。

3. **在同步后的 Oreach 新 SHA 上跑 Engine、transport/Tailnet、媒体与共享 UI。** 使用 `engine-control2.yml`、`media-transport-control2.yml`、`media-control2.yml` 和 `shared-ui-control2.yml`（若集成提交的自动触发已产出同一 SHA run，可直接复核，不另行重复 dispatch）。通过标准包括：Engine fmt、锁检查、真实 HTTPS/UDP、测试、Clippy 和 build 成功；transport static check 与新 Ornova SHA 一致，QUIC/Tailnet 真实矩阵运行并通过；Media Native 中 `windows-native`、Sunshine 源码封存、Android AVD instrumentation 及 `windows-media-gate` 成功；profile/common UI 的 shared-ui workflow 在含当前源码的 SHA 成功。对虚拟显示另行确认签名 helper/驱动资产已就绪后，再以 `workflow_dispatch` 的 `device_test=true` 运行；要求设备 artifact 实际记录安装、显示扩展/像素与原拓扑恢复。

4. **在同步后的 Onexus 新 SHA 上跑 Rust 与 CF。** 运行或复核 `rust-control2.yml` 和 `cf-control2.yml`。Rust 标准 fmt、server 测试、真实 TURN hosted 网络门禁、构建与 relay verification evidence 全部成功；CF package verification 与 OpenAPI/合同门禁成功。两边 artifact 和日志必须绑定同步后的同一 Onexus SHA 及其已审核锁。

5. **组件 SHA 确认后更新根仓 gitlinks，最后验收 preview/workspace。** 根仓记录最终 Ornova/Oreach/Onexus gitlink，再运行：

   ```bash
   gh workflow run prototype-control2.yml \
     --repo chenming0v0/MoFo-Remote --ref dev2
   gh workflow run control2.yml \
     --repo chenming0v0/MoFo-Remote --ref dev2
   ```

   preview 通过标准（任务153后的当前本地合同）：45份shared source hash与clean-source一致；Wasm/clean-source、8项geometry、至少41组交互/40组Canvas、Windows与Android各58张截图（包括官方线路选中图）、finish/最终包与递归敏感证据门禁全部成功。workspace需执行patch/artifact核对及delivery和artifact verifier正负fixture。所有结果必须属于包含最终根gitlinks与预览/交付差异的新root SHA。

每个阶段都下载并保存该 SHA 对应的 run JSON、失败/成功完整日志、artifact 清单与关键证据；失败时先按失败 job/stage 回到本表，不用同 SHA 的旁路成功 job 推断整个 gate 通过。完成上述新 SHA 运行前，当前结论保持“修复待 hosted 重跑、lock 待刷新、虚拟显示设备验收因公开Windows runner `testsigning Yes` 被fail-closed阻断”。官方签名包已通过本轮签名/CAT核验；设备安装与真实像素/拓扑验收仍未执行。

## 后续 hosted 设备策略补充（2026-11-30）

后来按本报告建议以 `device_test=true` 分别运行 GitHub-hosted Windows 2022 run `46342727765` 和 Windows 2025 run `46343500409`，均为旧已提交 SHA `7e098535ca24a7b35610494f42b936c0c611a193`。两次的 helper 与 driver build 均成功，官方 `MttVDD.dll`/CAT Authenticode 和 INF/DLL catalog membership均通过；device job 都在 `install-test.ps1` cloud preflight 从真实 `boot-policy.log` 读到 `testsigning Yes`，在安装前按策略拒绝。故无需另外提供“已签名 helper”才能启动现有 device job；此前该措辞过度。已确认的云端设备阻断是两个公开runner镜像都启用了测试签名，而工作流有意拒绝此状态；没有进行驱动安装、像素测试或拓扑恢复。报告103中的“helper发行签名/生产可安装性”是产品分发门槛，不能与本设备job输入混为一谈。任务155继续寻找符合现有签名策略的 hosted runner；不通过允许测试签名来绕开策略。该补充 run 仍不含未提交 Windows FFI 改动，也不是新 SHA 验收。
