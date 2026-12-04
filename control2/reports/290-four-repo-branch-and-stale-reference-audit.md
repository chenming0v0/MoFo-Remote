# 四仓分支与旧引用只读审计（2026-12-02）

## 审计口径

本地分支与工作区通过 Git 只读命令盘点；远端分支、默认分支、PR、标签和保护规则通过 GitHub REST GET 查询。四仓 `origin/*` 跟踪引用与 GitHub 返回的分支 SHA 一致，因此 ahead/behind 按本地 refs 与已核对的远端 SHA 计算；审计未 fetch，也未写入 Git refs。`ahead/behind` 表示本地相对 GitHub 分支领先/落后的提交数。

## 工作区与当前 HEAD

| 仓库 | 当前分支 / HEAD | 工作区状态 |
|---|---|---|
| MoFo-Remote | `dev` / `506f2e6f14fdb3caaa35717a3cf4cb6cf94c0498` | 脏；审计开始前已有暂存、未暂存和未跟踪内容，含子模块指针状态。报告目标当时不存在。 |
| Chenova-Oreach | `dev` / `2ce189ffc45efb63d8b951960b9d257000363f29` | 干净 |
| Chenova-Onexus | `dev` / `76209326b6fea38a13630ea4af0454fd004111ef` | 干净 |
| Chenova-Ornova | `dev` / `1c2c613f3a61eea277e22368598407875ee8a011` | 干净 |

## 本地与 GitHub 分支 refs

每个单元格列出本地 SHA 与 GitHub SHA。相同 SHA 表示两端精确一致；`+N / -N` 分别表示本地领先 N、本地落后 N。

| 仓库 | `dev`（本地 / GitHub；ahead / behind） | `main`（本地 = GitHub） | `poor-dev`（本地 = GitHub） | `poor-main`（本地 = GitHub） |
|---|---|---|---|---|
| MoFo-Remote | `506f2e6f14fdb3caaa35717a3cf4cb6cf94c0498` / `0acf092b8616b517e8f6cdcba02e3738e7107cae`；`+6 / -0` | `c773dee7ab91f534d900e286e363cf4190fdb4e2` | `32d11a631079d47b8ab7639325ea55ac2334e567` | `638abaf1d8a468606e86efbc7adab326d693219e` |
| Chenova-Oreach | `2ce189ffc45efb63d8b951960b9d257000363f29` / `93d54089ed48891df6c08448c60d780b04923979`；`+3 / -0` | `79cebcf1763058a877c4a862f7e2fc867ead072e` | `b741461e485fcafc60c37b42095427b99db0a570` | `b4f0eb4d1698a118b25317912bf0a357462fb85e` |
| Chenova-Onexus | `76209326b6fea38a13630ea4af0454fd004111ef` / `76209326b6fea38a13630ea4af0454fd004111ef`；`+0 / -0` | `2f15baec79dd24fd09da1d54b7b9103e63fb5421` | `e34230b74740386a143afbde68f82cace27f3762` | `72328cf5397fb22df22927c461c9e90ff9e17ff7` |
| Chenova-Ornova | `1c2c613f3a61eea277e22368598407875ee8a011` / `1c2c613f3a61eea277e22368598407875ee8a011`；`+0 / -0` | `fc4ffad32848fd09b17037e18d2d4f3d716e3167` | `f75925266a76bf08ca3e5cb3c01ad4dac377ca18` | `4131b464ea86e76b117af7a7e5e6c715d4b589ba` |

`main`、`poor-dev`、`poor-main` 的本地与 GitHub SHA 在四仓均相同，ahead/behind 均为 `0 / 0`。远端目前仅有表中两条 `poor-*` 分支。

## 默认分支与保护规则

四仓 GitHub 默认分支均为 `main`。对每仓 `main` 的保护规则 GET 均成功，返回 strict required checks、唯一必需检查 `branch-policy`、`enforce_admins=true`、`allow_force_pushes=false`、`allow_deletions=false`；`required_linear_history=false`。四仓 `main` 分支 API 均标记为 protected。

