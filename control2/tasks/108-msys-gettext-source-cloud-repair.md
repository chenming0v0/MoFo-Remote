# 任务 108：MSYS gettext 源码归档 hosted 修复

## 目标
接手报告83之后的新 Windows CI 阻塞。Oreach run `46294303680` 的 Windows native 与 Sunshine 来源 job，在 `scripts/media/windows_dependencies.py:160` 拒绝固定 MSYS2 归档 `mingw-w64-gettext-1.0-1.src.tar.zst`，错误为“源码包没有上游源码实体或有效 Git 镜像”。调查该归档的真实文件、签名、SHA、PKGBUILD/source 配方及来源锁，修复这一实际来源校验断点，并保证客户端/Sunshine Windows 依赖来源与许可收集可以继续。

## 工作区和必读材料
根目录 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，目标仓库 `Chenova-Oreach`，分支 `dev2`。读取 `control2/reports/83-msys-licenses-real-cloud.md`、`control2/reports/103-windows-media-cloud-repair.md`、`scripts/media/windows_dependencies.py`、`windows_licenses.py`、`tests/media/build/test_windows_licenses.py`、固定来源/observed lock 与 run `46294303680` 失败日志。先弄清 getter/parser 对 MSYS `.SRCINFO/PKGBUILD/source=()` 的真实处理，禁止假设 gettext tarball 无 upstream 源码。

## 独占写入范围
只允许修改：
- `Chenova-Oreach/scripts/media/windows_dependencies.py`
- `Chenova-Oreach/scripts/media/windows_licenses.py`（仅当根因确需许可实体同步）
- 与本失败直接相关的 `Chenova-Oreach/tests/media/build/**` 纯文件 fixture/测试
- 本任务文件和 `control2/reports/108-msys-gettext-source-cloud-repair.md`

不得修改 workflows、媒体来源锁/catalog、上游版本或 SHA、Windows native/host Sunshine 生产代码、发布门禁、manifest/lock、其他代理范围；不要派生/联系其他代理，不提交 Git。

## 验收要求
必须按精确归档 bytes/signature/SHA 和真实 PKGBUILD/source 列表实现。任何下载源码仍须验证来自锁定配方且按固定摘要或签名校验；严禁仅因归档“有效签名”就跳过 upstream 实体、将未知源设白名单、删掉 `validate_source_archive`、放宽其余 75 包的来源约束。加入覆盖 gettext 实际归档形态的纯文件回归，并保留恶意缺源/空配方/错误 URL/来源摘要漂移的拒绝测试。只运行 Python AST、纯文件 fixture、hash、格式/行尾检查；不运行本机项目构建、MSYS、Sunshine/Moonlight、驱动、媒体或应用。报告精确根因、实际保留和新增门禁、云端 hosted 重跑命令及尚待验收边界。

## 接手状态

源码与纯文件回归已完成，详见 `control2/reports/108-msys-gettext-source-cloud-repair.md`。改动未提交；真实 Windows native 与 Sunshine hosted 重验等待纳入 `dev2` 新 SHA 后执行。
