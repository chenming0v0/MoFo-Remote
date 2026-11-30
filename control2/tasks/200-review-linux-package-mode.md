# 任务200：独立复审 Onexus Linux 执行权限打包修复

## 目标

独立审查 task196 的窄范围实现：Linux 发布时在 staging 正规化 `onexus-server`/`onexus-setup` 执行位，并确保 tar 中两者各唯一且可执行，同时保留完整 SHA256 成员清单。引用仓库只能是 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus`；只读源码与当前工作树，不修改产品代码、不提交、不推送、不创建下级代理、不联系其他代理。

## 必读路径

- `control2/CLOUD-ONLY.md`
- `control2/tasks/196-linux-executable-mode-package.md`
- `control2/reports/196-linux-executable-mode-package.md`
- hosted failure `Chenova-Onexus` run `46367453834` 原始日志
- `Chenova-Onexus/scripts/verify_server.py`
- `Chenova-Onexus/scripts/package_mode_fixture.py`
- `Chenova-Onexus/scripts/archive_integrity.py`
- `Chenova-Onexus/.github/workflows/rust-control2.yml`

不得进入或读取其他对照组目录；当前 GitHub `dev2` 可能仍是旧 SHA，当前工作树目标差异为 task196 未提交实现，需分别标清。

## 复核方案

1. 核实失败 run 的原始错误确为 Linux tar 成员执行位缺失，以及 Windows 包成功；确认新实现究竟修复哪个环节，数值 mode来源是否可靠。
2. 独立追踪发布流程：CI gate → 源二进制读取 → `copy2` staging → POSIX mode 正规化 → tar → 唯一成员检查 → `verify_package` SHA256SUMS 完整性 → release-upload 字节核对。确保异常OS和目标平台不会错误走 Linux mode 修改。
3. 写一次性纯 Python temporary fixture 或在不改文件的临时工作树执行现有 fixture，覆盖 source/staging modes 0644/0755、group/other execute、缺少 server/setup 成员、重复成员、缺执行位、成员路径混淆及 hash清单正反；只能使用当前环境真正支持的 filesystem mode，报告清楚哪些由 Windows 跳过。
4. 检查 `--static` 导入路径是否在 hosted workflow 当前工作目录下稳定、spdx/code-style/AST路径是否覆盖新增模块；确认 source和archive mode diagnostics不会带入 secret。
5. 仅报告真实可在发布runner发生且会破坏可执行发布包/完整性验收的问题；不要报抽象风险或建议性风格差异。不得运行Cargo/Rust/Rustfmt/server/TURN/CF/app/media/Sunshine/Moonlight/模拟器/驱动。

## 独占输出

只新增 `control2/reports/200-review-linux-package-mode.md` 并在本任务记录结论。不能更改 `Chenova-Onexus/**`、其他 workflow、root Release 配置或其他代理任务/报告。目标源文件和任务文件当前行尾在读取后记报告。若发现实质P1/P2，提供精确路径/行号/真实复现，再停止等待主代理安排修复；否则给出通过结论及静态/fixture限制。

## 复审结论

- 独立复审未发现当前发布路径中的实质 P1/P2；报告见 `control2/reports/200-review-linux-package-mode.md`。
- 目标源文件、workflow 与本任务文件均为 LF，无 CRLF；task196 相关差异仅涉及 `verify_server.py` 和新增 package mode fixture，保留既有 `Cargo.toml` 修改。
- Windows 纯 Python tar/哈希复现覆盖权限、成员及清单正反情形并通过；Windows 无法验证 POSIX staging chmod，fixture 在此环境跳过。
- GitHub `dev2` 仍为旧 SHA `e8508839cf6f876c88f96dcba31c5fba45f91a5a`。该 SHA Ubuntu package 失败、Windows package 与 release-upload 成功；新 SHA 的云端验收待后续集成。
