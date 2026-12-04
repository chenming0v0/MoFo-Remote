# 24 — 独立交付脚本审查

审查日期：2026-11-29。工作根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。审查对象为当前磁盘上的根仓收集/验收脚本、发布清单和四仓已有工作流。

**结论：发现 3 项 P1 发布阻塞和 1 项 P2 证据完整性问题。** 临时 Python 执行了 15 个场景：1 个正常格式对照通过，8 个负向场景被拒绝，6 个负向场景错误通过，归并为下述 4 个问题。目前不能以这两个脚本均退出 0 作为完整发布验收依据。

已读取 PLAN、DECISIONS、IMPLEMENTATION-CONTRACT、RELEASE-CHECKLIST、BASELINE，以及现有 11–15 实施报告。审查时 16/17 实施报告、Onexus Rust 工作流尚未出现；后端仍在实现。只写本报告和本会话 scratch，未改源码/工作流，未调用子代理，未本地编译，未触发 CI 或执行 Git 写操作。根仓两个脚本在复现前后 SHA256 一致。

**复现方法与证据位置**

临时脚本：[reproduce.py](C:/Users/HEI/.fastctx/world/conversations/codex-3eb2b0d5/scratch/delivery-review/reproduce.py)。结果：[results.json](C:/Users/HEI/.fastctx/world/conversations/codex-3eb2b0d5/scratch/delivery-review/results.json)。独立静态检查：[check_workflows.py](C:/Users/HEI/.fastctx/world/conversations/codex-3eb2b0d5/scratch/delivery-review/check_workflows.py)。四仓 Git/API 初始快照：[snapshot.json](C:/Users/HEI/.fastctx/world/conversations/codex-3eb2b0d5/scratch/delivery-review/snapshot.json)。

执行命令：

```text
python -B C:/Users/HEI/.fastctx/world/conversations/codex-3eb2b0d5/scratch/delivery-review/reproduce.py
python -B C:/Users/HEI/.fastctx/world/conversations/codex-3eb2b0d5/scratch/delivery-review/check_workflows.py
```

复现直接导入原 `collect_release.py`，仅替换其 `gh()` 边界，以固定 API JSON 和文件内容模拟 Release 下载；随后通过 Python 子进程运行原 `verify_delivery.py`。样本全部位于 scratch，未放入正式 artifacts。APK/PE/归档是检验脚本判定条件的格式样本，不是可安装或经编译的产品。这里验证的是现有 Python 实际执行结果；真实 GitHub 日志另列于后文。

**1. [P1] 必需 CI 集合由调用者提供，遗漏失败工作流会被判为全部通过**

位置：[collect_release.py:30](C:/Users/HEI/Desktop/MoFo-Remote(2)/scripts/collect_release.py:30)，相关校验 [verify_delivery.py:83](C:/Users/HEI/Desktop/MoFo-Remote(2)/scripts/verify_delivery.py:83)。

触发场景：Oreach 同一发布提交的 Android、Windows 工作流成功，但 Engine 工作流失败；收集清单没有填写 `required_run_ids`。收集器自动退化为只核验当前组件的 `run_id`，验收器只检查生成的列表非空及列表中每项成功，没有要求列表覆盖既定工作流身份。即使显式填列表，也没有校验它是否完整。

复现 `partial_ci_omitted_from_manifest`：同一 `main2`/SHA 的 Engine run 101 为 `failure`，Android 102、Windows 103 为 `success`。两个 Oreach 组件都省略 `required_run_ids`。原收集器退出 0，原验收器退出 0，输出 `验证 16 个产物，0 个失败组件`；记录的 API 调用没有查询 Engine 101。对照 `listed_failed_required_run` 把 101 列入清单，收集器立即退出 1。

实际影响：Oreach 的完整验证分布在 [engine-control2.yml:68](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/engine-control2.yml:68)、[android-control2.yml:157](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/android-control2.yml:157)、[windows-control2.yml:120](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/windows-control2.yml:120)。下载到两个应用包不等于 Engine 的 UDP/TLS/跨平台测试通过。依赖人工列表会把遗漏的失败 CI 当作不存在。

