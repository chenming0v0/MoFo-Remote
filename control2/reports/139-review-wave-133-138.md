# 任务139：133–138交付、许可、凭据与账号清理独立复审

复审日期：2026-11-29。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。根仓及 Oreach、Onexus、Ornova 当前均在 `dev2`。

## 结论

三类 Python 回归及 GPL 来源集成回归通过：`test_delivery.py` 70/70、`test_verify_artifacts.py` 25/25、SPDX fixture 10/10、媒体集成 fixture 10/10。collector 的临时完整输出依次通过 `verify_delivery.py` 与 `verify_artifacts.py`；计划外 Release asset、云端 checksum 多项、额外嵌套文件/目录与链接逃逸的负例均被拒绝。

复审发现两项 P2：SPDX scanner 将源码归档实际复制的 `tests/media/build/` 整个漏扫；账号移除时远端撤销和本地 SecretStore 清理同时失败，会遮住本地清理错误码。另有一项 P3：预览失败诊断会上传未经过脱敏器的 Playwright trace，Auth Key 场景的通用 trace 输入字段可被当前检查器接受。Auth Key 值是无效域演示 mock，不是真实 Tailscale 凭据；本地没有真实 trace artifact，故此项报告为门禁缺口，不声称发生过实际泄漏。

四仓当前远端 `dev2` SHA 分别为根仓 `533298ced50a94267721b7778c356dddde1c0189`、Oreach `7e098535ca24a7b35610494f42b936c0c611a193`、Onexus `97058ed969eab0efbcc10774d03eb8497d57fac6`、Ornova `959f725ab9547e41a704ad4ebacf94ab6ae60847`，均与各自本地 HEAD 相同。任务133–138的目标改动仍在未提交工作树，所以这些 SHA 上的既有 Actions run 不包含本轮改动，不能作为本轮 Hosted 验收。`v0.1.0-control2.1` 在四仓 Release API 查询均返回 404；本地四个 artifacts 组件目录为空，实际产物无从下载验 hash。

## 发现

### P2：SPDX scanner 跳过了源码归档包含的整个 `tests/media/build/`

位置：

- `Chenova-Oreach/tests/media/build/check_spdx_coverage.py:36` 将任意路径组成部分 `build` 放入 `SKIP_PARTS`。
- 同文件 `:284-303` 对相对路径应用该集合，随后才检查 SPDX。
- `Chenova-Oreach/scripts/media/package_sources.py:77-84` 将整个 `tests/media/build` 目录复制进媒体源码归档。

因此源码根本身名为 `tests/media/build`，其全部 `.py`、Rust 或其他受支持扩展名都带有被忽略的 `build` 路径部分。当前该目录内枚举到的 9 个代码文件均有 AGPL SPDX 标记，未发现现存错误标记；但 CI 对这个被归档的代码目录不执行检查。复现证据 `spdx-build-dir-gap.log` 在临时 scanner fixture 的 `tests/media/build/unlicensed_added.py` 写入错误的 `GPL-3.0-only` 后，`scan_repository()` 仍返回成功。现有 10 项 fixture 没有在这个确切目录下构造错误标记负例。

影响是未来在该目录加入未标记或错误许可的代码，会随源码包分发且通过 SPDX 门禁。最小修复是改为按各扫描根目录解析生成物排除规则，不把作为有效源码根的 `tests/media/build` 整体排除，并加入该路径内的错误 SPDX 回归。

证据：`.local/control2-ci/review139/spdx-build-dir-gap.log`、`spdx-build-dir-current.json`、`final-static-audit.json`。当前扫描器报告的 488 个文件不包含这 9 个文件；不能把 488 描述为覆盖了全部被归档代码。

### P2：本地密钥清理失败会被远端撤销错误码遮住

位置：`Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt:123-128,147-169`，尤其是 `:168` 的 `notice = remoteFailure ?: cleanupFailure`。

现实触发条件是 `retire(profile)` 返回例如 `timeout`，随后一个或多个 `SecretStore.delete`、profile 保存或选择项保存也抛出存储错误。清理逻辑会继续尝试其余本地操作，界面消息会显示“本地清理未完整完成；远端撤销未确认”，但 notice 只暴露 `remoteFailure`，本地存储错误码丢失。若实际失败的是密码或令牌删除，残留数据的排障线索因此被隐藏。现有失败回归 `AccountPasswordTest.kt:178-231` 只注入远端 `timeout`，没有注入本地删除失败，不能覆盖两个故障同时发生的路径。

