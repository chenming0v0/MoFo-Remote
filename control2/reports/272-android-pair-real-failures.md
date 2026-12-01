# 272：Android 双端七场景失败取证与限定修复

## 结论

已接手 530 中断留下的 Android debug、instrumentation 与 runner 改动，复核完整云端失败包，补上注册请求 attempt 编号错位，并将 8 个限定文件提交到 Oreach 本地 `dev`：`37ff0fc6ed0906e7e4eb7a7bb10896021c7f53cd`（`test: 修复 Android 云端双端验收诊断`）。原 run 仍为失败；本次没有推送、调度 CI、编译或运行设备。修复后的行为及 framework-stop 注册问题都需要新的 GitHub-hosted Android 双端运行确认。

## 原始产物与失败事实

来源为 [run 46660930296](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46660930296)，attempt 1，源码 `71ee673701fd72922f9717b675285216ffd7ff57`；Android host-pair job 为 `142704137812`。该 run 已结束且 conclusion 为 `failure`，七个旧场景全部失败。

完整 artifact `media-android-host-pair-46660930296-1`（ID `15498735543`）大小为 `129761379` 字节，SHA-256 为 `be3a42e17cca417ec78515378760fc092d003157aedf3a70dd539e642279d954`。本机 GitHub API 元数据与已有记录一致；压缩包 SHA、ZIP CRC、包内 355 条 `SHA256SUMS` 记录均通过，54 项构建脚本哈希与失败源码匹配。artifact 的 `artifact-audit.json` 标记通过且无残留秘密文件；独立扫描覆盖 262 个成员，未发现私钥/JWT 特征。完整包和逐轮解包记录保存在临时 scratch，不进入仓库。

七轮中有五轮的客户端日志都记录：`请求远程控制` 对应的无障碍节点是 `enabled=true`、`clickable=false` 的 `TextView`；旧测试只检查该文字节点的 enabled，随后直接对它调用 click。日志明确出现 “Clicking on non-clickable object”，紧接着“确认并发送远控请求”节点不存在；host 因此始终等不到真实 pending 请求。这五轮是 `realThirtySecondCaptureAndInputThenRestart/audio-true`、`consentStopAndRotation`、`consumedApi34ConsentCannotCreateAnotherDisplay`、`deniedConsentNeverBecomesReady`、`cancelPermissionWaitRejectsOldSession`。确认弹窗缺失是请求未真正发送后的结果。

`realThirtySecondCaptureAndInputThenRestart/audio-false` 在 instrumentation 开始前，系统无障碍设置采样把 `cat` 对缺失 `/sdcard/oreach-accessibility-window.xml` 的错误文本交给 XML parser，实际失败为 `ParseError: syntax error: line 1, column 0`。旧实现还复用固定远端文件名，无法可靠区分本轮采样与旧屏幕。

`frameworkProjectionStopRevokesAndReleasesOwner` 的 host 保留了原 30 秒注册等待，290 次轮询均为 `unauthorized`，账号页只观察到白名单 notice code `unavailable`，client instrumentation 没有启动。artifact 未提供足够证据判定底层生产注册根因；不能把这轮归结为 UI 点击问题。

## 限定修复