最小修复建议：维护发布策略中固定的仓库→workflow path/ID 集合；收集时要求每个必需 workflow 都有该审核 SHA、`main2` 的成功 run，拒绝缺失、重复身份或错误 workflow。保留 workflow 身份到 provenance，二次验收重新检查集合完整性；不能用“任意非空成功列表”替代完整 CI 门禁。

**2. [P1] 按文件后缀判断组件存在，源码包可冒充服务/协议平台交付**

位置：[verify_delivery.py:73](C:/Users/HEI/Desktop/MoFo-Remote(2)/scripts/verify_delivery.py:73)，资产筛选位置 [collect_release.py:39](C:/Users/HEI/Desktop/MoFo-Remote(2)/scripts/collect_release.py:39)、[collect_release.py:49](C:/Users/HEI/Desktop/MoFo-Remote(2)/scripts/collect_release.py:49)。

触发场景：人工资产清单漏掉平台文件。收集器只下载所列文件，并从云端 SHA256SUMS 选出这些条目写成本地清单；验收器比较的也是这份已裁剪清单。Onexus/Ornova 只要求存在任意 `.zip` 或 `.tar.gz`，不能区分源码归档与平台包。

复现 `required_assets_omitted_from_manifest`：模拟云端 Release 仍有完整资产与原始校验清单，只修改收集清单，使 Onexus 只选 `corresponding-source.tar.gz`，Ornova 只选 `ornova-0.1.0-control2.1-source.tar.gz`，Windows 只选 setup EXE。完全没有 Onexus 可执行服务/CLI、CF 可部署包、OpenAPI、Ornova 平台库，也没有 Windows portable/source/native-source 包，仍然得到：

```text
[OK] Chenova-Oreach-app: 2 个产物
[OK] Chenova-Oreach-exe: 1 个产物
[OK] Chenova-Onexus: 1 个产物
[OK] Chenova-Ornova: 1 个产物
验证 5 个产物，0 个失败组件
```

实际影响：首次发布手工填写清单时只要漏选，就能把不可运行或缺平台的交付标记为完整。该场景使用的两种源码包名直接来自 [CF package.py:32](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/scripts/package.py:32) 和 [Ornova package_dist.py:34](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/scripts/package_dist.py:34)，不依赖伪造奇异文件。要求见 [RELEASE-CHECKLIST.md:10](C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/RELEASE-CHECKLIST.md:10)、[windows-verify.py:64](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/scripts/windows-verify.py:64)。

最小修复建议：在审核过的版本清单中声明每组必需的资产角色、平台及精确文件名；收集和验收都校验完整集合。源码归档不能满足二进制平台角色；归档还应检查该角色的必需成员，如服务/CLI、协议库、Windows runtime 与引擎 DLL。平台间重名文件应先确定独立命名与打包方案，再生成云端校验清单。

**3. [P1] Release 文件未关联到选定构建，旧产物及错误依赖提交仍可通过**

位置：[collect_release.py:27](C:/Users/HEI/Desktop/MoFo-Remote(2)/scripts/collect_release.py:27)、[collect_release.py:57](C:/Users/HEI/Desktop/MoFo-Remote(2)/scripts/collect_release.py:57)、[verify_delivery.py:81](C:/Users/HEI/Desktop/MoFo-Remote(2)/scripts/verify_delivery.py:81)、[verify_delivery.py:89](C:/Users/HEI/Desktop/MoFo-Remote(2)/scripts/verify_delivery.py:89)。

触发场景：发布者误从旧 run 的下载目录上传文件及原 SHA256SUMS，再给收集器指定新标签与新成功 run。脚本只证明“标签 SHA = 所选 run SHA”和“下载文件 = Release 校验和/API digest”，没有证明文件来自该 run，也没有读取已下载的 build-info 或锁文件。GitHub Release asset 的 digest 能证明上传字节一致，但其中没有建立所选 Actions run 与文件的对应关系。

两个直接复现：