| 路径 | 当前行为 | 复核结论 |
|---|---|---|
| `retire` 成功、返回非 pending | 在 `NonCancellable` 区域逐项清理，更新 state 后显示已移除 | 与清理结果一致。 |
| `retire` 成功、返回 pending | 执行同样的本地清理，消息说明远端撤销处理中 | 与 pending 状态一致。 |
| `retire` 抛普通异常 | 保存远端 `Notice`，仍继续本地密钥、置顶与配置清理 | 消息明确远端撤销未确认。 |
| `retire` 抛取消 | 暂存取消，完成本地清理与 state 更新，再重新抛出取消 | 符合本地安全清理顺序。 |
| 单个 SecretStore 操作失败 | 记录首个本地清理错误，继续尝试剩余操作；消息说明部分清理失败 | 不误报完整成功；没有专用 commonTest 覆盖。 |
| 远端撤销和本地清理同时失败 | 消息说明两者未完成，但 `notice` 只保留远端错误 | 本报告的 P2。 |

最小修复是让状态同时保留两个故障诊断，或确保本地 SecretStore 错误码不会被远端撤销码遮蔽，并增加“timeout + 指定密钥删除失败”的用例，断言消息及两个诊断都准确。现有 `AccountPasswordTest` 仅注入远端 timeout；pending、移除期间取消与每密钥存储失败仍未由专用用例覆盖。静态状态复核记录在 `.local/control2-ci/review139/account-cleanup-dual-failure.json`；没有运行 Kotlin 或 SecretStore 加解密。

### P3：预览失败 artifact 的 Auth Key trace 不经过脱敏门禁

位置：

- `design-preview/qa/playwright.config.mjs:10` 全局设置 `trace: 'retain-on-failure'`、`screenshot: 'only-on-failure'`。
- `design-preview/qa/tailscale.spec.mjs:17` 与 `design-preview/qa/tailnet-media.spec.mjs:18` 向一次性 Auth Key 输入框写入 `demo-only-auth-key`；输入发生在 `qa/interactions.mjs:155`。
- `.github/workflows/prototype-control2.yml:94-105` 在失败时上传 `qa/test-results/` 与 `qa/playwright-report/`。失败会跳过正常的 `package_preview.py finish` 脱敏入口。
- `design-preview/scripts/verify_qa.py:10-14,27-49,54-63` 只查三种固定合成密码和旧密码标记；trace JSON 递归只对凭据字段名检查值，不检查通用 `input` 字段中的 Auth Key。

临时 fixture 将普通 trace 记录 `{"type":"before","input":"demo-only-auth-key"}` 放入 `verify_password_redaction()` 输入，检查器接受该记录。这证明失败 artifact 路径没有对该 mock 值 fail closed。该值是演示字符串，不具备真实 Tailscale 登录能力；本次没有包含这些改动的新 hosted trace，因此不能断言 Playwright 实际 trace 已写入输入值。

最小修复是对提交 Auth Key 的测试关闭 trace 与自动截图（与密码显隐测试采用同一策略），或在失败诊断上传之前对 trace 的敏感输入字段做严格检查。补丁前应在 hosted 结果中确认 trace 行为及 gate 结果。

证据：`.local/control2-ci/review139/test-preview-trace.log`。这项发现只针对演示凭据 artifact 约束，不代表线上账号或真实 Tailscale 凭据泄漏。

## 已核验的通过项

