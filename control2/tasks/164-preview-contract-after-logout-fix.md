# 任务164：logout清理修复后的预览共源合同最终同步

## 背景

任务153已将根仓 `design-preview/shared-ui-contract.json` 的45份 Oreach commonMain SHA与聚合摘要同步，并修复路径排序在Windows/hosted差异；任务161随后只改 `AccountStore.kt`，增加logout SecretStore单键失败时继续清理/撤销诊断/身份失效行为，因此 Oreach commonMain 聚合摘要再次变化。预览preflight要求精确hash，必须在所有commonMain实现修复结束后以最终字节同步。

## 工作根与独占范围

仅根仓 `C:/Users/HEI/Desktop/MoFo-Remote(2)` `dev2`。读取tasks/reports 153/161、preview `shared-ui-contract.json`、`preflight.py`、`verify_contract.py`、当前45份Oreach commonMain字节与SHA。只可修改根 `design-preview/shared-ui-contract.json`（必要时README中的聚合SHA说明）、本任务与 `control2/reports/164-preview-contract-after-logout-fix.md`。不得修改 Oreach 源码、官方线路QA、预览Workflow、其他仓或代理范围；不提交/推送、不派生/联系代理。

## 实施方案

1. 先核对Oreach commonMain是否还被其他任务写入；任务162范围不含commonMain，任务160/163仅tests，预期只有任务161这1份文件变化。重算45文件集合、逐文件 SHA 和聚合 SHA，确认除 `domain/AccountStore.kt` 外其余44项与任务153合同完全一致；若其他文件也变化，先精确列出来源，不做blind contract refresh。
2. 只更新已审核的变更条目及source aggregate SHA；保持45文件全覆盖、排序规则、Tailnet/password/media合同和官方线路QA/58截图等基线不变。
3. 在 `design-preview` 运行只读 `python -B scripts/preflight.py`、`python -B scripts/verify_contract.py`、`python -B scripts/test_verify_qa.py`；通过后用 `preflight.py --require-clean-source` 检查严格集成边界。因Oreach/root当前未提交、gitlink仍可能不同，该命令退出1时需准确记录停在gitlink/cleanliness哪一步，不能因此伪改/提交gitlink。
4. `git diff --check` 限定根preview合同/README与任务报告；Python/JSON/UTF-8/LF/末尾换行检查。不得运行Node/Playwright/Wasm/Gradle/浏览器/应用/媒体。

## 务实原则

只同步最终可解释的共源文件改动，不触碰产品源或扩大QA；不要使用blanket accept、忽略hash或覆盖任务153的官方线路合同。

## 交付

写报告列完整45项一致性、旧/新AccountStore摘要、聚合SHA、真实命令输出、`clean-source`是否被gitlink/dirty state阻断以及hosted仍待新SHA。未提交推送。

## 执行前核对与方案（2026-11-30）

- 根仓分支为 `dev2`。task153 合同与当前 Oreach commonMain 路径集合均为45项，无缺失、无新增；44项SHA一致，唯一差异为 `domain/AccountStore.kt`，当前SHA `ff342bd4704cdde2956eb570a999eeb477be23fc220e903859e0991483aaeb50` 与task161报告一致。旧/新聚合SHA分别为 `cb48ba05bc5f052bd692097b46486417701d978f861bd2391c6755bec95914f8`、`1bf791b4de873a2ca276e765ce127888b0a026a18b3dfdbd1fefe26496fcf980`。
- task162范围不含commonMain；task160/163范围是媒体许可测试及审查。当前45项源码字节的合同差异仅有task161的AccountStore.kt。
- 合同与任务文件在编辑前均为UTF-8、LF、无BOM/CR、末尾换行完整；合同既有差异已查看。实施只替换合同中的AccountStore逐文件SHA与聚合SHA，然后运行指定Python检查、`--require-clean-source`及行尾/diff检查。

## 执行结果（2026-11-30）

- 仅将根 `design-preview/shared-ui-contract.json` 的AccountStore SHA更新为 `ff342bd4704cdde2956eb570a999eeb477be23fc220e903859e0991483aaeb50`，聚合SHA更新为 `1bf791b4de873a2ca276e765ce127888b0a026a18b3dfdbd1fefe26496fcf980`；完整45项清单、方法和其他合同保持一致。完整SHA表及命令结果见 `control2/reports/164-preview-contract-after-logout-fix.md`。
- `preflight.py`、`verify_contract.py` 与 `test_verify_qa.py` 均退出0；QA fixture 7/7通过。`preflight.py --require-clean-source` 在 gitlink 检查处退出1：根仓 gitlink `ac7ff0088572f54b6c7a04ffa74317a8f1e9a164` 与 Oreach HEAD `7e098535ca24a7b35610494f42b936c0c611a193` 不同；当前 Oreach 工作树另有97条dirty状态，严格检查未执行到cleanliness断言。
- 限定 `git diff --check` 退出0；合同、任务与报告均为UTF-8/LF、无BOM/CR和尾随空白、末尾换行完整。未修改Oreach、QA、Workflow或README；未运行Node、Playwright、Wasm、Gradle、浏览器或应用，未提交或推送。Hosted验收仍待包含task161源码的新SHA。
