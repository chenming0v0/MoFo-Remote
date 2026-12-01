# 282：当前 Oreach Android Moonlight 解码链审查与云端取证

## 背景和目标

上一轮 Android Moonlight 实现代理已交付提交 `47abfa4856150103b7866fc16436d262d4b2a7de`，但该提交基于旧 `419a941`，当前 `dev` 已通过另一条整合历史前进到 `d3fcf573ca8416e44eca09e63795bf5c091f6446`。当前 dev 已有 `engine/client/android/vendor/moonlight-android` 上游代码、`MoonlightRenderer`/`MoonlightDecoder` 和 JNI 薄适配；不要把旧分支大规模差异直接 cherry-pick。

## 工作区

主代理已把既有 `.local/wt/and` 快进到最新 `dev`。审查/必要修复在独立 worktree：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-282-android`，分支 `codex/oreach-android-decoder-audit`，基于任务开始时主仓 dev。只写 `engine/client/android/**` 与 `tests/media/android-client/**` 中本任务实际需要的少数路径；不得动工作流、主 UI、Android正式测试目录、依赖锁、ABI、media-client 或 `.local/wt/and`。

## 必读材料与审查步骤

先完整读取本任务、CLOUD-ONLY、STATE最新记录、D025、旧任务225与报告225、报告271、报告272和273，以及 `third_party/media/upstreams.lock.json`、Moonlight vendor manifest、源集/版本门禁。

1. 复核固定 Moonlight Android 上游 revision `b48494cb96bff23d8886c4775cc4f39a1075495d` 和归档 SHA256 `92820032a6e59306018a30e5600cf6bde5d4ab8b528f396f4a741876a6d34e3d`：对照 `.temp/media-plan36` 的 lock/archive（若仍在）及提交中的所有上游源码哈希、许可证、manifest。只比较字节和静态文件；禁止解包运行代码。
2. 沿 `NativeBridge → MoonlightDecoder → MoonlightRenderer → MediaCodecDecoderRenderer` 核实际提交路径；确认旧 `CodecDecoder/AvcAccessUnit/CodecSelector` 自研文件不在当前源集，SPS/VUI payload 不被改写，参数集/IDR按合同提交；JNI方法、sink事件5/6/8/9/10/11及stop/detach/cleanup线程生命周期保持一致。
3. 用报告271和 Oreach 当前最新 `media-control2` 相关 run（先确认 event、attempt、source SHA、job和 artifact 绑定）核查 Android 解码、呈现、错误/recovery和真实设备/codec证据。旧 71ee673/f3 或另一SHA run不得作为当前 SHA通过证据。可查询/下载GitHub artifact并只做哈希、JSON、日志静态核验，不能安装APK或本机运行媒体。
4. 对真实源码风险编写临时 Python源码/内存夹具，重现必要NAL切分、统计帧关联和资源停止顺序；检查原有测试未被弱化。只修会实际造成解码失败/回收泄漏/统计造假的确定缺陷。
5. 若当前源码已满足合同、缺陷无法从证据支持，则不做空改动；交付清楚的现状、云端结果和下一必要云端动作。发现问题时先报实施方案、文件所有权、LF/diff，再限定路径修复并提交本隔离分支。

## 执行边界

所有Gradle/Kotlin/Java/NDK/adb/设备/媒体执行只允许真实GitHub-hosted；本机禁止运行。不得更改120 FPS门槛来过关；真实硬件120 FPS必须同SHA云端设备数据支持。不得用 `git clean/reset --hard` 或删除/覆盖用户工作。不得联系或派生其他代理。报告写主仓 `control2/reports/282-moonlight-android-current-audit.md`。最终报告说明精确SHA、run/artifact、证据界限、修改路径/提交SHA或零改动、静态夹具和仍需云端确认的点。
