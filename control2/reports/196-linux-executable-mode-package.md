# Task196：修复 Onexus Linux 发布包

## 结论

GitHub run `46367453834`（SHA `e8508839cf6f876c88f96dcba31c5fba45f91a5a`）的 Linux 发布在打包末尾失败，Windows 包和 release-upload 成功。旧日志的断言显示 `onexus-server` 执行位缺失，但没有记录归档文件名或成员列表，单凭断言不能判定源二进制 mode 是根因。

对实际 Linux 打包语句进行纯文件复现后，确认直接根因是复制 `relay-verification.json` 和 `setup-verification.json` 的循环复用了外层包名变量 `name`。循环结束后 `make_archive` 把 `setup-verification.json` 当成归档名和 staging 目录，tar 因而只包含这份报告，找不到 `onexus-server`。将循环变量改为 `report_name` 后，包名和 staging 目录保持目标三元组名称。

Linux staging 执行位规范化继续作为发布不变量：按可读位补齐执行权限；生成 tar 后要求 `onexus-server`、`onexus-setup` 均唯一出现且有执行位；之后仍验证 staging 和整个归档的完整 SHA256 成员清单，并逐字节核对 release-upload 文件。

## 修改

- `Chenova-Onexus/scripts/verify_server.py`：修复 Linux 报告复制循环的包名覆盖；保留 staging mode 诊断、POSIX 执行位规范化、两个二进制的唯一成员及执行位断言和完整 SHA256 校验。
- `Chenova-Onexus/scripts/package_mode_fixture.py`：新增纯文件 POSIX fixture，验证从 0644 staging 复制后补齐执行位、tar mode、缺执行位拒绝和完整 SHA256 包校验；由 `--static` 自动调用。
- `control2/tasks/196-linux-executable-mode-package.md`：记录任务方案、复现、实现和验收。

报告200提及的 basename 嵌套路径无法由当前 staging 根目录复制二进制的生产者生成，不影响实际发布路径。task196 提交没有包含当时已有的 Ornova pin 修改；Cloudflare 文件、workflow 和其他仓库未修改。

## 本地验证

- Python AST：`verify_server.py`、`package_mode_fixture.py`、`archive_integrity.py` 3/3 通过。
- 从验证器 AST 提取报告复制和压缩语句，用临时文件复现：修复前 tar 名为 `setup-verification.json.tar.gz` 且只有一个 JSON 成员；修复后 tar 名完整，包含两个二进制与两个 JSON 报告，stage 和归档 SHA256 清单通过。
- 合成 tar 正例：`0755`/`0711` mode 通过，完整 SHA256 清单通过。负例：二进制缺失、重复或无执行位共 6/6 拒绝；文件篡改、清单漏项和多列共 3/3 拒绝。
- 当前 Windows 调用 POSIX staging fixture 按设计返回 `skipped`；该结果不作为 Linux mode 证据。
- 初次编辑前目标文件为 UTF-8 无 BOM、LF、无 CRLF/孤立 CR。限定源码路径 `git diff --check` 通过；没有运行本机 Cargo/Rust、Gradle/npm、服务/App、Sunshine/Moonlight、媒体或项目构建。

## task196 SHA 的 hosted 验收

修复提交 `ecbe5a26240983fc7b425fbb4b044c90539e81ff`（`fix: 修复 Linux 发布包名称覆盖`）已推送 `Chenova-Onexus/dev2`，只包含 `scripts/verify_server.py` 和 `scripts/package_mode_fixture.py`。Rust push/PR runs `46398817250`、`46398809625` 与 CF push/PR runs `46398817274`、`46398809640` 均 attempt 1、结论 `success`。

两个 Ubuntu run 的 fixture 均通过：server/setup mode 为 `0755`，SHA256 manifest 通过，缺执行位负例被拒绝。source、staging、tar 日志 mode 均为 `0755`，Linux 包、源归档、依赖许可证、构建元信息、SHA256SUMS 和 release-upload 均完成校验并成功上传。两个 Windows 2022 run 的测试构建、包校验、artifact 与 release-upload 全通过；Windows mode fixture 按设计 skipped。

## 当前 dev2 hosted 状态

`b816fd362fdd55c6afc4548b352a1809501ae31e` 更新 Ornova revision 后，Rust runs `46401874360`、`46401881146` 因 `Cargo.lock` 尚未同步而在 `cargo metadata --locked` 失败，两个平台 build 被跳过。云端 lock-refresh run `46401874413` 通过后，提交 `2b8d611bac80c590c90d42daa99cae37128341c6` 只回填 `Cargo.lock`；task196 修复仍包含在当前 `dev2` 历史中。

当前 `dev2` SHA `2b8d611bac80c590c90d42daa99cae37128341c6` 的 Rust push `46402447344`、PR `46402457653` 与 CF push `46402447311`、PR `46402457749` 均 attempt 1、结论 `success`；CF dispatch run `46403347523` 也成功。两个 Ubuntu run 的 fixture、真实 Linux mode、tar 打包及 SHA256 校验全通过，两个二进制 source/staging/tar mode 均为 `0755`。Linux 构建包 129,156,273 bytes，release-upload 包 59,311,538 bytes；两个 Windows 构建包、release-upload 包分别为 129,129,987 bytes 和 59,369,737 bytes。push 与 PR artifacts 均上传成功且未过期。

task196 已完成。没有本机项目编译或产品运行；本任务没有修改或提交 `Cargo.toml`、`Cargo.lock`、Cloudflare worker 文件或其他仓库。
