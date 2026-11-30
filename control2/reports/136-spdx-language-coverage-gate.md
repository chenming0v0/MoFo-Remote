# 任务136：多语言 SPDX hosted 静态门禁执行报告

## 完成内容

在 Oreach `tests/media/build/` 新增标准库扫描器和临时仓库 fixture。扫描器覆盖媒体源码归档实际复制的 engine、App、Android、桌面、协议/平台测试、构建脚本和 contracts 源码目录；核对首 8 行内恰好一个 SPDX 标记，支持 Rust、C/C++、头文件、Java、Kotlin、Go、Python。

许可按来源角色判定：自有实现使用 AGPL-3.0-only；Windows Moonlight 原生目录读取现有 `sources.json` 的 GPL-3.0-only 声明；四个随 Windows GPL native client 分发的渲染/输入回归源采用同一来源许可；Android Moonlight 明确列出的五个衍生文件使用来源说明中的 GPL-3.0-only；Sunshine Android host 音频文件读取 Sunshine 来源锁中的准确许可表达式。`third_party/media/patches/**` 与来源锁目标集合必须完全一致，并逐项核对组件、目标来源树、source revision、source license、patch license、SHA-256 和补丁 SPDX。其他 source-lock package patch series 按所属 package 的准确许可及锁定 SHA 追溯。

扫描器还覆盖源码归档单独复制的五个 Gradle Kotlin 构建脚本，并跳过 target/build/cache 等目录和符号链接，不扫描二进制。失败信息只包含仓库相对路径与问题摘要，不回显文件正文或 SPDX 字段。

`.github/workflows/media-source-control2.yml` 的 `source-license` 静态回归步骤新增一次 fixture 调用。fixture 同时检查 reusable source/license workflow 已挂在 `sources-and-sunshine`，且 `windows-media-gate.needs` 保留该依赖；已有 source lock、许可正文及其 hash 检查保持原样。

## 验证结果

- `python -B tests/media/build/test_spdx_coverage.py --local`：10 项通过，包含正确的多语言 SPDX、第三方 MIT lock 表达式，以及 C++ GPL→AGPL、AGPL glue→GPL、无标记 patch、错误 Go 许可、lock patch 路径漂移、错误目标树和错误第三方许可负例。
- 真实 Oreach 源码树扫描：488 个代码文件、4 个来源锁集成 patch、3 个来源包 patch 通过。
- Python AST 解析通过；来源 lock 与 Windows sources JSON 解析通过。
- 限定文件 CRLF/孤立 CR/行尾空白检查通过，`git diff --check -- .github/workflows/media-source-control2.yml` 通过；workflow 的单行接线和最终 gate 依赖 fixture 通过。
- 未运行 CMake、MSYS2、Cargo、Gradle、Node、应用、媒体、Sunshine、Moonlight、驱动或设备测试。

## 待验收

GitHub-hosted Actions 尚未运行本次工作树改动。按任务要求没有提交或推送；改动进入新的 `dev2` SHA 后，`Media Source Control2` 会运行新增扫描 fixture，主媒体 workflow 的最终 `windows-media-gate` 会依赖该 source/license reusable workflow。

任务135在本工作树留下的来源锁及四个 GPL 补丁头改动仅作为本扫描器的输入核验，本任务未修改它们。
