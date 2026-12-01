# 264：当前同根预览云端测试启动修复与视觉验收状态

已定位并修复本轮预览自身的测试环境问题，主仓 dev 实现提交：`f68c7bcc220b83b9ffdb1f1e8ed704ac066971a9`（`fix: 改用云端浏览器执行共享界面测试`）。完整共享测试由 Node 迁到云端 Chromium/Karma，相关结果门禁与归档路径同步迁移。修复经过静态验证，等待主集成方统一推送触发新云端运行；本报告另行提交。

当前两个指定 run 已通过共享 Kotlin 主源码和测试源码编译，随后在 `wasmJsNodeTest` 的 Skiko 初始化阶段失败。没有进入共享测试断言或 Playwright，也没有可供实际审阅的应用/原型图片。视觉验收尚未完成。

| 来源 | push | pull_request |
| --- | --- | --- |
| run / attempt | [46661831954](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46661831954) / 1 | [46661843990](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46661843990) / 1 |
| prototype job | [142693256884](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46661831954/job/142693256884) | [142693551071](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46661843990/job/142693551071) |
| 状态 | completed / failure | completed / failure |
| 结束时间（UTC） | 2026-12-01 13:59:44 | 2026-12-01 14:00:57 |
| API head_sha | `e1932aa42a300a1151e6118b795d06b56f6a07c5` | `e1932aa42a300a1151e6118b795d06b56f6a07c5` |
| 实际 checkout / GITHUB_SHA | `e1932aa42a300a1151e6118b795d06b56f6a07c5` | `07ea0f0798f328b41a0cd375c19b4eb809f83dde` |
| Oreach SHA | `c7ce90dde61bd52fca4ba3f604cd62bf7f5836c1` | `c7ce90dde61bd52fca4ba3f604cd62bf7f5836c1` |

PR 实际 checkout 来自失败制品 `failure.json` 的 commit，区别于 API 返回的 PR head。修复提交后再次查询 GitHub dev，仍为上述 e1932aa，最新 prototype 仍是表中两次运行；没有更新的对应来源需要接续。本轮没有再次监控 262 的旧 run。

实际错误如下，两次运行一致：

```text
failed to asynchronously prepare wasm: both async and sync fetching of the wasm failed
Aborted(both async and sync fetching of the wasm failed)
file:///home/runner/work/MoFo-Remote/MoFo-Remote/design-preview/build/wasm/packages/oreach-prototype-test/kotlin/skiko.mjs:8
> :wasmJsNodeTest (dry run) exited with errors (exit code: 1)
```

云端日志显示 `compileKotlinWasmJs`、`compileTestKotlinWasmJs`、`compileProductionExecutableKotlinWasmJs`、`compileTestDevelopmentExecutableKotlinWasmJs` 已完成，未再出现 262 的导入/回调或后续泛型编译错误。错误发生在测试初始化期间。日志附带的实际 skiko.mjs 包含 `if (false) {const{createRequire}=await import("module");...}` 和 `if (false) {var fs=require("fs");...}`；Node 的同步/异步文件读取分支被关闭，模块却尝试加载同目录 `skiko.wasm`，导致 Node 测试发现阶段退出。这是测试环境与浏览器模块不匹配，不是 Maven 网络故障，因此未重跑旧 SHA。

修复内容：

- `design-preview/build.gradle.kts` 移除 Node 测试子目标，在现有 browser 中配置 `testTask { useKarma { useChromeHeadlessNoSandbox() } }`。全部正式 commonMain 和 commonTest 仍参与编译与测试。
- `.github/workflows/prototype-control2.yml` 将锁定的 Playwright Chromium 安装提前到 Gradle 前，借助 `chromium.executablePath()` 写入 `CHROME_BIN`，验证该路径可执行，再运行 `wasmJsBrowserDistribution wasmJsBrowserTest collectPreviewDependencies`。未引入 continue-on-error、断言重试或跳过测试。
- `verify_matrix.py` 仅接受 `build/test-results/wasmJsBrowserTest` 的真实 XML；仍要求必需测试类齐全、用例数非零，并拒绝 failure/error/skipped。`package_preview.py` 的 shared-tests.zip 对应归档浏览器结果目录。
- `static_qa.py` 增加浏览器目标、安装顺序、CHROME_BIN 与旧 Node 任务禁用检查；README 同步云端命令。
- `test_verify_domain.py` 新增五项 Python 门禁回归，验证完整浏览器结果可通过，旧 Node 结果不能替代，以及缺类、失败/错误/跳过、空报告均拒绝。

