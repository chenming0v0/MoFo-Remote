# 任务 129：四仓产物二次校验器独立复审

## 结论

117/124 的 21 项 `verify_artifacts` 标准库回归全部通过；默认无参数路径确实指向根仓 `artifacts/`，当前空归档按预期以退出码 1 失败。独立复核仍发现实际会影响交付判定的缺口：这个 checker 不验证冻结计划中的 20 个固定资产角色，两个最终校验器都忽略版本目录里的未列嵌套目录，目录 junction 可把版本目录指到归档根外；此外 collector 的输出根含有 checker 明确拒绝的 `_delivery/`。

没有真实 Release 产物可验收。当前四仓 `v0.1.0-control2.1` Release 查询均返回 `release not found`，根 `artifacts/` 与 `.local/artifacts/` 的四个归档目录均为空。因而本报告确认的是校验器/收集器的行为与缺口，不是某次真实发布已通过或失败。

## 发现

### P1：本地 checker 可把缺少 16 个固定资产角色的目录报为通过

[verify_artifacts.py](../../scripts/verify_artifacts.py#L151) 只要求清单中存在至少一个 `杂项` 以外的资产，然后逐项核对清单自带的 SHA256；它不对照冻结发布计划或固定角色名。相应成功 fixture 在 [test_verify_artifacts.py](../../scripts/test_verify_artifacts.py#L23) 每仓只造一个任意命名的 ZIP，并在 [test_verify_artifacts.py](../../scripts/test_verify_artifacts.py#L88) 把它定义为四仓完整成功样例。

独立临时复现构造了四个仓库、每仓一个有效 ZIP 和自洽 `SHA256SUMS`，checker 返回 0，报告四个版本全通过；而当前发布策略在 [delivery_policy.py](../../scripts/delivery_policy.py#L29) 固定了 20 个资产角色。该检查器若被当成发布后的唯一二次完整性验收，会对缺失 APK/EXE/portable、服务与协议平台包、OpenAPI、源码及传输证据的目录误报通过。严格的 [verify_delivery.py](../../scripts/verify_delivery.py#L38) 会按冻结计划检查每个组件的精确文件集合与 SHA，因此完整发布路径若确实运行 `collect_release.py`/`verify_delivery.py`，这个特定缺项会被拦截；问题在于 `verify_artifacts.py` 自身并不能承担任务名称和用户要求赋予它的完整资产验收职责。根工作流目前只运行模拟 `test_delivery.py` 和 checker 回归，不下载或验证真实 Release。

最小修正方向：最终验收必须以带外部计划 SHA 的 `verify_delivery.py` 为权威门禁；或为本地 checker 增加受审核计划参数并校验精确角色集合。若它只作为自带清单的结构/hash 检查器，应在输出中明确其范围，避免“所有版本全部通过”被理解为完整发布资产通过。

### P1：collector 输出不能直接通过默认本地 checker，且构建证据布局与清单不一致

[collect_release.py](../../scripts/collect_release.py#L44) 把调用方输出根同时用作四个组件目录和 `_delivery/<版本>/...` 原始证据目录；其校验成功后在 [collect_release.py](../../scripts/collect_release.py#L95) 返回 0。[verify_artifacts.py](../../scripts/verify_artifacts.py#L194) 只允许四个固定根目录，遇到 `_delivery` 就失败。独立 fixture 中，collector 成功验收 20 个资产，随后对完全相同的输出根运行本地 checker，结果为“未知仓库或根目录文件：_delivery”。因此如果 collector 的输出根就是计划指定的 `artifacts/`，发布收集器成功与 README 式本地二次校验无法连续通过。

[RELEASE-CHECKLIST.md](../RELEASE-CHECKLIST.md#L22) 还要求每个版本的 `杂项/<本次构建记录目录>/` 保存 run URL、run API JSON、完整日志、Release asset JSON 和源提交。collector 实际只在该位置写入 `provenance.json`（见 [collect_release.py](../../scripts/collect_release.py#L89)）；其余 API、run、日志及 Actions ZIP 放在版本目录之外的 `_delivery/`。checker 在 [verify_artifacts.py](../../scripts/verify_artifacts.py#L115) 仅检查构建记录目录内是否有任一非空文件，所以 `provenance.json` 足以通过它，却不满足清单规定的就地记录结构。

最小修正方向：冻结一种唯一的最终归档布局，让 collector 输出的四仓目录、原始 `_delivery` 证据和每版本 `杂项/构建记录` 的关系一致；之后让两个 checker 对该布局执行同一套精确结构断言。当前不要把 collector 单独返回 0 当成本地 `artifacts/` 二次验收通过。

### P2：两个 checker 都忽略版本目录里的额外嵌套内容

[verify_artifacts.py](../../scripts/verify_artifacts.py#L167) 只检查版本目录第一层的未列文件；第一层目录及其子文件不会被枚举为错误。[verify_delivery.py](../../scripts/verify_delivery.py#L42) 也只收集组件目录第一层的文件名，目录项不进入精确资产集合。

在临时版本目录加入 `unlisted-dir/nested/extra.bin` 后，`verify_artifacts` 仍返回通过；在 collector 生成的有效组件版本目录加入相同结构后，`verify_delivery` 再次返回 0。该漏验会允许 SHA 清单未覆盖、发布计划未列出的内容混入用户归档，属于真实的目录完整性误绿，不只是报告格式问题。

最小修正方向：对组件版本目录递归枚举并拒绝所有未允许路径；明确只允许固定资产文件、`SHA256SUMS` 和规范的 `杂项/` 子树。构建记录子树可以单独按证据合同核验。

### P2：版本目录 junction 可绕过归档根路径边界

[verify_artifacts.py](../../scripts/verify_artifacts.py#L195) 用 `item.is_dir()` 收集版本目录，会跟随 Windows junction；[verify_artifacts.py](../../scripts/verify_artifacts.py#L91) 只把资产约束在已经解析后的 `version_dir` 内，没有再确认解析后的版本目录仍位于 `artifacts_root` 下。

独立复现把某仓缺失的版本路径创建为指向 `artifacts/` 外部完整样例版本的 Windows junction。checker 将外部目标计为该仓版本，四个仓共四个版本且零问题通过。这个行为不证明任何真实 Release 字节错误，但会让根目录存在性检查接受归档树之外的目录；在路径误配或人工复用旧归档时，会以外部内容满足根目录验收。

最小修正方向：解析并验证仓库、版本目录均位于解析后的归档根之下；对仓库/版本路径中的 reparse point/junction fail closed。已列表文件的越界检查保留。

### P2：Release API 上未列入计划的额外资产不会阻断收集成功

[delivery_policy.py](../../scripts/delivery_policy.py#L436) 校验 Release 标签、状态与 URL 后，只把 API assets 转成名称映射；[collect_release.py](../../scripts/collect_release.py#L71) 后续只下载和校验计划挑选的角色文件与云端 checksum，没有比较 Release API 的完整资产名集合与计划允许集合。

在临时 GitHub fixture 的 Release API 中附加一个带有效大小和 digest、但不在冻结计划中的 `unplanned-release-asset.bin` 后，collector 仍返回 0，显示 20 项产物全部验证成功。该文件会留在 GitHub Release 页面上，却不进入本地四仓归档或计划/报告。若 Release 应精确代表审核计划，这会造成线上多出未审查资产而发布仍显示验收通过。

最小修正方向：按各仓冻结角色和 `release-SHA256SUMS` 构造允许名称集合，并与 Release API assets 精确比对；如需附加材料，应在计划中显式列出白名单角色。

### P1：现有交付回归有四个夹具错误，会阻断根工作流

我运行了 `.github/workflows/control2.yml` 调用的命令 `python -B scripts/test_delivery.py --scratch <review129临时目录>`：64 项中 60 项通过、4 项 ERROR。四个失败分别发生于 `test_transport_fin_failure_rejected`、`test_transport_tailnet_media_peer_removal_case_is_required`、`test_transport_tailnet_media_attempt_must_match_reviewed_run`、`test_transport_tailnet_media_inner_checksum_is_required`，错误都是 `KeyError: ('Chenova-Oreach-exe', 'transport-tailnet')`。

原因可由夹具本身复核：[test_delivery.py](../../scripts/test_delivery.py#L204) 在构造 Tailnet 证据时重用了外层角色变量 `label`，循环结束后值变成 `tailnet_media_transport`；随后 [test_delivery.py](../../scripts/test_delivery.py#L238) 用这个被覆盖的值作为 `entries_by_role` 键，导致预期的 `transport-tailnet` 条目不存在。根工作流在 [control2.yml](../../.github/workflows/control2.yml#L40) 必跑该回归，因此当前工作树对应的根 CI 会失败，无法得到通过状态。该发现不涉及 checker 误绿，但会真实阻断 Release CI；我没有修改脚本或测试。

最小修正方向：内层媒体证据循环使用独立变量名，保留外层资产角色名；重跑四个失败场景和完整根 Python 回归。

## 通过项与证据

- `python -B scripts/test_verify_artifacts.py`：21/21 通过，日志见 [.local/control2-ci/review129/test-verify-artifacts.log](../../.local/control2-ci/review129/test-verify-artifacts.log)。覆盖的重复路径（含大小写折叠碰撞）、哈希格式、路径穿越、缺文件、哈希篡改、四仓缺失和杂项缺失行为符合预期。
- `verify_artifacts.py` 默认根是由脚本路径解析出的仓库根 `artifacts/`；从临时 cwd 的无参数 CLI 回归通过。真实当前无参数运行返回 1，并列出四个仓库没有版本目录。
- Issue #2 最新评论仍写明真实 Release 资产尚未下载；Issue 状态为 OPEN。只读副本见 [.local/control2-ci/review129/issue-2-readback.json](../../.local/control2-ci/review129/issue-2-readback.json)。没有修改 Issue。
- 临时负例复现与 collector 输出比较见 [.local/control2-ci/review129/sample-repros.log](../../.local/control2-ci/review129/sample-repros.log) 和 [repro.py](../../.local/control2-ci/review129/repro.py)。
- `python -B scripts/test_delivery.py --scratch <review129临时目录>` 结果见 [.local/control2-ci/review129/test-delivery.log](../../.local/control2-ci/review129/test-delivery.log)。
- 四个真实候选 Release 查询均返回 not found；逐仓输出保存在 `release-*.err`。根与 `.local` artifacts 目录树检查结果记录在本次审查工作记录中，均仅含四个空仓目录。
- 符号链接资产越界测试未执行成功，因为当前 Windows 账户没有创建文件符号链接所需权限；目录 junction 测试已成功并复现版本根逃逸。审查没有运行 app/media/browser/Rust/Kotlin/Gradle 或平台构建。

## 审查范围与变更

独立检查了 117/124 的任务与报告、`verify_artifacts.py`、全部 21 个回归、`RELEASE-CHECKLIST.md`、`delivery_policy.py`、`verify_delivery.py`、`collect_release.py`、`test_delivery.py`、root `control2.yml`、`.gitignore`、Issue #2 与真实本地目录树。只修改了任务 129 和本报告；临时样例、输出日志及 Issue 只读快照位于 `.local/control2-ci/review129/`。没有改脚本、测试、workflow、Issue 或 artifacts，没有提交或推送。