对 `dev`、`poor-dev`、`poor-main` 的保护规则 GET 均返回 HTTP 404 和明确消息 `Branch not protected`；分支列表的 `protected` 值也均为 false。这些是成功读取后的“未配置分支保护”结果，不是 API 权限不足。审计没有遇到保护规则 API 权限错误。

## PR 状态

| 仓库 | PR | 状态 / Draft | Head | Base |
|---|---:|---|---|---|
| MoFo-Remote | #9 | open / 是 | `dev` @ `0acf092b8616b517e8f6cdcba02e3738e7107cae` | `main` @ `c773dee7ab91f534d900e286e363cf4190fdb4e2` |
| Chenova-Oreach | #8 | open / 是 | `dev` @ `93d54089ed48891df6c08448c60d780b04923979` | `main` @ `79cebcf1763058a877c4a862f7e2fc867ead072e` |
| Chenova-Onexus | #8 | open / 是 | `dev` @ `76209326b6fea38a13630ea4af0454fd004111ef` | `main` @ `2f15baec79dd24fd09da1d54b7b9103e63fb5421` |
| Chenova-Ornova | #10 | open / 是 | `dev` @ `1c2c613f3a61eea277e22368598407875ee8a011` | `main` @ `fc4ffad32848fd09b17037e18d2d4f3d716e3167` |

四个 PR 均仍是 `dev → main` 草稿，head 与当前 GitHub `dev` 一致，均未合并。本次未查询 PR checks 的终态。

## 恢复标签

下表为标签解引用后的 commit target。三种标签在四仓的本地和 GitHub 均存在，远端与本地 target 完全一致。

| 仓库 | `archive-poor-dev-20261201` | `archive-poor-main-20261201` | `snapshot-pre-moonlight-decoder-20261201` |
|---|---|---|---|
| MoFo-Remote | `32d11a631079d47b8ab7639325ea55ac2334e567` | `638abaf1d8a468606e86efbc7adab326d693219e` | `eb9abf7735fc9a1606772c260d6e007e4b0a60a5` |
| Chenova-Oreach | `b741461e485fcafc60c37b42095427b99db0a570` | `b4f0eb4d1698a118b25317912bf0a357462fb85e` | `8518e1d96d6d896926c082cbdc34f6cc3b660f04` |
| Chenova-Onexus | `e34230b74740386a143afbde68f82cace27f3762` | `72328cf5397fb22df22927c461c9e90ff9e17ff7` | `e44dc9fbc2b31762227d0356094e2534b262579a` |
| Chenova-Ornova | `f75925266a76bf08ca3e5cb3c01ad4dac377ca18` | `4131b464ea86e76b117af7a7e5e6c715d4b589ba` | `b48125bf327183d352675bf034823ddd6eb9312f` |

恢复点齐全；`archive-poor-*` 分别指向当前 `poor-*` tip，pre-moonlight 标签均保留其历史快照 target。

## 旧引用与活跃配置核对

### 活跃代码、工作流与部署说明

- Oreach 后端固定 SHA 当前正确：[`Chenova-Oreach/engine/core/tests/relay/run_cloud.py:18`](../../Chenova-Oreach/engine/core/tests/relay/run_cloud.py) 的 `EXPECTED_BACKEND_SHA` 为 `76209326b6fea38a13630ea4af0454fd004111ef`；[`Chenova-Oreach/.github/workflows/engine-control2.yml:95`](../../Chenova-Oreach/.github/workflows/engine-control2.yml) 的 checkout `ref`，以及同文件 `:143`、`:172` 的 `--backend-sha` 均为相同 SHA。该 SHA 精确等于 GitHub `Chenova-Onexus/dev` tip。
- Onexus 的旧 `main2` 命令已清除：[`Chenova-Onexus/tui/src/cloudflare.rs:41`](../../Chenova-Onexus/tui/src/cloudflare.rs) 使用 `--production-branch main`，`:125` 使用 `--branch main`；[`Chenova-Onexus/cf-edge/DEPLOYMENT.md:12`](../../Chenova-Onexus/cf-edge/DEPLOYMENT.md) 也说明 Pages 生产分支为 `main`。这些文件当前没有 `main2` 命中。
- 对四仓 `.github` 工作流、Oreach `engine`、Onexus `tui` / `cf-edge` 的 `dev2`、`main2` 和已知旧 SHA `73a0e13`、`83294a3`、`419a941` 扫描均未发现活跃引用。当前 Oreach pin 与 Onexus 生产分支说明无需修复。