- `old_payload_new_tag_and_run`：新标签、成功 run、provenance 均为 `111…111`，所下载 `build-info.json.commit` 为 `aaa…aaa`，`runUrl` 为旧 run 99，源码 ZIP 中也保留旧提交标记。Release 的 checksum 与 digest 正确对应这些旧文件。收集、验收均退出 0，`16 个产物，0 个失败组件`。
- `cross_repo_dependency_mismatch`：Oreach 的 `build-info.json.ornovaSource` 和 `Cargo.lock` 均指向 `branch=dev2#aaa…aaa`，同时交付的 Ornova provenance 为 `333…333`。收集、验收均退出 0，`17 个产物，0 个失败组件`。这会把应用实际使用的协议实现与一起交付的协议版本混在一套“通过”结果中。

补充边界：`old_tag_and_run_consistent` 将标签与所有 run 同时改成旧 SHA，也退出 0；脚本没有接收审核目标 SHA 的输入，因此无法判断自洽记录是否对应本次批准的发布提交。这里应校验冻结的发布计划，不能简单要求历史 Release 永远等于当前 main2 分支顶端。对照 `tag_run_mismatch` 只改标签 SHA，收集器会拒绝。

已有构建信息可以直接利用：[Windows build-info](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/scripts/windows-verify.py:103) 写入 commit、Ornova source 和 run URL；[Android record-build](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/ci/record-build.py:15) 写入 source/event SHA、Ornova source、run URL；[Ornova package_dist](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/scripts/package_dist.py:48) 写入 commit/run/target；[CF package](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/scripts/package.py:35) 写入 commit/run URL。当前根仓校验器均未解析。

最小修复建议：发布清单冻结各仓审核 SHA、必需构建元信息和依赖 rev；校验 build-info 的 commit/run/平台/版本、Cargo.lock 中 Ornova 精确提交与审核计划一致。发布上传应直接使用这些已验证 run 的 artifact，并记录文件哈希关联；根仓二次验收交叉检查该关联、源码包与二进制的构建记录，不能仅对收集器新生成的 provenance 做内部自洽比较。

**4. [P2] 原始校验清单、API JSON 和完整日志丢失后仍显示验证成功**

位置：[verify_delivery.py:74](C:/Users/HEI/Desktop/MoFo-Remote(2)/scripts/verify_delivery.py:74)、[verify_delivery.py:98](C:/Users/HEI/Desktop/MoFo-Remote(2)/scripts/verify_delivery.py:98)。

触发场景：复制/清理交付目录时漏掉构建记录，只留下派生的 provenance 与空 build.log。验收器不读取 `run.json`、`release.json` 或保存的云端原始 SHA256SUMS，对日志只检查文件存在。

复现 `missing_original_evidence`：先正常收集，再删除四组全部 `run.json`、`release.json` 和原始 checksum asset，把四份 build.log 截成 0 字节。原验收器仍退出 0，`验证 16 个产物，0 个失败组件`。这与 [RELEASE-CHECKLIST.md:22](C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/RELEASE-CHECKLIST.md:22) 的原始构建证据保存要求不符。

实际影响：交付报告继续显示通过，却无法独立追溯构建 API 记录和原始日志，也不能复核本地清单是否准确选自原始云端清单。

最小修复建议：provenance 记录原 checksum asset 文件名；强制原始 API JSON、checksum 文件、非空日志存在且能解析，对 run ID/SHA、Release tag、资产列表和选中 hash 进行交叉核对。

**15 个场景的实际执行结果**

下表“收集/验收”为退出码；“—”表示收集已失败，没有继续验收。

