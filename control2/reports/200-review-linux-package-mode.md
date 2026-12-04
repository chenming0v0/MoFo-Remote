# Task200：Linux 执行位与 SHA256 发布包独立复审

## 结论

复审 task196 工作树实现，没有发现会在当前 GitHub-hosted 发布路径中造成 Linux 包不可执行、发布失败或 SHA256 清单校验绕过的 P1/P2 问题。

当前 GitHub `dev2` 仍指向 `e8508839cf6f876c88f96dcba31c5fba45f91a5a`，与本地工作树 HEAD 相同；该 SHA 的 Ubuntu job 在 package 阶段因 `onexus-server` 缺执行位失败，Windows package 与 release-upload 均成功。task196 的修复尚未提交到新 SHA，因此没有新的 hosted Linux/Windows 验收结果。

## 复核路径

发布 workflow 在仓库根目录执行 `python scripts/verify_server.py --static`。Python 启动脚本时将 `scripts/` 放入模块搜索路径，因此 `verify_server.py` 中的 `from package_mode_fixture import ...` 可解析；静态检查也会通过 `scripts/*.py` 纳入该 fixture 的 SPDX 与 AST 检查。之后 package 步骤按 target 中的 `linux` 标识采集源文件 mode、`copy2` 到 staging 后调用 `ensure_linux_executable`，再由 `make_archive` 生成 tar。tar 生成后先检查 `onexus-server` 与 `onexus-setup` 各有且仅有一个同名成员并含执行位，再调用 `verify_sums(stage)` 和 `verify_package(packed, prefix=...)` 校验完整内部 SHA256 成员清单，最后逐字节核对 release-upload 资产。

`ensure_linux_executable` 依据 staging 的读位补齐对应执行位并强制 owner execute；POSIX 上 0644 会得到 0755，已有执行位会保留。Windows 分支不会调用该函数或读取 Unix mode。当前 workflow 的两个 target 是 Linux 与 Windows，因而 tar mode 检查只会用于 Linux 发布包。

## 独立证据与复现

- GitHub run `46367453834` 原始日志显示 Ubuntu package 步骤在 tar 成员 `onexus-server` 执行位断言失败；同一 run 的 Windows package 和 release-upload 成功。
- task200 与 task196 涉及的四个目标源码/workflow 文件均为 LF，无 CRLF；目标 diff 的 `git diff --check` 通过。task196 差异仅为 `scripts/verify_server.py` 与新增 `scripts/package_mode_fixture.py`；既有 `Cargo.toml` 改动保持未触碰。
- 三个目标 Python 文件 AST 解析通过。源码检查确认新增 fixture 被 `--static` 的 `scripts/*.py` glob 覆盖。
- 一次性纯 Python 归档复现通过：tar 中 0755 与 0711 成员均接受；server/setup 缺失、重复成员、缺执行位均拒绝；有效 SHA256 清单通过，内容篡改、漏列和多列均拒绝。
- 另测了单个嵌套路径 `fixture/bin/onexus-server`：当前 mode verifier 按 basename 接受它，完整 package verifier 也接受与之匹配的清单。当前生产者把两个二进制直接 `copy2` 到新建 staging 根目录，archive 又完整校验归档成员，因此这类路径无法由当前发布流程生成，不构成当前发布缺陷。

## 环境限制与验收状态

当前环境只有 Windows 主机，没有 POSIX 执行环境。Windows `chmod`/文件 mode 不能作为 Linux mode 证据；task196 的 fixture 在该环境按设计返回 skipped。本次临时复现以 tar 元数据直接构造 Unix mode，验证了归档成员 mode 检查与 SHA256 校验正反路径，但没有声称验证 POSIX 文件系统上的 `chmod(0644 → 0755)` staging 行为。

新 SHA 的 GitHub-hosted Ubuntu run 仍需确认 staging 与 tar 成员执行位及 fixture `passed`；同一新 SHA 的 Windows package 也需确认回归状态。当前审查结论基于静态代码追踪、Windows 上的纯 Python tar/哈希复现及旧 hosted run 日志。
