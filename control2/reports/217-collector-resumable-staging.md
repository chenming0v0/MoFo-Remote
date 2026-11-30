# task217：根仓 Release collector 事务式 staging 与同路径重试

日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；分支：`dev2`。

## 结论

已修复 task214 发现的重试阻断。每次 collector 调用使用唯一 staging，Release 与 Actions 下载、原始证据和四组件产物都先在其中完成；`verify_delivery` 和 `verify_artifacts` 均通过后，才发布正式目录。网络失败不会留下固定 evidence 目录或未校验的最终产物；同一计划与 run 可在同一输出路径重试。

根外 evidence 在全部组件原子安装后，通过同文件系统目录重命名一次性安装。已有 evidence 仅在与本次完整候选逐目录、逐文件哈希完全相同时接受；异源或部分 evidence 会被拒绝且保持原样。已存在的组件目录只有为空，或逐文件与已验证候选相同，才允许继续安装，因此也支持从组件发布中断处同源恢复。

staging 带有显式 owner、随机 token、计划 SHA、来源 SHA 和 run/attempt marker。正常失败及完成路径只清理由本次函数创建、路径与 marker 全匹配且不含 reparse/special file 的目录。marker 错误的目录会保留。进程被强制终止时，残留的唯一 staging 不会被后续调用复用或阻断；本次测试结束后没有残留 staging。

## 实现与验证

所有合成数据位于系统临时目录，未下载真实 Release、未写入仓库 `artifacts/`。`scripts/test_delivery.py` **77/77 通过**，`scripts/test_verify_artifacts.py` **25/25 通过**。

重点场景结果：

- 在 checksum Release 下载写入部分字节后注入失败；再次在 Actions ZIP 下载阶段注入失败。两次调用均返回失败，正式 artifacts 根与 evidence 都没有生成，临时 staging 依据本次 marker 清理完毕。
- 恢复下载后，以相同计划 SHA、来源和输出根重试成功。外部计划 SHA 的 `verify_delivery.py` 校验通过；独立 `verify_artifacts.py` 校验四个组件全部通过。
- 在第一个组件安装后模拟第二次原子目录安装中断。正式 evidence 未发布；使用同源再次运行后识别已安装组件与候选逐字节相同，成功完成其余发布并通过两个 checker。
- 修改来源 SHA 后重新收集，同版本的已完成 artifacts 被拒绝覆盖，原目录快照不变。单独保留已完成 evidence、再用不同来源收集时，collector 同样拒绝覆盖，原 evidence 快照不变。
- 四个预先创建的空组件目录可被正确填充。marker owner 错误时 staging 保留；marker 与本次身份匹配后才清理。

collector 与测试源码 AST 解析成功，目标 Python 文件和任务/报告为 UTF-8/LF、无 CRLF 或裸 CR；`git diff --check -- scripts/collect_release.py scripts/test_delivery.py` 通过。根仓真实 `artifacts/` 仍为原有四个空组件目录；根 `.local/control2-delivery/` 仍不存在。

## 变更范围与状态

本任务只修改 `scripts/collect_release.py`、`scripts/test_delivery.py`，并新增本 task217 计划与报告。没有改动双 checker、delivery policy、release plan、TODO/STATE、子仓或真实 artifacts。保留开始时已有的未提交改动；未提交、未推送、未触发 workflow，交主代理独立复审后再整合。
