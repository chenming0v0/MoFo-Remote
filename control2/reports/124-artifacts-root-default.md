# 任务 124：将本地产物校验默认根目录对齐到 artifacts/

## 完成内容

`verify_artifacts.py` 的无参数默认目录改为由 `Path(__file__).resolve()` 推导的仓库根 `artifacts/`，运行时不再依赖调用者的当前工作目录。显式提供的目录参数仍覆盖默认值。四个固定仓库目录名和校验结构保持不变。

回归新增两项：确认默认绝对路径及固定四仓集合；从临时工作目录运行无参数 CLI，并核对输出使用脚本所在仓库的默认路径。现有 19 项回归和 `control2.yml` 中的 workflow 接线均保留。

根 `artifacts/` 目前包含 `Chenova-Oreach-app`、`Chenova-Oreach-exe`、`Chenova-Onexus`、`Chenova-Ornova` 四个空归档目录。`.local/artifacts/` 未修改。无参数执行时校验器因四类仓库都没有版本目录而返回 1；当前没有真实 Release 下载资产可供验收。

## 验证结果

- `python -B scripts/test_verify_artifacts.py`：21 项通过，包含原有 19 项以及两项默认路径回归。
- `python -B scripts/verify_artifacts.py`：从仓库根无参数运行，退出码 1；输出绝对默认目录、四条“没有任何版本目录”问题及“没有任何版本通过校验”。
- 跨工作目录无参数 CLI 回归通过；既有显式路径成功/失败 CLI 回归通过。
- 根 `artifacts/` 的顶层集合与四个固定仓库名一致，四个目录均为空。
- 后续静态核验确认目标文件为 UTF-8/LF，`git diff --check` 和 `control2.yml` 既有回归步骤检查通过。

## 尚待验收

本任务未提交或推送，也没有触发新的 hosted workflow。真实 Release 资产尚未下载；本报告只确认默认路径修正和空归档结构，不能作为真实发布资产或哈希验收结论。