该 Kotlin DSL 及 Wasm 加载方式已对照锁定版本 [Kotlin 2.4.21 KotlinKarma.kt](https://github.com/JetBrains/kotlin/blob/v2.4.21/libraries/tools/kotlin-gradle-plugin/src/common/kotlin/org/jetbrains/kotlin/gradle/targets/js/testing/karma/KotlinKarma.kt) 的 useChromeHeadlessNoSandbox 和 createLoadWasm 实现；浏览器测试配置亦见 [Kotlin 官方测试文档](https://kotlinlang.org/docs/js-running-tests.html)。这些源码核对支持配置选择，实际执行结果仍以新的云端 run 为准。

下载并核对的精确失败制品：

| artifact ID | 字节数 | SHA-256 |
| --- | ---: | --- |
| 15494986438 | 30262 | `c39f35a9355bd6b2ec726205591108bd7db83e3cf4e94ce8d9f39bc72db1a893` |
| 15494174531 | 30259 | `f7ade862913b78271ca3dcf4145a1ac2c6e6ffb4a5299f80bf5d1b90d45b217e` |

每个包包含 failure.json、gradle.log、shared-source-before.json 和 kotlin-test-tasks-state.bin，没有 XML 或 PNG。包内 148 个 commonMain 文件摘要与固定 Oreach c7ce90d 的 Git archive 逐项一致，汇总 SHA-256 为 `e24eee8e7dadb44755058ceea15be2a97dde30473ab2508374c255b77f3736c3`。

本机验证结果：

- 26 项 Python 门禁测试全部通过，包括新增的五项结果迁移检查及原有 21 项凭据、来源、真实交互和套数门禁。
- 修改的 Python 文件 AST、Gradle Kotlin DSL tree-sitter AST、workflow YAML 解析与安装/执行顺序检查通过。
- preflight/static_qa 对只读主 Oreach 工作树检查通过，覆盖 14 处共享入口及 38 个测试类。该工作树并行推进时读到 151 个 commonMain 文件，其摘要为 `d6e5e3356f6bb19e05e32138fd96f1a5ed704358f2a2e8f1acae143fa2b68951`；这份本机快照与上表固定 c7ce90d 的云端来源分别记录，不能互换。
- 原型 36 份依赖 hash 校验通过。基线已存在的 37 个 QA 文件与 shared-ui-contract.json 逐字节未变，保留 148 项 Playwright 用例、111 张业务截图、64 组对照及原有精确门槛。
- 修改文件 UTF-8/LF 和 git diff --check 通过；实现提交精确包含十个自有路径，没有 Oreach、gitlink 或其他任务文件。

机器可读证据与复核材料：

- [push 证据](<C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/qa/cloud-evidence-46661831954.json>)、[PR 证据](<C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/qa/cloud-evidence-46661843990.json>)：记录 run/attempt、job、真实来源、错误、步骤状态、制品及包内 hash。
- scratch `C:/Users/HEI/.fastctx/world/conversations/codex-fa2dda56/scratch/264/`：保留原始 ZIP/API/log、固定版本 KotlinKarma.kt、verify_evidence.py、evidence-verification.json、python-results.json 和最新来源查询记录。
- [云端执行说明](<C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/README.md:40>)：已同步先安装 Chromium，再构建、运行共享测试和 Playwright 的顺序。

实际审图结果为 0 张、0 组，状态 `blocked_before_render`。本轮已修复可处理的预览初始化问题，下一步由主集成方推送 f68c7bc 后观察新的云端运行；共享浏览器测试和 148 项 Playwright 通过后，下载同尺寸深浅主题的应用/原型/差异图再逐组审阅。目前没有图像依据可以宣布像素一致或列出视觉差异，也没有本修复的云端通过结果。
