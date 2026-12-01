# 266：正式 Windows 发布平台测试门禁

主仓 C:/Users/HEI/Desktop/MoFo-Remote(2)，代码仓 Chenova-Oreach，原型 C:/Users/HEI/Desktop/MoFo-Remote(3) 只读。先读 control2/CLOUD-ONLY.md、252-formal-remote-mounts 报告和本任务。用户已授权实施；不再等待动手。

## 背景与方案

正式 UiMounts 与平台输入已合入 dev，WindowsRemoteSurfaceTest 新3项以及已有平台测试尚未在正式 desktopApp 云端构建执行。media-control2 的 kotlin job只构建 tests/media/windows-client/kotlin。windows-control2.yml 在真实同SHA producer下载、DLL及UniFFI生成、windows-stage.py后，目前仅 control2SharedCheck 和 stageJvmDependencies，没有 :desktopApp:test。不要用空DLL、跳过 verifyWindowsInputs 或伪造producer来补绿。

你的独占编辑范围为 Chenova-Oreach/.github/workflows/windows-control2.yml，必要时 desktopApp/build.gradle.kts 中的测试配置；主仓 control2/reports/266-formal-windows-test-gate.md 和本任务。不得改生产Kotlin、测试语义、media-control2.yml、Android、主仓design-preview。主代理处理真实云端结果，263代理写Android测试，264代理写预览。

先确认当前源码和LF/diff，再补发布流程中真实平台单测执行、失败即门禁，永久上传对应JUnit XML与报告，记录SHA/run/attempt来源，区分需双真实机器条件的 NativeMediaWindowCloudTest 跳过项。不要宣称跳过的真实媒体用例通过。保证WindowsRemoteSurfaceTest三个测试实际出现在XML并没有被过滤、跳过；可以增加小型Python XML验收脚本，脚本仅放scripts/release_media/下一个任务专用新文件，需同时列入你的独占文件清单。检查现有pytest/unittest习惯，必要的文件/内存夹具在scratch运行，禁止本机gradle/java/cargo/rustfmt/node/npm/应用/媒体。

本机只可Python源码/AST/XML夹具、Git。不得push、dispatch、合并main、改权限或删除WIP。任务还没有成功同SHA完整media producer，记录依赖即可，不调历史失败run充数。不必等待producer结束才交付代码。

共享index刚发生并发收录，必须 git commit --only -- <你的完整自有路径清单>，提交前后核对文件清单。英文前缀中文简洁标题+专业中文正文。禁止全量git add、普通不带路径git commit、reset、clean、stash。其他并行变动保留。完成后写完整报告，包含真实测试通过/跳过规则、文件、commit、验证、待云端命令。不要再叫代理；务实review只报真实问题。工作中不联系主代理，完成报告后等待。