- `tests/media/app/android/cloud_pair.py` 为每次系统层级采样生成唯一远端 XML 文件；分别记录 dump/cat 输出、返回码和解析结果，只接受根节点为 `hierarchy` 的有效 XML。缺失、错误文本、坏 XML、错误根节点、命令失败和超时都作为无效样本处理，不会读回旧 XML。原有两个 30 秒系统设置窗口保持不变。
- `CloudUiScroll.kt` 从文字节点向上寻找最近可点击祖先，并要求整条祖先链均 enabled；滚动查找的两个方向共用原时限，避免每个方向分别消耗完整超时。
- `CloudMediaUi.kt` 和 `FormalPhoneUi.kt` 共用真实可点击祖先检查。请求按钮等待其可执行状态后才点击；确认弹窗查找不再滚动背景页面。请求前后及操作失败时保存窗口 XML/截图。未用坐标点击、`performAction` 或直接发送业务请求绕过真实 UI。
- debug `CloudMediaRouteActivity` 通过 `CloudRegistrationRequests` 观测真实 `EnginePort` 请求，保存固定阶段、request id、时间、白名单错误码和响应形状布尔值，不记录请求/响应原文、凭证、用户名或 URL，不重试、不改变原 30 秒注册判定。归档命令收集完整 `files/media-evidence`，现有 artifact 脱敏门禁继续扫描双端 tar。
- 复核时发现 `CloudRegistrationDiagnostics` 的 attempt 从 1 计数，而新 debug observer 初值拿到 0；已改为传入 `registration.attemptNumber + 1`，使 `registration.json` 与 `registration-requests.jsonl` 能按同一 attempt 对齐。
- `media-control2.yml` 与生产平台、MainActivity、common/domain、engine/backend、ABI 和依赖锁文件均未改。原七轮及 263 正式 PhoneApp 第八轮均保留；注册 30 秒门槛和所有媒体、输入、权限及资源释放断言未放宽。

## 验证

在本机仅运行静态、文件、归档和内存替身检查，没有执行 Android 编译、Gradle、Java、adb、模拟器或媒体测试。

- 临时 `verify_272.py`：575 项通过；覆盖 run/artifact 身份、ZIP 与 355 条内部哈希、54 项云端构建脚本来源、七轮失败状态、真实错误 XML、五轮非可点击节点及缺少确认框、注册超时现场、归档脱敏、旧行为与新行为内存复现、源文件边界、提交文件集合及 attempt 对齐。验证记录：`C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/pair-272/validation.json`。
- 仓库 `tests/media/app/android/check_static.py`：117 个文件、93 棵 Kotlin/Java/C++/Rust 语法树，零错误；Python AST、XML、LF 和空白检查通过。结果：`C:/Users/HEI/.fastctx/world/conversations/codex-ab5ca6b2/scratch/272-android-pair/check-static.json`。
- 8 个提交文件均为 LF，`git diff --check` 通过。提交清单只包含 Android 专属目录中的 8 个完整路径。

提交文件 SHA-256：

| 文件 | SHA-256 |
|---|---|
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudMediaUi.kt` | `e792aa600c94c35a70b1da1133e94dccf3de4471b69bc6622e554d202b021498` |
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudRegistrationDiagnostics.kt` | `f638d98968fce16f135eb9539a462d0f035c3665da4f6a0adc4b38e24a8a31fd` |
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/FormalPhoneUi.kt` | `fece885388a0fe05dc28243f7859b3b3230eb6c4f0d17ae8b1463b0ba3170c42` |
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/CloudUiScroll.kt` | `bf766a4f8f59f720cb0c8eb417e2fb1ddd254f66f21e6e1cf8f50633dc6ca929` |
| `androidApp/src/debug/kotlin/io/github/chenming0v0/oreach/android/media/CloudMediaRouteActivity.kt` | `f6a1534631416bb3acdfd97c31fe8f71d5af2d4c2833660185feeace58e81ff9` |
| `androidApp/src/debug/kotlin/io/github/chenming0v0/oreach/android/media/CloudRegistrationRequests.kt` | `2842b0f75e2cfdaacf2407838de6dbf7313f63787dc5a854c7b182e8c245e3b4` |
| `tests/media/app/android/cloud_pair.py` | `a26f05de89f075b161398ce766ad54db01a646c79d8b98871bcf50a605330d2f` |
| `tests/media/app/android/README.md` | `e598ba27c46af6372891488b9ad0fe7a8c4f88a259fbf7895cabe1c510f2b9fb` |

## 尚待云端确认

必须在合并该 Oreach 提交后的新 GitHub-hosted run 中重新执行旧七轮及正式第八轮。新产物需确认系统无障碍采样不会再触发 ParseError、客户端真实 UI 能通过可点击祖先发送请求、原媒体和资源释放断言仍通过；并查看 framework-stop 轮的 `registration-requests.jsonl`，确认实际 `account_verify`、`control_register` 等阶段及错误码，从而继续定位注册问题。当前失败 run 不会因为静态验证通过而改写为成功。
