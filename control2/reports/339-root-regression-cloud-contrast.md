# 339：正式根回归云端正负对照

日期：2026-12-02。状态：实现与本机静态 / Python 验证完成，限定提交 `68617c9e36a1fda396f191eb7a2d1f7f57f82849` 已生成；实际 Compose 对照待整合后云端执行。

## 基线、写集与换行

- 已完整读取 339 任务、CLOUD-ONLY 和 310/333/334 任务与报告，确认 334 两项真实根测试已整合。
- 父仓 `C:/Users/HEI/Desktop/MoFo-Remote(2)`；建树基线 `dev` / HEAD：`615ef9a715ca6c09a69b62c85e6db4e5b6743b52`。
- 指定工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/root-339-regression-contrast`；分支：`codex/root-regression-cloud-contrast`。
- 基线 gitlink：`0d2521723432a8b215d7d31fcf81f1d227b0beda`；正式 PhoneApp/DesktopRoot 两处已经直接读取 `.value`。
- 独占写集：新增 `.github/workflows/root-state-regression-control2.yml`，以及 `design-preview/scripts/` 下新建 root-state-regression 编排、结果验证和必要纯 Python 回归。父仓仅写本报告。
- 主 workflow、build.gradle、334 测试、生产 shared、合同、gitlink、148/111/64 门槛及原型均只读。保留主仓现有未提交工作。
- 初始 staged / unstaged `git diff --check` 通过；核查 20 份相关现有文本 CRLF=0、裸 CR=0。新文件统一 UTF-8 / LF。

## 实施方案

1. 读取现有 Wasm 构建与 334 断言，查证 Kotlin 2.4.21 Gradle 插件实际支持的测试筛选入口与 Karma 传递链；保留来源 URL 和摘要。
2. 新建独立云端 workflow，使用 dev/main push paths 和 workflow_dispatch，精确 checkout SHA/gitlink、复用锁定 Wrapper/Node/Playwright Chromium。独立并发组不取消其它运行。
3. 在 runner 临时隔离副本执行相同的两项 `wasmJsBrowserTest`：正向必须准确 2 成功；负向仅变异两处快照声明，必须准确 2 个指定页面槽传播断言失败，且断言内运行态槽已到达首轮。
4. 结果核验拒绝编译/依赖/启动失败、0 测试、跳过、额外测试、其他阶段超时和缺失证据。记录 source/run/attempt/gitlink、文件 hash、命令、退出码、XML 和日志；任何异常均恢复原始字节并核验来源 hash / Git diff。
5. 编写纯 Python 文件与 mock 回归，覆盖成功、预期失败、非预期失败和异常恢复；静态检查工作流、写集、换行及来源保护。限定新增文件 `commit --only`，工作树干净后交 SHA 和云端入口。

不派生或联系代理，不推送或 dispatch，不在本机运行 Gradle/Kotlin/Node/浏览器/应用/媒体。

## 测试筛选的源码依据

使用现有任务，不新增或改写 Gradle 任务。两轮命令完全一致：

```bash
bash ./gradlew --no-daemon --console=plain --stacktrace --no-build-cache --rerun-tasks wasmJsBrowserTest --tests io.github.chenming0v0.oreach.preview.ComposeRootStateRegressionTest
```

- Gradle 9.7.0 `AbstractTestTask.java:737–740` 明确提供 `@Option(option = "tests")`，写入 `filter.commandLineIncludePatterns`。来源：<https://raw.githubusercontent.com/gradle/gradle/v9.7.0/platforms/software/testing-base/src/main/java/org/gradle/api/tasks/testing/AbstractTestTask.java>；SHA256 `bc27bf420f1d919de81ca862b5ea0dcc21e709b51e26d9e7ed33edbb9e2c40a7`。
- Kotlin 2.4.21 的 `KotlinJsTest : KotlinTest : AbstractTestTask`。`KotlinTest.kt:39–40` 合并 commandLineIncludePatterns；`KotlinKarma.kt:386–399` 将 include/exclude 交给 Karma 配置。Wasm browser 使用同一个 KotlinJsTest/Karma 入口。
- 插件源码归档：<https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-gradle-plugin/2.4.21/kotlin-gradle-plugin-2.4.21-sources.jar>；SHA256 `b87cafddffef7eb80e8c43dc4a8bd6168c2554f4124431a82c11c1c3be4d338f`。
- kotlin-web-helpers 3.3.0 的 `kotlin-test-karma-runner.js` 读取 `window.__karma__.config.args`，按完整类名筛选该类的方法。源码归档：<https://registry.npmjs.org/kotlin-web-helpers/-/kotlin-web-helpers-3.3.0.tgz>；SHA256 `63028f3b86ae5d4f4306224892fd2b55755edbf66644e16330e18b821f094f24`。
- KotlinTest 默认 `isFailOnNoMatchingTests = false`，所以必须独立核对恰有两项 XML；不能把 Gradle 成功或零匹配算作正向通过。
- 读取 310 的真实归档 `15530357301` 核对 XML：classname/suite 具有 `wasmJsBrowserTest.` 前缀，方法后缀是 `[wasmJs, browser, ChromeHeadless145.0.0.0, Linux0.0.0]`。校验器依据真实格式匹配完整类名和两项方法，不把浏览器后缀误作方法名。

## 完成的文件与云端行为

全部实现位于指定工作树，仅新增以下 5 文件：

| 路径 | 用途 |
|---|---|
| `.github/workflows/root-state-regression-control2.yml` | 独立 hosted Ubuntu job；dev/main 的相关 paths push 与 workflow_dispatch。 |
| `design-preview/scripts/root_state_regression.py` | 分阶段运行现有任务、强制新执行、留存日志/XML/退出码、异常恢复与产物摘要。 |
| `design-preview/scripts/root_state_regression_source.py` | checkout/gitlink 校验、runner 临时隔离 clone、两处声明精确变异、按原字节恢复与全来源 hash/Git diff 核验。 |
| `design-preview/scripts/root_state_regression_evidence.py` | 精确两项用例及正负语义核验，拒绝缓存、跳过、编译/依赖/非目标断言失败。 |
| `design-preview/scripts/test_root_state_regression.py` | 23 项纯 Python 文件/mock 回归。 |

云端流程：

1. 首步记录 SHA/repository/ref/run/attempt/workflow，即使依赖安装失败也能上传本轮来源记录。checkout 使用 `github.sha`，Oreach 按根仓 gitlink 初始化并核对 HEAD；不使用本地源码覆盖。
2. 在 `RUNNER_TEMP/root-state-regression-<run>-<attempt>/work` 新建根仓和 Oreach 的独立 clone，核对其逐文件 SHA256 与精确 checkout 一致。两轮构建均在该副本内执行；主 checkout 的源码、构建和预览证据不承载变异。
3. 固定 Temurin `21.0.6+7`、Python `3.12.10`、Node `22.14.0`；复用现有带分发 SHA 的 Gradle `9.7.0` Wrapper 和版本目录。`npm ci` 使用既有 lockfile，并核验 Playwright `1.58.2` / Chromium revision `1208` / browserVersion `145.0.7632.6`。Chromium 对应原 npm 归档 SHA256 `50e358de81526d5b20ce75a89c96bdc50ae653f077bbc834ada26d92046ce713`。
4. 正向必须准确执行 phone/desktop 两方法，2 成功、0 failure/error/skip，Gradle rc=0。`--rerun-tasks --no-build-cache` 防止复用执行结果；一轮结束立即移走 XML/HTML 报告，后一轮不能读到旧报告。
5. 仅在隔离副本将 PhoneShell.kt 和 DesktopApp.kt 的 `val snapshot = runtime.state.collectAsState().value` 各唯一替换为 `val snapshot by runtime.state.collectAsState()`；保存原字节、原/变异 hash 与两文件 diff。
6. 负向必须是相同两方法各一个 AssertionError，消息精确位于 `<android/windows>：家庭账号 继续传播到正式页面模型槽`。解析消息中的两槽 JSON，恰有一个槽满足 334 的全部首轮字段，另一个槽未满足。运行态身份由字段识别，不预设 slot 编号。两项均失败、无 error/skip，Gradle rc=1，唯一失败任务是 wasmJsBrowserTest 且原因是测试失败。
7. 编译/依赖失败、缺日志/XML、0 测试、多余/重复用例、UP-TO-DATE/FROM-CACHE/NO-SOURCE/SKIPPED、运行态等待/首次组合/外层超时等失败均拒绝，不能算负对照成功。
8. `finally` 恢复两处原字节，比较根仓和 Oreach 全部已跟踪文件 SHA，并核验隔离副本与原 checkout 的 HEAD、gitlink、Git status/diff。TERM/INT 进入相同恢复流程；workflow 另有 always 恢复步骤。每轮 subprocess 20 分钟上限、运行步骤45分钟、整个job75分钟；失败同样上传独立证据。

并发组为 `root-state-regression-${github.ref}`，`cancel-in-progress: false`。入口只接受 GitHub hosted Linux，未新增服务 Secrets。没有产品发布、预览包或视觉包步骤，不取消其它 prototype 工作流。

## 证据结构与验收入口

Workflow 名称：`Control2 root state regression contrast`。整合到 dev/main 后，相关路径 push 自动触发；也可在这两个分支手动 workflow_dispatch。

Artifact 名称：`root-state-regression-<source SHA>-<run>-<attempt>`，保留14天，成功/失败均上传。主要内容：

- `run.json`、`source.json` / `prepared.json`：source、run、attempt、ref、workflow、精确 gitlink 和隔离位置。
- `source-hashes.json`、`originals/`、`mutation.json`、`mutation.diff`：全来源逐文件摘要、两处原字节、原/变异摘要和限定diff。
- `positive/`、`negative/`：各自 `gradle.log`、`execution.json`（完整命令、开始结束时间、退出码、异常）、`test-results/` XML 与 binary、`reports/` HTML、通过核验后的 `verified.json`。
- `result.json`：总体 accepted、两轮用例结果与负向双槽状态；`restoration.json`、四份 `restored-*.diff`：恢复后的来源核验；`artifact-hashes.json`：独立证据文件摘要。
- `preflight.log`、字体/npm/Chromium安装日志、`browser-pin.json` 与 Java/Node/Chromium 版本输出。

## 本机审查与验证结果

- 纯 Python 回归23项全部通过。覆盖两正向成功、两个指定负向断言、slot身份交换、零/重复/额外测试、缺文件/坏XML、错误阶段/外层超时、编译/依赖/缓存拒绝、超时日志保存、正向失败不变异、负向异常/KeyboardInterrupt/第二文件写入失败恢复、无关源码改动与 Git diff 拒绝。
- 临时验证脚本进行34项静态/文件/Git检查：使用真实临时 Git 仓库和子模块提交验证隔离 clone、精确 SHA/gitlink、两文件变异、CRLF 原字节恢复、全部来源 hash 相同及四份 Git diff 为空。Gradle执行仅由 Python fixture 代替。
- 834 份既有根仓文件与实施前摘要一致。主workflow、build.gradle、334测试、合同、gitlink、148/111/64门槛均未改动；没有写生产shared或原型。
- YAML与内嵌Python解析、新增Python AST、UTF-8/LF/无尾空格、staged/unstaged `git diff --check` 均通过。没有在本机运行 Gradle/Kotlin/Node/浏览器/应用/媒体。

临时验证脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-4d502a0b/scratch/verify_339_root_contrast.py`。