- **交付链：** `python -B scripts/test_delivery.py --scratch .local/control2-ci/review139/test-delivery` 为 70/70；`python -B scripts/test_verify_artifacts.py` 为 25/25。成功夹具验证 collector 输出根只有四个固定组件目录、原始 `_delivery` 证据位于根外、构建记录副本与原件逐字节一致，并连续通过两个 checker。计划外 Release asset、云端 checksum 额外成员、未列嵌套内容及符号链接/junction 逃逸负例均 fail closed。`verify_artifacts.py` 只证明本地结构和清单自洽，不替代 `verify_delivery.py` 对外部审核计划的校验。
- **实际产物：** 私人 `artifacts/` 的四个组件文件夹目前均为空；无参数 checker 返回 1，报告四仓都没有版本目录。四仓候选 Release 查询为 HTTP 404，因此没有真实 Release 资产或实际 hash 可供验收。
- **GPL patch 和来源锁：** `GITHUB_ACTIONS=true python -B tests/media/build/test_integration.py` 为 10/10。独立 SHA 核对显示 4 个集成补丁及 3 个来源包补丁均与锁定摘要匹配；四份 GPL patch 的文件 SPDX、目标树、组件、source revision、patch license 和上游 source license 有锁定关系。归档 fixture 检查 lock、patch 与 GPLv3 正文，两个 Python patch preparer 均覆盖 SPDX 前置行跳过，应用输出保持预期。
- **Coturn 日志脱敏：** Python AST 通过；从实际 workflow 提取的最终日志 gate 在 18 份安全日志 fixture 上通过，并拒绝嵌套 artifact 中注入的随机密码字节串。runner mock 验证重复凭据替换以及原子替换失败时保留占位日志、清除 staging 文件。原始 Coturn 与 cargo 测试日志只在场景临时目录的实现路径已经核对；真实 Coturn 日志和 hosted artifact 仍未产生。
- **账号移除常规路径：** `removeSelected()` 对目标 profile 的 token、password、expiry、login-time、registration-paused、置顶和配置逐项尝试清理；更新 UI 状态后才传播取消。新增 commonTest 的 fake 确实令 `retire` 抛出 `InputFailure("timeout")`，并检查其他 profile 凭据、配置和身份保持。测试没有运行；其中 `controls`/`servers` 删除断言未用非空前态作保护，属于测试强度不足，不作为新增产品缺陷。
- **预览正常密码路径：** 合成官方/自建登录密码只在预览内存 SecretStore 场景生成，显示密码与输入登录密码的测试关闭 trace 和自动截图；截图 helper 在保存前检查应用 ARIA 文本。DTO 和交互记录只保留脱敏字段或输入长度。发现的 trace 缺口限于 Tailnet Auth Key 失败诊断路径。

## Hosted 与真实发布状态

当前远端 `dev2` branch SHA 和本地各仓 HEAD 相同，但此次代码均处于未提交工作树。GitHub 在这些旧 HEAD 上的 runs 不能覆盖相应 dirty diff。查询到的近期状态包括：

| 仓库 | 当前远端 `dev2` SHA | 同 SHA 的近期相关 run |
|---|---|---|
| `MoFo-Remote` | `533298ced50a94267721b7778c356dddde1c0189` | Control2 workspace `46287043566` 成功；共享 UI prototype `46287043533` 失败，均不含本地 dirty diff。 |
| `Chenova-Oreach` | `7e098535ca24a7b35610494f42b936c0c611a193` | Shared UI `46294309334` 成功；Engine `46294309310`、Media Source `46294309333` 失败，均不含 task134/135/136 的工作树改动。 |
| `Chenova-Onexus` | `97058ed969eab0efbcc10774d03eb8497d57fac6` | CF `46294198719` 成功、Rust `46294198647` 失败；与本轮交付脚本改动无关。 |
| `Chenova-Ornova` | `959f725ab9547e41a704ad4ebacf94ab6ae60847` | Ornova `46293409218`、`46293404235` 失败；绑定旧 SHA，不含 task137 的工作树改动。 |

没有新 SHA 的 Hosted 验收，不能将这些历史结果或本地 Python fixture 写成 hosted 通过。Release `v0.1.0-control2.1` 四仓查询均为 404，`artifacts/` 只有四个空组件目录；尚未发布或下载真实资产。

## 验证与证据

本机仅执行 Python 标准库测试、Python AST、YAML/JSON 解析、SHA-256 与临时 fixture；未运行 Cargo、Rustfmt、Gradle/Kotlin、Node、Playwright、CMake/MSYS、应用、Android、媒体、Coturn、TURN、Sunshine、Moonlight、driver、emulator 或平台构建。未修改实现、workflow、测试、Issue、D019 或其他任务文件；未提交、推送或联系/派生代理。Oreach 暂存区仍只有 task136 原有的两个 SPDX 脚本。

可复核的主要证据均在 `.local/control2-ci/review139/`：

- `test-delivery.log`、`test-verify-artifacts.log`、`test-spdx-coverage.log`、`test-media-integration.log`
- `audit-redaction-gate.log`、`test-preview-trace.log`
- `spdx-build-dir-gap.log`、`spdx-build-dir-current.json`、`source-lock-patches.json`
- `account-cleanup-dual-failure.json`、`real-artifacts.log`
- `github/remote-status.json`、`github/oreach-retry.json`、`final-static-audit.json`
