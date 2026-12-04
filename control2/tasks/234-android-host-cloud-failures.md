# 234：修复 Android 双端云端测试运行阻塞

先全文读取本任务、control2/CLOUD-ONLY.md、reports/225-moonlight-android.md 和 tasks/232-integrate-moonlight-cloud.md。用户已授权继续交接工作、修复与提交，禁止本机编译/应用/媒体/模拟器运行；所有shell通过fastctx on hei1491。不得再开或联系子代理，压缩后重读本任务。

## 证据与目标

仓库 C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach，当前 dev 已集成 Android 月光。旧 SHA39978b0 的 GitHub run46625200749，android-host-pair job142576022221 已通过构建/AVD创建，但7项真实系统场景全失败，包括权限拒绝/取消等不要求呈现的负例。请下载并全文核对相关小型日志/JSON，而非下载1GB构建包：artifact名 media-android-host-pair-46625200749-1，ID15479661694，约33MB。可用 gh run download --name 精确选择，放你的FASTCTX_SCRATCH。主代理日志已在 C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/232-android-host-pair.log。

先确定共同根因，只修真实重现的问题；若证据只证明旧自研decoder失败，记录等待新月光云端结果，不触碰decoder。无需等待即可做静态文件分析和修复明确的infra/test wiring问题。

## 独占范围

主要 scripts/media/android_host_pair*、tests/media/android-host 下与双端系统运行脚本/测试夹具有关文件、androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host 下测试。可新增定向Python静态夹具。若确需改 workflow、生产host、backend、decoder/native或UI，先在报告准确列需修的路径/证据和建议，主代理处理，不能越界。任务225已结束但主代理负责解码集成；226 Windows、227 UI只读审计、231来源、233JCodec仍活动。

## 实施与交付

先读相关当前逻辑、git diff/LF，在本任务追加实施计划。使用Python临时脚本检查真实脚本参数/解析/夹具，能够复现所报问题并验证修复；检查原场景、门槛和已有功能未受损。禁止运行adb/java/javac/gradle/cmake/cargo/npm等或伪造GitHub环境。文件检查/归档/hash/GitHub读操作允许。不得降低测试阈值或将failed改passed。

改动只显式暂存独占文件，提交本地dev（英文前缀+中文标题/详细正文），不推送。共享工作树含UI WIP及其他代理修改，不能全量暂存、clean、reset。完成写 control2/reports/234-android-host-cloud-failures.md，给出实际根因、准确文件/行、修改路径、SHA、验证和新云端待验项。只报现实中会触发并影响当前交付的问题。


## 实施计划（234，2026-12-01）

1. 已全文核对 run46625200749 的 suite-status、六份保留的 host instrumentation/run-status；累计 host-logcat 补回首轮静音的注册超时。实际为两轮注册超时、五轮 UI 查找失败，全部发生在客户端 instrumentation 启动前。解码器没有进入失败路径。
2. 当前测试通过 androidTest/media/app/CloudMediaUi.kt 接线 HostSystemTests；这属于本任务的双端测试夹具，生产 Compose UI 不修改。将云端已经复现的 UiScrollable 事件等待提前终止替换为有界、逐页重新查找的真实界面滚动；滚动辅助实现放在独占 androidTest/media/host 下。保留 UI 审批、真实权限和所有媒体断言。
3. 在 scratch 写 Python 夹具，用真实云端 logcat/XML 复现一次滚动后的提前退出，并校验新查找策略能够处理多页、反向返回、已有节点和节点缺失；临时定向夹具同时检查真实 runner 参数与失败判定。仅执行 Python 文件/内存分析，不运行 Android 或编译工具。
4. workflow 的 case_root 未包含 audio，已覆盖静音证据；只在报告列出准确位置和修复建议，由主代理修改。两轮注册超时没有底层响应证据，保留实际失败与下一轮诊断需求，不据此调整生产注册或延长测试门槛。
5. 改前检查确认相关测试文件无现有 diff、全部 LF，git diff --check 通过。完成后核对作用范围和媒体门槛，显式暂存测试文件、提交本地 dev，不推送；交付报告含 SHA、证据和云端待验项。
