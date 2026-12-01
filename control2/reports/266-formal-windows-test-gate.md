# 266：正式 Windows 发布平台测试门禁交付报告

日期：2026-12-01。状态：发布测试门禁已实现并提交，本机Python/XML夹具验证完成；真实Windows平台测试等待成功同SHA完整media producer及主流程云端执行。

## 提交与独占文件

源码仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`，分支`dev`。实施前HEAD为`f3c2d59134f40d0b750d869f95ec4c6d9b497612`。

源码commit：`0c381f23f1a77aa74f9f1186dd680a40e9d9c2e2`（`ci: 为正式Windows发布接入平台测试门禁`）。使用`git commit --only -F <正文文件> -- <完整自有路径清单>`，提交前后逐一核对仅以下两个源码文件，且提交对象SHA-256与验证清单一致：

- `.github/workflows/windows-control2.yml`
- `scripts/release_media/windows_platform_tests.py`（任务专用新文件）

主仓交付文件：`control2/tasks/266-formal-windows-test-gate.md`、`control2/reports/266-formal-windows-test-gate.md`。任务书已记录实施方案与上述独占清单。

`desktopApp/build.gradle.kts`无需修改：现有`kotlin("test-junit")`、JUnit4执行默认报告以及`compileKotlin→verifyWindowsInputs`满足接线；本任务未变更生产Kotlin或测试语义。工作树中的Android、media-control2及其他并行修改保留。

## 发布顺序与失败门禁

原有真实producer下载校验 → tsnet/DLL构建 → 同DLL生成UniFFI → `windows-stage.py` → `control2SharedCheck`和JVM许可收集 → 资源封存 → **完整`:desktopApp:test`** → **Python JUnit与来源验收** → **测试证据上传** → EXE/便携镜像打包和既有smoke/封存。

正式平台测试命令：

```powershell
./gradlew.bat --no-daemon --stacktrace --no-build-cache --rerun-tasks :desktopApp:test
```

- 没有`--tests`过滤、`-x`跳过或`continue-on-error`。`--no-build-cache --rerun-tasks`要求本次runner实际执行平台测试。
- Gradle非零退出立即将步骤置失败；XML验收也以非零退出阻断发布。后续package保留默认success条件，测试、验收或证据上传失败均不进入打包。
- 测试日志经`Tee-Object`写入`dist/checks/windows-platform-tests/gradle.log`。
- XML验收步骤使用`always()`且要求checkout/Python准备成功。前置producer失败、编译失败或测试未运行时也写失败来源报告，不能拿缺失XML当通过。
- 沿原有producer.py验证同仓库、同SHA、指定run/attempt、必需job和artifact；继续要求真实DLL、UniFFI和正式资源，未加入空DLL或跳过verifyWindowsInputs的替代路径。

## 真实测试通过与跳过规则

脚本按当前`desktopApp/src/test/kotlin`的普通JUnit4方法建立源码预期清单，并单独固定三个正式画面方法。当前清单为7个测试类、33项：

| 测试类 | 项数 | 门禁要求 |
| --- | ---: | --- |
| MediaCancellationTest | 2 | 全部实际通过 |
| MediaModelTest | 5 | 全部实际通过 |
| SharedMediaMappingTest | 5 | 全部实际通过 |
| TailnetMediaPlatformPortTest | 2 | 全部实际通过 |
| WindowsMediaPlatformPortTest | 15 | 全部实际通过 |
| WindowsRemoteSurfaceTest | 3 | 下列三项必须在XML中各出现一次且通过 |
| NativeMediaWindowCloudTest | 1 | 保留现有双机环境Assume，单独记录条件跳过 |

`WindowsRemoteSurfaceTest`必需方法：

- `authenticatedGeometryAndIndependentFocusReachTheSameSurface`
- `absentGeometryDisablesNativePointerWithoutPreventingMediaStart`
- `closingGateDrainsBeforeRevokingSendAndSurvivesEffectCancellation`

每个预期方法必须存在于JUnit XML。任何缺失、重复、未知旧记录、failure/error、非允许skip、套件计数与testcase不一致均失败；同时要求HTML测试报告存在。因此只运行上述三个测试、过滤已有平台测试也不能过门禁。

`NativeMediaWindowCloudTest.realWindowApprovalCancellationPresentationAndReconnect`本身要求两台真实云端Windows、交互桌面、host/client交换目录、已安装媒体及其他云端参数。现有第一行`assumeTrue(OREACH_MEDIA_APP_CLOUD == "true")`保持不变：

- 变量未设为`true`时，允许这一项在XML明确标记skipped，报告写明条件和`cloud_media_status=skipped`；它不计入passed，也不表示真实媒体验证通过。
- 若启用变量，跳过同样失败，必须实际执行通过；未启用却声称该用例passed也会失败。
- 普通发布runner的预期合格形态为**32 passed、0 failed、1 skipped**，其中3个正式画面测试均passed。这是验收规则，当前尚无本次云端实际结果。
- 本脚本不替代双机媒体证据、真实首帧/输入/释放验收。其门禁成功表示正式平台测试达标，双机媒体状态另列。

## 证据及来源

新增常驻上传步骤`Upload formal Windows platform test evidence`使用`if: always()`，路径包括：

- `desktopApp/build/test-results/test/*.xml`
- `desktopApp/build/reports/tests/test/`完整HTML目录
- `dist/checks/windows-platform-tests/`中的Gradle日志、`gate.json`和`gate.md`

artifact名：`Windows-Control2-platform-tests-<SHA>-<run_id>-<run_attempt>`，`if-no-files-found=error`，`retention-days=90`。这里“常驻上传”指每次成功/失败都保留上传步骤；GitHub artifact按配置保留90天，并非无限期存储。成功后报告也随既有dist归档；失败后仍由独立测试artifact保留。

`gate.json`记录消费方repository、source_sha、checkout SHA、run/attempt、job、attempt URL、Gradle outcome，请求producer run/attempt及已由下载流程验证的producer manifest。再次比较producer仓库/SHA/run/attempt/锁文件hash，并记录producer manifest、7个测试源码、各JUnit XML及HTML首页SHA-256。未到测试的运行会显示failed/not_observed与具体缺失原因。

## 本机验证

已执行临时`unittest`：**19项全部通过**（含逐方法、多状态及来源字段的subTest），耗时约0.37秒。

- 当前33项源码清单及3个固定方法提取；标准Gradle方法名带/不带`()`形式。
- 合格32通过+1条件跳过；三个必需方法逐项缺失、跳过、failure/error拒绝。
- 只留下三个测试、其他平台用例被跳过、无XML、空/损坏XML、未知旧测试、重复记录和计数错误拒绝。
- 双机开关开/关下的实际通过与跳过规则；失败/未运行的Gradle步骤即使有通过XML也不能过门禁。
- 消费方checkout与SHA不符、producer仓库/SHA/run/attempt/锁hash不符、producer缺失均失败并输出报告；HTML报告缺失失败。
- Workflow YAML解析、真实产物步骤→平台test→XML gate→always上传→package顺序，退出码、无过滤/跳过、只读权限与90天证据配置。
- Python AST、目标LF、`git diff --check`通过。源码提交后的两个文件hash与已验证字节一致。

临时脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-eea99052/scratch/test_266_windows_gate.py`；结果：`C:/Users/HEI/.fastctx/world/conversations/codex-eea99052/scratch/266-verification.json`。夹具只操作scratch XML/HTML/JSON，不加载任何DLL、不执行JVM/应用/媒体；来源检查通过`unittest.mock`复现，不构造可用于发布的producer。

源码文件SHA-256：

- windows-control2.yml：`1aa0fc700202dedba10620a3a012296fa46af9d01178833622c7034f94329412`
- windows_platform_tests.py：`0a70a9cacb5f9798ea58768f2376f3ccd7c0b470c44c6fc09ae104f725e7f4ab`

## 待云端执行与依赖

本任务没有push、dispatch或查询历史失败run来填验收结果。当前任务仍依赖**包含本修改的同SHA成功完整media producer**；producer尚未具备，因此没有本次Windows run ID/attempt，也没有真实平台测试XML通过记录。不等待producer即可交付本次门禁代码。

由主流程在真正Windows云端、完成该SHA的真实产物准备后执行上述Gradle命令，随后运行：

```powershell
# 由workflow传入实际步骤outcome和选定producer来源，不手填成功状态。
python -B scripts/release_media/windows_platform_tests.py --producer-run "$env:PRODUCER_RUN" --producer-attempt "$env:PRODUCER_ATTEMPT"
```

该脚本读取`PLATFORM_TEST_OUTCOME`（来自`steps.platform_tests.outcome`）与GitHub来源环境。主流程检查该attempt的测试artifact、7个JUnit XML、HTML和gate.json；确认三个WindowsRemoteSurfaceTest方法均passed，并将NativeMediaWindowCloudTest的skipped保持为待双机真实媒体验收。

本任务按授权范围完成，交付报告后等待主流程；没有联系其他代理、改权限或处理他人WIP。