- 结果：`C:/Users/HEI/.fastctx/world/conversations/codex-4d502a0b/scratch/339-static-verification.json`。
- 23项详细日志：`C:/Users/HEI/.fastctx/world/conversations/codex-4d502a0b/scratch/339-python-unittest.log`。
- 真实Git/Python mock证据：`C:/Users/HEI/.fastctx/world/conversations/codex-4d502a0b/scratch/339-git-mock-z1r3ouhs/evidence`。
- 验证脚本 SHA256：`6df5e36ff94d3f47cc257d62be4aa8043ddc3cd160b83bf6d172790e41c06238`。
- 验证结果 SHA256：`b2e431a34d897585823250c984a96ef31253540cf3dba67be2716cef818a07e7`。

## 交接状态

实现与本机验证完成；真实 Compose 两项绿灯、旧声明两项指定红灯均待主代理整合后在云端验收。未推送、未 dispatch、未派生或联系代理。父仓仅写本报告；提交限定上述5个新增文件。

## 最终提交

- SHA：`68617c9e36a1fda396f191eb7a2d1f7f57f82849`；标题：`ci: 接通正式根状态回归云端正负对照`。
- 分支：`codex/root-regression-cloud-contrast`；工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/root-339-regression-contrast`。
- 使用5个精确路径 `git commit --only`；5文件792行新增，未包含本报告或其他路径。
- 提交后的5份blob SHA256与验证记录逐项一致；834份原有文件hash不变，gitlink保持基线；工作树干净，`git diff HEAD --check`通过。
- 主代理可整合此提交后使用 `Control2 root state regression contrast` 云端入口；本次未推送或dispatch，尚无本轮真实云端run/attempt结果。
