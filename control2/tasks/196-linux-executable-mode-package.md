# 任务196：修复 Onexus Linux 发布包丢失可执行位

## 目标与证据

只在 `C:/Users/HEI/Desktop/MoFo-Remote(2)` 的 `Chenova-Onexus` `dev2` 工作树修复真实 GitHub-hosted Linux 发布包失败。Run `46367453834`（commit `e8508839cf6f876c88f96dcba31c5fba45f91a5a`）的 Linux `build (ubuntu-24.04, x86_64-unknown-linux-gnu)` 已通过源检查、Rust test/build、真实 HTTPS/UDP/TURN 和 TUI 部署；最后 `scripts/verify_server.py --package` 在 `verify_server.py:194` 因 tar 成员 `onexus-server` 没有执行位而失败。Windows 目标的打包与上传通过。

## 执行边界

- 当前必须继续使用子仓库 `dev2`，不碰 `main`、`dev`、`main2`、默认分支或另一组工作区。
- 窄写入范围：`Chenova-Onexus/scripts/verify_server.py`、为此问题确有必要的一份打包回归 fixture，以及本任务和 `control2/reports/196-linux-executable-mode-package.md`。保留现有未提交的 `Cargo.toml` Ornova revision 修改，不提交或暂存无关内容。
- `Chenova-Onexus/cf-edge/**` 和新建部署 workflow 属于 Cloudflare 部署代理的独占范围，不得触碰；不与其并行提交或推送。
- 不在本机运行 Cargo、Rust、服务、应用或媒体。本机只可做源码检查与纯 Python 文件/归档 fixture；最终修复必须在 GitHub-hosted Ubuntu Linux 新 SHA 上实际打包通过。
- 不使用 `rm -rf`，不输出 secret，不派生下级代理。

## 实施方案

1. 先读取 `control2/CLOUD-ONLY.md`、Onexus `scripts/verify_server.py`、`scripts/archive_integrity.py`、`Cargo.toml`、`rust-control2.yml`、当前工作树 diff 和 run `46367453834` 的失败日志；检查目标文件编码、CRLF/LF 和现有 fixture。失败具体发生在 tar 权限成员验证，不能删掉或弱化该发布不变量。
2. 以真实 hosted 症状为依据定位 mode 丢失在源二进制、`copy2` staging、tar 生成还是读取校验哪一段。仅添加无秘密的 mode 诊断（如确有必要），让 Linux run 能区分各阶段的 Unix 权限位；不要依赖 Windows chmod 结果作 Linux 结论。
3. 采用保持归档语义的最小修复，确保 `onexus-server` 与 `onexus-setup` 进入 Linux 发布包后都有可执行位，同时仍校验二进制真实存在、大小合理及完整 SHA256 成员清单。增加可复现的纯文件回归 fixture；若当前 Windows 环境无法设置 Unix mode，明确将该 fixture 的验证放到 Ubuntu workflow，不伪称本机通过。
4. 只运行允许的 Python AST/纯文件 fixture、目标路径 `git diff --check`、行尾检查；不运行 Cargo 或本机构建。写报告注明根因、具体变更、fixture 结果以及新 SHA hosted run 的 Linux 和 Windows 打包状态。
5. 原派发要求不提交、不推送；本次主用户已明确授权在安全且只提交本任务允许文件时提交、推送 `dev2` 并接受 GitHub-hosted CI 验收。提交前重新核对远端 `dev2`、暂存区和 CF 独占文件，不与其他提交操作并行。

## 当前核对

- hosted 失败日志确认唯一 Linux 打包错误为 `AssertionError: Linux 服务执行权限丢失`；该 run 的 Windows 打包成功。
- `verify_server.py` 目标文件在开始时无 CRLF 且没有工作树 diff；Onexus 当前另有 `Cargo.toml` 修改，必须保留。
- 本地 Windows 上 `chmod(0o755)` 后纯 Python tar fixture 实际仍得到 `0o666`，该结果说明此机不能验证 Unix mode，不能作为修复成功或失败的证据。

## 执行进展

- 已在 `dev2` 的 `scripts/verify_server.py` 对 Linux staging 文件按可读位补齐执行位，并输出 source/staged mode；归档校验现在要求 `onexus-server` 和 `onexus-setup` 均唯一且具有执行位。
- 新增 `scripts/package_mode_fixture.py`，由现有 `--static` 在 POSIX runner 执行，覆盖 mode 保留、缺少执行位拒绝和完整 SHA256 成员清单验证。Windows 的 Unix mode fixture 明确 skipped；两个 Ubuntu hosted run 已通过 fixture 和实际 tar mode 验收，见最终验收章节。
- 历史 run 只记录归档成员断言，没有 source/staging mode；此前将该断言归因为 staging 缺执行位，证据不足。本次纯文件复现确认 Linux 报告复制循环覆盖 `name`，使 `make_archive` 实际只打包 `dist/setup-verification.json`，没有打包二进制。该实际根因和更正方案见下节。
- 未在本机运行 Cargo/Rust/服务/App/媒体；task196 提交未包含 `Cargo.toml`/`Cargo.lock`、CF 文件或 workflow。修复及当前 `dev2` hosted 验收均已通过，详见最终验收记录。