| 场景 | 收集/验收 | 判定 |
|---|---|---|
| valid_format_fixture | 0 / 0 | 正常格式对照 |
| missing_component | 0 / 1 | 缺整个 Onexus 目录，被拒绝 |
| missing_listed_file | 0 / 1 | 清单内 APK 被删除，被拒绝 |
| tampered_download | 0 / 1 | APK 改一个字节、保留长度及原 hash，被拒绝 |
| wrong_checksum | 0 / 1 | 本地期望 hash 错误，被拒绝 |
| wrong_github_digest | 0 / 1 | GitHub asset digest 错误，被拒绝 |
| tag_run_mismatch | 1 / — | 标签与 run SHA 不一致，被拒绝 |
| listed_failed_required_run | 1 / — | 已列出的必需 CI 失败，被拒绝 |
| missing_cloud_checksum_entry | 1 / — | 云端清单缺所选资产条目，被拒绝 |
| partial_ci_omitted_from_manifest | 0 / 0 | 假阳性，问题 1 |
| required_assets_omitted_from_manifest | 0 / 0 | 假阳性，问题 2 |
| old_payload_new_tag_and_run | 0 / 0 | 假阳性，问题 3 |
| cross_repo_dependency_mismatch | 0 / 0 | 假阳性，问题 3 |
| old_tag_and_run_consistent | 0 / 0 | 缺审核 SHA 约束，问题 3 补充边界 |
| missing_original_evidence | 0 / 0 | 假阳性，问题 4 |

所有样本及逐次 stdout/API 调用列表保留于 [repro-sixo914p](C:/Users/HEI/.fastctx/world/conversations/codex-3eb2b0d5/scratch/delivery-review/repro-sixo914p)。重复运行会建立新的 scratch 子目录。

**四仓工作流、资产来源及现有云端证据**

6 份现有工作流均已读取，并用 Python 静态确认 dev2/main2 push、main2 PR、branch-policy、contents:read，所有 upload-artifact 均设置 `if-no-files-found: error`。具体同仓 dev2 PR 检查与 job 依赖已人工阅读；分发步骤没有执行。结果为 [workflow-static.json](C:/Users/HEI/.fastctx/world/conversations/codex-3eb2b0d5/scratch/delivery-review/workflow-static.json)。

| 仓库/工作流 | 已实现的产物形态与交付要求 |
|---|---|
| 根仓 control2.yml | workspace 只查 git diff、根 artifacts 跟踪状态、子仓 README 和任务文档；其成功不覆盖子仓编译或发布资产 |
| Ornova protocol-control2.yml | Linux/Windows/Android 三目标；每个 artifact 内为 `dist/ornova-<version>-<target>/`，含 rlib、静态库、CLI、源码/vendor tar.gz、Cargo.lock、build-info 和 SHA256SUMS；平台 Release 外层包和去重命名尚需统一 |
| Oreach engine-control2.yml | Linux/Windows/Android 原生库、生成绑定、依赖源码、自有源码、lock、BUILD.json；跨平台完整成功需纳入应用发布门禁 |
| Oreach android-control2.yml | release arm64 APK、debug x86_64 APK/test APK，以及 API24/API37.0 两组 smoke 证据；正式 APK 名为 `Chenova-Oreach-v0.1.0-control2.1-android-arm64.apk` |
| Oreach windows-control2.yml | setup EXE、portable ZIP、source ZIP、native-sources ZIP、Cargo.lock、build-info、checks 和 SHA256SUMS；详细必需文件见 windows-verify.py:64 |
| Onexus cf-control2.yml | Worker、webui、迁移、OpenAPI、对应源码、package-lock、BUILD-INFO、校验清单；为可部署目录，尚需确定 Release 外层包；Rust 服务 Linux/Windows 包仍待工作流实现和验收 |

未找到已提交的 `collect_release.py` 输入资产清单；目前只有脚本接口、检查表与各 CI dist 定义。不得把上表 CI artifact 名直接当作已经存在的 Release asset 名。特别是 Ornova 各目标输出存在重名文件，Windows/CF 的 SHA256SUMS 含相对目录条目，而根仓验收只接受平铺文件名；需先冻结实际上传包名与对应云端 hash，再做首次真实下载验收。这是当前集成未完成状态，未另列为已发布事故。

实际只读查询 `gh api` 和 `gh run view --log` 得到以下快照，完整 API 与日志保存在同一 scratch 目录下 `run-<ID>.json/.log`：

