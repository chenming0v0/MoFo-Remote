# task217：根仓 Release collector 事务式 staging 与同路径重试

## 背景与复现基线

- 根仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标分支：`dev2`。
- task214 的复现确认，旧 collector 在固定 `.local/control2-delivery/<版本>` 直接写 API/日志/Actions ZIP，并直接向输出根写资产。首次下载抛错后，最终证据目录残留；同一计划、同一输出根再次运行会因 `mkdir()` 的目录已存在而失败。
- 开始时 `scripts/collect_release.py`、`scripts/test_delivery.py`、`scripts/delivery_policy.py` 等已有并行未提交改动。该任务只在允许路径上增量修改，不改双 checker、policy、release plan、artifacts 内容、状态清单或子仓。
- 允许路径：`scripts/collect_release.py`、`scripts/test_delivery.py`、本任务计划及报告。

## 实施方案

1. 每次调用在输出根的同一文件系统父目录下创建独立、随机命名的 staging 容器。容器以明确的 collector 所有权 marker 绑定随机 token、计划 SHA、版本及 run/attempt 身份；不同调用不复用任何中间目录。
2. 将候选 `artifacts` 根和由 `evidence_root()` 推导出的根外证据目录都放进本次 staging。完整收集 run JSON/日志、Release/tag/checksum API、Release assets 和 Actions ZIP；随后先后运行 `verify_delivery` 与 `verify_artifacts`。任何下载、身份、哈希、归档、角色或 checker 失败均不发布最终证据/产物。
3. 两级 checker 通过后，先检查最终目标是否可安全完成：输出根仅可不存在、为空、包含初始化时的四个空组件目录，或包含与候选同名且逐文件完全相同的已安装组件；未知项、链接/特殊文件和不同内容一律拒绝。这样可从已验证组件发布中断处按同一来源恢复，也兼容仓库现有的四个空组件目录，不改动仓库真实 `artifacts/`。
4. 根外最终 evidence 只能不存在或与本次完整候选逐文件相同；不同来源或部分/额外内容不覆盖。所有候选已完整验证后，逐个原子安装组件目录，最后以同文件系统目录重命名原子安装完整 evidence。已存在且相同的完成项跳过，不替换。
5. `finally` 仅清理本次函数持有的 staging：确认目录是输出根父目录的直接子项、名称含本次随机 token、marker 的 owner/token/计划/run 身份精确匹配，并拒绝 reparse point / 特殊文件后才清理。下载异常时保留清晰错误输出；强制终止留下的唯一 staging 不会被其他调用复用或阻断同路径重试。

## 验收

- 在 `tempfile` 系统临时目录中使用 FakeGitHub，注入下载中断，确认正式 artifacts/evidence 没有被当成成功产物发布且本次 staging 经 marker 校验清理。
- 恢复下载后，以同一 run/source、同一计划 SHA 和同一输出根重试，collector 成功；外部计划 SHA checker 与独立 artifacts checker 均通过。
- 对完成目录使用另一个计划 SHA/source 再收集，必须隔离并拒绝覆盖；原完成树逐字节保持不变。
- 验证 marker 缺失、token/owner 不符的目录不会被清理；只验证本次任务的受影响脚本/测试、相关 Python suites、LF/CRLF、`git diff --check` 和精确文件路径。
- 不下载/创建真实 GitHub Release，不写真实 `artifacts/`，不运行应用、Cargo、Gradle 或 Node。

## 交付状态

实现与 fixture 验收完成后更新 `control2/reports/217-collector-resumable-staging.md`，列出实际重试行为、双 checker 结果、清理后的残留情况及允许路径 diff。保留所有既有 staged/unstaged 状态；不提交、不推送、不 dispatch，交主代理独立复审。
