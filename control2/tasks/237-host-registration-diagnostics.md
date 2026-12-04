# 237：查明双端设备注册超时并保留失败证据

完整读取本任务、control2/CLOUD-ONLY.md、reports/234-android-host-cloud-failures.md。工作根 C:/Users/HEI/Desktop/MoFo-Remote(2)，实现 Chenova-Oreach。用户已授权继续修复与提交。只通过 fastctx on hei1491 操作；禁止本机编译、应用、媒体、模拟器、gradle/java/cargo/npm/adb，禁止伪造云端环境。不得开或联系任何子代理。上下文压缩后重读本文件。

## 背景与并行边界

234已完成且主代理审阅51b9806测试滚动修复。现在只处理其报告的两轮30秒注册超时。旧artifact位于 C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/android-host-234/artifact，可复用。新月光run46634068043正在构建。主代理独占workflows/relay pin/onexus pin：更新到已完整通过Linux/Windows/真实TURN的9c4bc8d，同时修七轮证据目录；不要修改这部分。227 UI代理仍只读，后续UI任务可能编辑生产入口/主题。

## 任务与独占范围

1. 完整追踪 CloudControlProfile.kt 登录和store写入、CloudMediaUi.connect启动与等待、App.kt初始化和AccountStore.refresh/ensure调用；结合旧logcat/UI状态寻找实际原因，不把缺证据认定生产bug。
2. 可修改 androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app 下测试配置与诊断文件（CloudControlProfile.kt、CloudMediaUi.kt、必要新文件），以及 tests/media/app/android 的读取诊断脚本（不能改onexus-pin-lock.json、test_onexus_ephemeral.py或README，这些归主代理）。生产app/domain/backend/decoder/UI/workflow只读。如找到生产根因，在报告写准确路径、复现和最小建议，交主代理。
3. 确定性测试初始化问题可修；补脱敏的最后注册状态、错误码、可证明发生的阶段，写入既有媒体证据目录，保证失败也归档。不能写access token、密码、PIN、完整账号等凭据；保留30秒门槛及真实接口、审批/媒体断言。诊断不能遮蔽原始失败。
4. 修改前写具体方案到本任务，检查实际源码、已有diff/LF。用临时Python对实际源码/日志/解析代码做复现与验证，覆盖正常和超时/错误诊断；只运行文件/AST/hash检查。
5. 只显式暂存拥有文件并提交本地dev，不推送；禁止clean/reset/全量暂存，保留UI WIP。提交专业中文正文、英文前缀。报告 control2/reports/237-host-registration-diagnostics.md 给出准确结论、SHA、改动文件、验证和下一轮云端需要观察的字段。

务实原则：只修实际执行路径中的问题，不扩展无证据的防御和理论边角。完成报告后结束，主代理审阅再集成，不给主代理发跨聊天消息。


## 实施方案（237，2026-12-01）

1. 已追踪测试登录 → SecretStore → ActivityScenario → OreachApp/AccountStore → control.ensure/register/status。测试存储键、毫秒登录时间、秒级 expiry 和 profile_id 与生产读取一致；旧两轮日志只能证明进入 Activity 后30秒内未观察到注册成功，不能证明生产根因或确定性测试初始化错误。
2. 在 androidTest/media/app 新增注册诊断类，接入 CloudControlProfile.kt 和 CloudMediaUi.kt。每次 open 记录独立 attempt，保存登录请求/响应校验、store写入/脱敏读回、Activity启动、注册等待/观测阶段；保留最后合法状态、最后轮询结果、固定错误码与相对时间。只输出布尔、数值和固定枚举，禁止原始响应、异常 detail/message、账号、URL、token、密码和PIN。
3. 保留真实接口、30秒门槛、UI审批和媒体断言；诊断写入失败用固定告警记录，不覆盖原始失败。registration.json 放在既有 files/media-evidence/app，利用 cloud_pair.py 已有 finally tar 路径归档；复验多次 open 时前次失败/成功诊断保留。
4. 新增 tests/media/app/android/registration_diagnostics.py 只读解析已下载的 host/client tar，按字段白名单输出阶段/状态摘要，不修改运行状态或门禁。缺文件明确标记 missing，不借旧状态推断本轮成功。
5. 临时Python夹具验证实际解析器的正常、超时、原生/JSON错误、缺失证据、敏感字段剔除；结合旧logcat/归档复现旧诊断信息丢失，并静态核对Kotlin接线、阶段顺序、原场景/30秒阈值和失败归档路径。改前独占文件无diff且均为LF；语法仅用AST/tree-sitter，不运行本机编译或应用。
6. 显式暂存本任务四个文件并提交本地dev，不推送。报告列出证据边界、实际修改、SHA、验证及下一轮需观察的字段；生产、workflow及pin修改均由主代理处理。