## 2026-11-30 接手方案（编辑源码前锁定）

- 已完整读取任务196、报告196/200、`STATE.md`、`CLOUD-ONLY.md`、验证器、fixture、归档校验器和 workflow；本地与远端 `dev2` 均为 `e8508839cf6f876c88f96dcba31c5fba45f91a5a`，暂存区为空，仅已有 `Cargo.toml`、验证器和 fixture 工作树差异。
- 行尾基线：上述三个 Python 文件、任务、报告及 `Cargo.toml` 均 UTF-8 无 BOM、LF，无 CRLF 或孤立 CR。
- 对实际 `package()` 的报告复制循环和归档分支进行 AST 提取、纯临时文件执行，确认 `name` 从正常包名变为 `setup-verification.json`，归档名为 `setup-verification.json.tar.gz` 且唯一成员是 JSON 报告。这会在当前生产路径真实发生，必须在允许的 `verify_server.py` 内修复。
- 最小修复：报告复制循环改用 `report_name`；保留现有 POSIX staging 执行位规范化、两个二进制的唯一成员与执行位门禁、完整 SHA256 成员清单、外层发布资产字节核对。现有纯文件 fixture 保留。
- 报告200提及的嵌套二进制路径接受行为无法由当前 staging 根目录复制生产者生成，无实际发布影响，本次不扩展路径校验。报告200“没有发布缺陷”的原结论由本次包名覆盖复现更正，不修改独立复审原报告。
- 验证顺序：Python AST、纯文件包名复现、tar 元数据/哈希正反例、Windows fixture 明确 skipped、限定路径 diff/行尾及 `Cargo.toml` 基线哈希；安全提交仅两个 Python 文件后，等待同一新 SHA 的 Ubuntu/Windows GitHub-hosted 实际打包和上传结果，最终更新本任务及报告。

- 2026-11-30 已提交并推送 `dev2`：`ecbe5a26240983fc7b425fbb4b044c90539e81ff`（`fix: 修复 Linux 发布包名称覆盖`）。该提交只含 `scripts/verify_server.py` 与 `scripts/package_mode_fixture.py`；当时既有 `Cargo.toml` revision 修改没有进入 task196 提交。
- Hosted runs 的最终结论和当前 `dev2` 状态以最终验收章节及报告为准。
- task SHA hosted runs 的中间进度已由最终验收结果取代。

## 最终验收（2026-11-30）

- task196 修复提交 `ecbe5a26240983fc7b425fbb4b044c90539e81ff` 已推送 `Chenova-Onexus/dev2`，仅含 `scripts/verify_server.py` 和 `scripts/package_mode_fixture.py`。
- task SHA 的 Rust push `46398817250`、PR `46398809625` 与 CF push `46398817274`、PR `46398809640` 均 attempt 1、结论 `success`。两个 Ubuntu run 的 fixture 均 `passed`，server/setup mode 均为 `0o0755`，SHA256 manifest 通过且缺执行位负例被拒绝；实际 tar 检查、包上传和 release-upload 通过。两个 Windows run 的构建、打包及上传也通过。
- 随后 `dev2` 先推进到 `b816fd362fdd55c6afc4548b352a1809501ae31e` 更新 Ornova pin。其 Rust push/PR runs `46401874360`、`46401881146` 在 lockfile job 因 `Cargo.lock` 尚未同步而失败，build 跳过。云端 lock-refresh run `46401874413` 通过后，提交 `2b8d611bac80c590c90d42daa99cae37128341c6` 仅回填该锁文件，task196 修复仍保留在祖先提交。
- 当前 `dev2` 为 `2b8d611bac80c590c90d42daa99cae37128341c6`，本 SHA Rust push `46402447344`、PR `46402457653` 和 CF push `46402447311`、PR `46402457749` 均 attempt 1、结论 `success`；CF workflow_dispatch run `46403347523` 亦成功。
- 当前 SHA 的两个 Ubuntu job 均报告 fixture `passed`、members=2、server/setup mode `0o0755`、SHA256 manifest 通过且缺执行位被拒绝。实际 source/staging/tar mode 均为 `0755`；包的源归档、依赖许可证、构建元信息和 SHA256SUMS 逐成员校验成功，artifact 与 release-upload 成功。两个 Windows 2022 job 的测试构建、包校验、artifact 和 release-upload 全成功；Windows mode fixture 按设计 skipped。
- 当前 SHA push artifacts 含 Linux 构建归档 129,156,273 bytes、Linux release-upload 归档 59,311,538 bytes、Windows 构建归档 129,129,987 bytes、Windows release-upload 归档 59,369,737 bytes及 lockfile，均未过期；PR run 的对应资产也全部成功且未过期。
- task196 完成。未运行本机项目编译或产品；未修改或提交 `Cargo.toml`/`Cargo.lock`、Cloudflare worker 文件或其他仓库。
