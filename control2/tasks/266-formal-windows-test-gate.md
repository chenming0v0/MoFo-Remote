# 266：正式 Windows 发布平台测试门禁

主仓 C:/Users/HEI/Desktop/MoFo-Remote(2)，代码仓 Chenova-Oreach，原型 C:/Users/HEI/Desktop/MoFo-Remote(3) 只读。先读 control2/CLOUD-ONLY.md、252-formal-remote-mounts 报告和本任务。用户已授权实施；不再等待动手。

## 背景与方案

正式 UiMounts 与平台输入已合入 dev，WindowsRemoteSurfaceTest 新3项以及已有平台测试尚未在正式 desktopApp 云端构建执行。media-control2 的 kotlin job只构建 tests/media/windows-client/kotlin。windows-control2.yml 在真实同SHA producer下载、DLL及UniFFI生成、windows-stage.py后，目前仅 control2SharedCheck 和 stageJvmDependencies，没有 :desktopApp:test。不要用空DLL、跳过 verifyWindowsInputs 或伪造producer来补绿。

你的独占编辑范围为 Chenova-Oreach/.github/workflows/windows-control2.yml，必要时 desktopApp/build.gradle.kts 中的测试配置；主仓 control2/reports/266-formal-windows-test-gate.md 和本任务。不得改生产Kotlin、测试语义、media-control2.yml、Android、主仓design-preview。主代理处理真实云端结果，263代理写Android测试，264代理写预览。

先确认当前源码和LF/diff，再补发布流程中真实平台单测执行、失败即门禁，永久上传对应JUnit XML与报告，记录SHA/run/attempt来源，区分需双真实机器条件的 NativeMediaWindowCloudTest 跳过项。不要宣称跳过的真实媒体用例通过。保证WindowsRemoteSurfaceTest三个测试实际出现在XML并没有被过滤、跳过；可以增加小型Python XML验收脚本，脚本仅放scripts/release_media/下一个任务专用新文件，需同时列入你的独占文件清单。检查现有pytest/unittest习惯，必要的文件/内存夹具在scratch运行，禁止本机gradle/java/cargo/rustfmt/node/npm/应用/媒体。

本机只可Python源码/AST/XML夹具、Git。不得push、dispatch、合并main、改权限或删除WIP。任务还没有成功同SHA完整media producer，记录依赖即可，不调历史失败run充数。不必等待producer结束才交付代码。

共享index刚发生并发收录，必须 git commit --only -- <你的完整自有路径清单>，提交前后核对文件清单。英文前缀中文简洁标题+专业中文正文。禁止全量git add、普通不带路径git commit、reset、clean、stash。其他并行变动保留。完成后写完整报告，包含真实测试通过/跳过规则、文件、commit、验证、待云端命令。不要再叫代理；务实review只报真实问题。工作中不联系主代理，完成报告后等待。


## 实施方案与独占文件清单（2026-12-01）

已完整读取任务书、CLOUD-ONLY与252报告，核对当前发布流程、desktopApp测试源码和现有Python unittest文件夹具习惯。实施前源码HEAD为f3c2d59134f40d0b750d869f95ec4c6d9b497612；目标工作流和Gradle文件无已有diff且均为LF。Android并行修改保留。

1. 在真实producer校验、DLL/UniFFI生成、windows-stage及资源封存后，正式打包前单独运行无测试过滤的`:desktopApp:test`，禁用构建缓存并强制重跑，失败阻断后续发布。
2. 新增任务专用Python XML门禁，按正式desktopApp测试源码建立预期清单，另固定WindowsRemoteSurfaceTest三个必需方法；逐项要求XML记录、不得跳过/失败，禁止缺失或重复记录。双机NativeMediaWindowCloudTest保留原Assume，仅在未启用双机环境时允许明确记录为跳过，不能计入通过。
3. 测试后的XML验收及证据上传使用always条件，测试失败、编译失败或缺失XML也生成失败报告；记录消费方repository/SHA/run/attempt与真实producer manifest、请求run/attempt及XML哈希。报告和JUnit XML/HTML常驻上传步骤，保留期显式配置，打包等待此门禁。
4. 在scratch按现有unittest习惯验证通过、缺失/重复、失败、跳过、来源不匹配与工作流先后顺序，执行Python AST/LF/Git检查。本机不构建，不push/dispatch，当前缺成功同SHA完整producer作为待云端依赖记录。

独占修改清单：
- Chenova-Oreach/.github/workflows/windows-control2.yml
- Chenova-Oreach/scripts/release_media/windows_platform_tests.py（任务专用新增文件）
- control2/tasks/266-formal-windows-test-gate.md
- control2/reports/266-formal-windows-test-gate.md

现有desktopApp默认JUnit XML/HTML报告与compileKotlin→verifyWindowsInputs依赖已具备，当前无需修改desktopApp/build.gradle.kts；若实际检查发现必须配置，再更新此清单。


## 交付状态（2026-12-01）

源码提交`0c381f23f1a77aa74f9f1186dd680a40e9d9c2e2`，仅含windows-control2.yml和任务专用windows_platform_tests.py两个文件，提交使用限定完整路径的git commit --only并核对前后清单。完整desktopApp:test与XML门禁、失败always上传已接入；当前33项源码清单要求32项实际通过，双机媒体1项仅允许按原条件明确跳过，WindowsRemoteSurfaceTest三项不得跳过或缺失。19项Python/XML/YAML夹具通过，真实云端结果等待同SHA完整producer。详见`control2/reports/266-formal-windows-test-gate.md`。
