# 任务 129：四仓产物二次校验器独立复审

## 目标

独立复审任务117/124的 `verify_artifacts.py`、21项回归和根目录 `artifacts/` 路径，确保错误checksum、路径穿越、遗漏仓库/版本、extra assets、空目录和哈希错误不能误绿；默认路径稳定定位真实的仓库根 `artifacts/`，显式参数覆盖正常；杂项记录与云端checksum职责符合RELEASE-CHECKLIST。

## 必读与工作根

`C:/Users/HEI/Desktop/MoFo-Remote(2)` 根仓 `dev2`。先读任务/报告117、124、`scripts/verify_artifacts.py`、`scripts/test_verify_artifacts.py`、`scripts/verify_delivery.py`、`scripts/collect_release.py`、`control2/RELEASE-CHECKLIST.md`、D001/Issue #2、`.gitignore` 和实际根/`.local` artifact树。

## 独占写入范围

只写本任务、`control2/reports/129-review-artifact-verifier-root.md` 与 `.local/control2-ci/review129/`。不修改脚本、测试、workflow、Issue、任务117/124或产物；不提交/推送，不联系或派生代理。

## 审查方法

- 独立读检查器，不以已有21项测试代替审查；检查每个目录层级的未列文件/目录、duplicate/case collision checksum路径、Symlink逃逸、没有完整四角色文件集但SHA有效、`杂项`是否允许不计入Release SHA，以及从任意cwd运行默认路径。
- 对照更严格的 `verify_delivery.py`，确认用户最终二次hash要求实际由哪个工具覆盖，避免只校验hash却遗漏Release tag/build SHA/API artifact ZIP对应关系时，声称全交付正确。
- 可运行纯Python标准库测试与独立临时样例；测试只能在临时目录，不读写/删除 `artifacts/` 真实产物。检查 Issue #2 只有路径和状态，没有错误声称。
- 报告只列现实会造成错报、漏验或交付失败的问题，提供文件/行号、可复核负例、最小修复建议；明确当前根artifacts只有空目录，无真实release资产，不可判发布通过。
- 不运行应用、媒体、浏览器、Rust、Kotlin、Gradle或平台构建。

## 独立复审结果（129）

- [x] 21 项 `verify_artifacts` 回归通过；默认根目录和真实空产物失败状态符合预期。
- [x] 独立复核 `RELEASE-CHECKLIST`、`verify_delivery`、collector 与 Issue #2。
- [x] 临时反例复现：仅四个通用资产可替代计划内20角色并误报通过；两个 checker 都漏掉嵌套未列目录；Windows junction 可让缺失版本从归档根外通过；collector 成功输出被默认本地产物 checker 因 `_delivery/` 拒绝；计划外 Release API 资产不阻断 collector。
- [x] `test_delivery.py`：64 项中 60 项通过，4 项因 `transport-tailnet` 夹具键被覆盖而 ERROR；根 workflow 必跑此测试，当前相关工作树将被阻断。
- [x] 已确认四仓 `v0.1.0-control2.1` Release 查询均 not found；根与 `.local` artifacts 仅有空目录，没有真实 Release 产物可验收。
- [x] 完整独立审查报告：[129-review-artifact-verifier-root.md](../reports/129-review-artifact-verifier-root.md)。临时复现、日志、Issue 只读快照均在 `.local/control2-ci/review129/`。

本任务按“只读审查”完成；发现项需后续实现任务处理。本轮未改任何脚本、测试、workflow、Issue 或 artifacts，未提交/推送。
