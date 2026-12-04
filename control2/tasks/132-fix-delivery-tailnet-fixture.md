# 任务132：修复 test_delivery.py Tailnet 角色变量覆盖

## 目标与范围

修复根仓 `scripts/test_delivery.py` 的 Tailnet 发布夹具构造错误。review129 记录的 4 个回归用例因 `KeyError: ('Chenova-Oreach-exe', 'transport-tailnet')` 报错。只允许修改本脚本、本任务单与对应执行报告；不得修改其他交付模块、workflow、仓库或 Issue，不提交、不推送、不联系代理。

## 实施方案

1. 保留 `model()` 中外层资产角色变量 `label` 的含义和最终 `entries_by_role[component, label]` 索引。
2. 仅将 `TAILNET_MEDIA.items()` 内层循环的迭代变量改为独立名称，并同步修改该循环内日志文件名的引用；不改任何断言、fixture 内容或验证逻辑。
3. 按要求运行完整纯 Python 回归：`python -B scripts/test_delivery.py --scratch .local/control2-ci/task132`，64 项必须全部通过且无 ERROR。
4. 检查限定文件的 `git diff --check`、UTF-8/LF 和修改差异；报告注明本地回归结果及新 SHA hosted CI 尚待验收。

## 修改前核对

- 外层角色由 `for component, label, asset in assets.values()` 绑定，并在构造完成后用于 `entries_by_role[component, label]`。
- Tailnet 内层遍历原先再次绑定名称 `label`；循环结束后外层角色名被覆盖成 `tailnet_media_transport`，从而导致 `transport-tailnet` 的查找缺失。
- 源脚本与本任务单均为 UTF-8/LF，无 CRLF 混用。源脚本已有其他未提交改动，本任务仅在上述内层迭代处叠加最小变量名修复并保留其他内容。

## 状态

已完成。`python -B scripts/test_delivery.py --scratch .local/control2-ci/task132` 运行 64 项全部通过，无失败、错误或忽略项。限定路径 `git diff --check` 与 UTF-8/LF 检查通过。脚本修复尚无新 SHA 的 GitHub-hosted 验收结果。