| 仓库/运行 | 提交 | 实际结果 |
|---|---|---|
| [根仓 46220569949](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46220569949) | `39bc03195df05c302ddc4132258f7379b94871c0` | workspace 与 branch-policy 成功 |
| [Ornova 46222072148](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46222072148) | `125064eb18f4602e6ce8867b9b51d7ce6c87825d` | 整体失败；Linux network 测试 `short_accept_timeouts_preserve_authenticated_pending_state` 失败；Windows/Android Clippy 失败 |
| [Oreach Engine 46222184893](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46222184893) | `6d79e09f04df2bb52f7b9484e830c1448dc78e07` | lock 阶段 serde 精确版本 1.0.219/1.0.229 冲突；下游 Windows/Android skipped |
| [Oreach Android 46222184880](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46222184880) | 同上 | 两个 build 在 setup-android 失败，日志为 `Failed to find package 'tools'`；emulator skipped |
| [Oreach Windows 46222184891](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46222184891) | 同上 | setup-android 同样找不到 `tools`；失败证据上传也因路径不存在失败 |
| Onexus | — | dev2/main2 查询均无 run |

四仓 `v0.1.0-control2.1` Release 查询均返回 HTTP 404，四仓 main2 run 查询均为空。因此没有真实发布资产可用于本轮端到端下载验证。上述失败均按固定 run ID 记录，没有用之后的工作区变动推定它们已修复。

**依赖、源码对应与隔离核对**

- [Oreach engine/Cargo.toml:14](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/Cargo.toml:14) 与 [Onexus Cargo.toml:32](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/Cargo.toml:32) 的 Ornova 依赖仍为 `branch = "dev2"`。Ornova/Oreach engine/Onexus 的 Cargo.lock、CF package-lock.json 均未落盘或跟踪。这符合实现期 bootstrap 状态；按契约第 73 行，发布前仍须改为审核 rev、回填云端锁文件并完成相应 CI。问题 3 已验证当前根脚本不会替发布流程执行这道检查。
- 四仓 `snapshot-control2-20261129^{}` 均等于 BASELINE.json，四仓本地 main/dev 也均等于各自 baseline；Git 元数据目录全部位于带 `(2)` 的当前工作根下。未读取另一组实现。详细值见 [final-static.json](C:/Users/HEI/.fastctx/world/conversations/codex-3eb2b0d5/scratch/delivery-review/final-static.json)。
- 初始快照中根仓三个 gitlink 仍指向 baseline；主分支当前检查通过不能说明已经绑定本轮子仓实现，需由集成者随最终审核 SHA 更新。审查期间根仓 HEAD 从 `39bc031…` 变化为 `c4ad767…`，是共享工作区的并发更新；本审查没有切换或提交。6 份 workflow 中 CF 增加了 `contract:compile`，已重新读取并纳入最终静态检查。
- 对四仓 Git 索引文件名及内容进行检查，没有发现被跟踪的 artifacts/target/build/dist/node_modules/.local、应用二进制、签名容器、环境秘密文件、完整私钥 PEM 标记或常见 token 格式。初筛在探索报告中命中的 `BEGIN PRIVATE KEY` 是格式说明，复核无实际私钥内容。未打开本地签名秘密目录。
- 根仓 `.gitignore` 实测忽略 artifacts 和 `.local/control2-signing` 测试路径。现有跟踪 diff 检查通过；两个被审根脚本和 6 个 workflow 均为 LF。报告也采用 UTF-8/LF。

复现时根脚本指纹：

```text
collect_release.py  2542d5e64a5ecd8cef4c6719081f56fef573e501a201762415e5fc74e6177f15
verify_delivery.py  9c63b19e08c51c9fbeb78ca5d5fcf0ba8dcabf4f7b9e7c3e56be6dae23802f67
```

发布放行仍需修复上述完整 CI、必需资产、构建来源三项 P1，并恢复 P2 要求的完整原始证据；完成锁定依赖、四仓 main2 成功构建及真实 Release 下载后，再用同一组负向场景和实际资产验收。