### 主仓文档中的历史名称

| 路径与行号 | 命中上下文 | 判断 |
|---|---|---|
| `control2/STATE.md:37` | 历史计划仍写“四仓 `dev2` 合 `main2`”及 `main2` 全绿 | 位于标注为 2026-11-29 的历史计划；过时的操作措辞，D024 已规定新映射。 |
| `control2/STATE.md:45-48` | 旧接手波次记录四仓位于 `dev2`、PR base 为 `main2`，以及旧合并门槛 | 所属标题 `STATE.md:42` 明确标为历史接手波次并说明旧分支名由 D024 取代；保留为交接历史，不是当前操作指令。 |
| `control2/STATE.md:82,86` | 历史计划中的 Ornova 合入 `dev2`、四仓 `dev2 → main2` PR | 属于旧接手计划；按 D024 当前流程应读作 `dev → main`。 |
| `control2/STATE.md:101,121,131,138,149,171` | 历史提交、云端 run 与修复记录以 `dev2` 标注当时分支 | 事实性历史记录，没有对应活跃分支配置。 |
| `control2/STATE.md:164` | 历史中继修复记录提到 Onexus `73a0e13` | 旧 SHA 仅作为已发生修复的证据；没有在当前 Oreach pin 或 workflow 中复用。 |
| `control2/STATE.md:183,269` | 历史上 Android/Windows 解码分支基于 `419a941`；`:269` 说明旧分支不能直接 cherry-pick 到当前 `dev` | 旧解码分支的基线 SHA，不是当前分支 pin；该集成警示仍能避免把基于旧基线的提交误当作当前分支提交。 |
| `control2/DECISIONS.md:84` | D021 将当时 Ornova 的依赖提交描述为固定到 `dev2` | SHA `b48125bf…` 是不可变提交且仍作为 Ornova 快照标签 target；分支名是决议形成时的历史称呼。 |

[`control2/DECISIONS.md:110-114`](../../control2/DECISIONS.md) 的 D024 正确记录了 `dev2/main2 → dev/main`、`poor-*` 保留、默认分支及保护规则。D024 中为解释改名而出现的旧名属于正确映射说明，不是残留指令。旧历史文本集中在已标明的历史段落；建议在后续状态文档整理时继续突出其历史属性，不需机械改写提交/run 记录。

## 修复优先级与安全操作顺序

1. **先保护现有本地工作。** 主仓 `dev` 比 GitHub 领先 6 个提交，Oreach `dev` 领先 3 个提交，且主仓工作区已有暂存、未暂存和未跟踪改动。后续任何推送或切换前，先分别审查这 9 个本地领先提交、主仓现存工作区内容与子模块指针；不要把它们视作当前 PR 已包含的内容。Onexus 与 Ornova 当前无需同步分支 refs。
2. **保留已核实的恢复点和对照组。** 四仓三个恢复标签均已在远端且 target 正确；不要重复创建/移动标签或触碰 `poor-*`。如需恢复，按上表 target 使用已有标签。
3. **沿用已验证的发布门禁。** 四个 PR 仍为 draft，远端 head 是表中 SHA；后续先核对对应 head 的 required checks 与审查结果，再按 `dev → main` 流程推进。四仓 `main` 已有 strict `branch-policy`、管理员强制及禁止强推/删除规则。
4. **维护 Oreach 后端 pin 的一致性。** 当前四处 pin 与 Onexus `dev` 完全相同；若 Onexus `dev` 将来前进，再把测试常量、workflow checkout ref 和两个调用参数统一更新为审核后的完整 SHA，并在对应云端流程验证。
5. **低优先级整理历史文案。** 下次更新 `STATE.md` 时，可将第 1、2 项历史段落中的旧分支操作语句标得更醒目；D021 可注明 `dev2` 是当时的分支名。历史提交、SHA 与 run 证据按原样保留。
