# 任务136：多语言源码与补丁 SPDX hosted 静态门禁

## 背景

review130对Oreach 257份媒体相关源码进行静态清点：当前识别的GPL衍生文件头标记正确，但 hosted SPDX job 仅扫Rust/Python并按AGPL单一预期，不能阻止将来C/C++、Java/Kotlin、Go或patch误标。增加适合固定 media source manifest 的多语言静态回归，区分 AGPL glue、GPL Sunshine/Moonlight及锁内第三方许可。

## 必读与独占范围

Oreach `dev2`，先读report/task130、`NOTICE.media.md`、media source lock/manifest、当前 SPDX workflow步骤与源码归档测试。独占写入仅 `tests/media/build/**` 新增静态检查及针对它的Python fixture、许可扫描 workflow中调用该脚本的一处、task/report136。不得改 sources/patch文件（task135 owner）、Cargo manifest/lock、构建流程、平台源码或其他仓/代理范围；不提交推送、不联系/派生代理。

## 实施方案

1. 在 Oreach `tests/media/build/` 新增标准库扫描器，按源码根目录和固定来源角色核对首 8 行 SPDX：自有实现为 AGPL；Windows Moonlight 原生目录读取现有 `sources.json` 的许可；Android 明确列出的 Moonlight 衍生文件使用其已声明的 GPL-3.0-only；Sunshine host 音频文件读取固定来源锁许可。`third_party/media/patches/**` 的补丁则按 lock 的组件、目标树、revision、source license、patch license 和 SHA-256 同时校验；扫描诊断只输出相对路径和问题摘要，不回显 SPDX 字段或源码正文。
2. 新增 Python fixture 测试，覆盖实际分发目录中的 Rust、C/C++、header、Java、Kotlin、Go、Python 和 patch；正例包括锁定的第三方 SPDX 表达式，反例覆盖错误归类、漏标及 lock patch 路径漂移，并检查诊断不泄露文件正文。
3. 在 `.github/workflows/media-source-control2.yml` 现有 `source-license` 静态回归步骤调用 fixture。fixture 同时核对 `media-control2.yml` 的 `windows-media-gate` 仍依赖 `sources-and-sunshine`，使 SPDX 检查失败会阻断该最终 gate。
4. 只运行新 Python fixture、Python AST/JSON 和限定文件行尾/diff 检查；不运行平台构建、项目应用或媒体程序。

## 要求

- 按固定source lock/路径角色决定期待许可证：Oreach自有AGPL glue、从Sunshine/Moonlight直接衍生/修改的GPL、其他vendor按来源lock中的准确表达式，不得一刀切AGPL。
- 至少覆盖本次仓库实际随构建/源码包的Rust/C/C++/Header/Java/Kotlin/Go/Python/patch目标；跳过build/cache/output按现有source catalog，不扫描二进制。
- 负例测试：C++ GPL误标AGPL、AGPL Glue误标GPL、patch无标记、Go来源许可证错误、lock目标路径变化，均 fail；正确的SPDX例通过。扫描输出不包含秘密或文件正文。
- 接入真正GitHub-hosted license workflow且作为最终release gates实际依赖；保留现有许可正文/hash验证。不在本机运行CMake/MSYS/Cargo/Gradle/Node/媒体/app/Sunshine/Moonlight/driver，只能Python/AST/JSON/行尾。

## 验收状态

- 实现与本地 Python/AST/JSON/行尾静态核验完成；10 项 SPDX fixture 通过，真实源码树扫描通过。
- Hosted Actions 验收待改动进入新的 Oreach `dev2` SHA 后执行。本任务未提交或推送，因此当前不宣称 hosted gate 已通过。
- task135 工作树中的 source lock 和四个 patch 头作为扫描输入读取；本任务没有修改这些文件。
