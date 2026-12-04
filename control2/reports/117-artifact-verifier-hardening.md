# 任务 117：发布产物二次校验器加固

## 完成内容

`verify_artifacts.py` 现在只接受固定四类仓库目录：`Chenova-Oreach-app`、`Chenova-Oreach-exe`、`Chenova-Onexus`、`Chenova-Ornova`。每类至少要有一个版本；空根目录、缺仓库、无版本目录、未知仓库或仓库目录中的非版本项都会失败。每个版本必须有有效发布资产、`SHA256SUMS`、非空构建记录文件和非空 `杂项/交付报告.md`。

校验器按根仓发布收集器真实生成的 `64 位十六进制哈希 + 两个空格 + 相对文件名` 解析清单，拒绝错误哈希长度/字符、重复路径、绝对路径、盘符、反斜杠、`.`/`..` 路径段、路径越出版本目录以及缺失或非文件资产。它重新计算每个被列资产的 SHA-256，拒绝哈希不符和清单外顶层文件；不会重写资产或重生成 checksum。至少一项清单资产必须位于 `杂项` 之外，构建记录和交付报告按目录结构单独检查，无须加入发布 checksum。

新增的 19 项标准库回归通过临时目录构造四仓成功样例及负向样例，并对主要校验调用比较文件快照，确认被测校验过程不改写输入。根 `control2.yml` 保留既有 `test_delivery.py` 步骤，并新增独立校验器回归步骤。

## 验证结果

- `python -B scripts/test_verify_artifacts.py`：19 项通过。覆盖四仓成功、CLI 成功/失败、空根目录、缺仓、缺版本、未知仓库、缺少/空 checksum、只有杂项记录而无发布资产、缺少清单资产、短/非法哈希、重复路径、目录穿越和 Windows 路径、未列顶层文件、资产篡改、构建记录目录缺失/为空、交付报告缺失/为空；资产篡改场景不重新封装或生成 checksum。
- `python -B scripts/verify_artifacts.py .local/artifacts`：按预期以退出码 1 失败。当前目录只有四个仓库空目录，没有版本目录和 Release 下载资产，因此这不是实际发布产物验收。
- PyYAML `safe_load` 解析 `.github/workflows/control2.yml` 成功；同时确认 `test_delivery.py` 与 `test_verify_artifacts.py` 两个步骤都存在。
- `git diff --check -- scripts/verify_artifacts.py .github/workflows/control2.yml`：通过。新增文件及任务/报告文件另做 UTF-8、LF、末尾换行和行尾空白检查，均通过。

## 尚待 hosted 验收

本任务未提交或推送，因此 GitHub-hosted `Control2 workspace` 尚未运行这次改动。后续允许的 `dev2` 更新或手动 workflow run 需要确认新增回归步骤通过。实际发布资产也仍待下载到四类仓库的版本目录后，用本校验器验证真实 `SHA256SUMS`、资产字节和杂项记录；目前没有可供此项验收的 Release 下载目录。
