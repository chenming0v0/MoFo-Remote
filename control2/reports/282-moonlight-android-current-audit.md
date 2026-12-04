# 282：当前 Oreach Android Moonlight 解码链审查报告

## 结论与交付

- 审查 worktree：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-282-android`
- 分支：`codex/oreach-android-decoder-audit`
- 基线：`d3fcf573ca8416e44eca09e63795bf5c091f6446`
- 最终本地提交：`0652529df0e294aff9d044e33c03ae74f7af081a`（`docs: 修正 Android JCodec 许可说明`）；未推送。
- 只修改 `engine/client/android/SOURCES.md` 一行：将 JCodec 许可从 BSD-2-Clause 补全为来源锁实际记录的 `BSD-2-Clause AND Apache-2.0`。生产 Java/C++、JNI、测试源码、ABI、source lock、依赖锁和 workflow 均未修改。
- 解码实现未发现有静态证据支持的真实运行缺陷；没有 cherry-pick 旧提交 `47abfa4856150103b7866fc16436d262d4b2a7de`，没有本机 Android 构建或媒体执行，没有派生或联系代理。
- 提交后 worktree 干净，唯一提交文件为 `engine/client/android/SOURCES.md`。

## 已读取材料及边界

已逐项读取本任务书、`control2/CLOUD-ONLY.md`、`control2/STATE.md` 最新 254–272 行、`control2/DECISIONS.md` 的 D025、旧任务225及报告225、任务/报告271、任务/报告272、任务/报告273。也检查了 `third_party/media/upstreams.lock.json`、Moonlight vendor manifest/source catalog、Android Gradle 源集、Android APK 检查脚本和 `media-control2.yml`。

旧225提交基于 `419a941`，其报告只用于恢复接口合同和实现背景；当前审查始终以 `d3fcf573ca8416e44eca09e63795bf5c091f6446` 为基线。STATE 已明确旧 271 run 的整体结论为失败，也明确 `d3fcf57` 的 Android/Windows媒体仍待同 SHA 云端结果。

## 固定来源、字节及许可

固定 Android 上游为 `moonlight-stream/moonlight-android@b48494cb96bff23d8886c4775cc4f39a1075495d`，归档 SHA-256 为 `92820032a6e59306018a30e5600cf6bde5d4ab8b528f396f4a741876a6d34e3d`。归档仍在 `.temp/media-plan36`；本次用 Python 对整个压缩包计算 SHA，再逐成员比较 vendor 文件字节、manifest SHA、旧 lock 和当前 source catalog：8 个上游文件（含 `LICENSE.txt`）全部逐字节相同，`engine/client/android/LICENSE.GPL-3.0` 与上游 LICENSE 相同，vendor 文件清单恰为这8项加 manifest 与 `.gitattributes`。上游目录、manifest、`scripts/media/moonlight-vendor-sources.json` 和 `.temp/media-plan36/moonlight-android.lock.json` 的 revision/archive SHA 一致；`upstreams.lock.json` 将 Android 仓库列作同 revision 的 `reference-only`，详细逐文件固定由 vendor source catalog 负责。

JCodec 固定为 `org.jcodec:jcodec:0.2.5`。`third_party/media/upstreams.lock.json` 与 `licenses/media/catalog.json` 均记录许可 `BSD-2-Clause AND Apache-2.0`；`scripts/media/jcodec_sources.py` 校验 Maven 坐标、固定 revision、原始许可文件和 Apache 正文引用。原 `SOURCES.md` 漏列 Apache-2.0，已在唯一改动中纠正。JCodec 来源锁摘要为 `995beb85718def57e00c4470661a41dce79e596988580513337387caf18e0f09`，`jcodec_sources.py` 元数据检查通过。

## 源码链路检查

生产路径仍为 `NativeBridge → MoonlightDecoder → MoonlightRenderer → 上游 MediaCodecDecoderRenderer → Android MediaCodec`。当前 Android 源集纳入 `java`、`compat` 与固定 `vendor`；旧自研 `CodecDecoder.java`、`AvcAccessUnit.java`、`CodecSelector.java` 不存在于当前解码源集。Annex-B 适配复制借用缓冲并按 NAL 边界分类，分别传递 SPS/PPS，将其余 NAL 组成一个 PICDATA；未写入 SPS/VUI patch 或第二套解码状态机。固定上游 renderer/helper 的所有8个反射字段都与原文件字段一致，并受 R8 keep 规则保护。

`check_sources.py` 静态核对 17 个 JNI 描述符及 3 个冻结 ABI 声明；C++ `JNI_OnLoad` 方法映射与 Java 签名一致。事件5/6/8/9/10/11仍由 `NativeBridge` 接到 sink：事件5只在真实呈现回调证明该帧已解码后携原 frame/PTS发出，事件6来自 `OnFrameRenderedListener`，事件8取上游 `numFramesOut` 与已确认帧数的较大值，submit 成功本身不增加完成计数。上游输出循环对解码后丢弃的帧也递增 `numFramesOut`，因此解码总数可以大于呈现数。上游 `DR_NEED_IDR` 和无效 AU 仍走事件11/IDR请求，错误仍走事件9。

停止顺序与现有桥接合同相符：native stop 先设置取消/停止标志并调用 Java stop；Java stop 不等待持有中的 submit 锁，先让上游 `prepareForStop()` 设置停止态、打断输出线程并唤醒恢复等待；detach 随后等待 renderer 与 submit 屏障；cleanup 在 join 后释放 codec，再退出并 join 呈现回调 HandlerThread。SurfaceHolder 只借用 registry Surface，不创建或释放其窗口。未发现实际可复现的帧错配、假解码统计、JNI签名漂移或 stop/detach/cleanup 资源顺序缺陷。

## 静态验证

本机仅执行源码、归档、哈希和 Python 内存检查，没有运行 Gradle、Java/JVM、NDK、adb、设备或媒体。

- `tests/media/android-client/check_sources.py`：51 个文件、17 个 JNI 描述符、3 个冻结 ABI 声明、语法/换行检查通过。
- `tests/media/android-client/check_moonlight.py --archive ...`：8 个 vendor 文件逐字节通过，归档 SHA 通过，8 个上游反射字段、接线、源集与 manifest 检查通过；生产 Annex-B 源码夹具 9/9 通过。
- `scripts/media/jcodec_sources.py`：source lock/licence catalog 元数据通过。
- 临时 Python 源码/内存夹具：生产 Annex-B 9组；frame-render callback 早于/晚于 submit 返回的票据关联、need-IDR 无输入不造完成帧、解码后丢帧统计、stop/detach/cleanup 时序均通过。脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-1f22ef45/scratch/282-android-memory-fixture.py`。
- Moonlight 静态结果：`C:/Users/HEI/.fastctx/world/conversations/codex-1f22ef45/scratch/282-moonlight-static.json`。`git diff --check` 通过；文档原文件为 UTF-8/LF、无 BOM，改后仍为 LF。

这些 Python 夹具解释源码结构和字节/调用时序，不代表 JVM 类型链接、最终合并 APK manifest、R8 或设备 MediaCodec 的运行结果。

## GitHub-hosted 同 SHA 证据

最新相关 push run 为 [Media Native Control2 #46690853822](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46690853822)：event `push`，attempt 1，source SHA `d3fcf573ca8416e44eca09e63795bf5c091f6446`。本报告最后一次查询时该 run 仍为 `in_progress`，所以不作为整体通过结论。

| Job / artifact | 结果 | 身份与含义 |
|---|---|---|
| `moonlight-source-check`，job `142797980393` | success | Artifact `moonlight-source-check-46690853822-1`，ID `15511103663`，GitHub digest `sha256:1756a6fc9f7dc300db78346061b44f232487d698a83219567e8538846394e6cd`。下载的 `android.json` SHA-256 `f44496e5471aec9f80553121da50975233ccec9dd7b645020446cc5ee9acce1e`，内容为8个 vendor 文件已验、9组 Annex-B 通过、wiring passed；明确 `compiled=false`、`media_runtime_executed=false`。|
| `sources-and-sunshine / source-license`，job `142797992536` | success | Artifact `media-source-license-46690853822-1`，ID `15510269318`，GitHub digest `sha256:a135eb55a2237e2e62b9f176b99cf30a43433e529e4c21572e145a40d726c275`。这是同 run 的来源/许可门禁，不代表 Android 解码运行。|
| `android-dependencies (x86_64)`，job `142798498255` | success | Artifact `media-ndk-x86_64-46690853822-1`，ID `15512996139`，digest `sha256:8234116a97232998e1f70e7441072abb0eb230925beaef4b8406333f20486808`。只证明该 ABI 原生依赖包阶段通过，不是 APK/MediaCodec 结果。|
| `android-dependencies (arm64-v8a)`，job `142798498089` | in progress | 尚未产生该 ABI 依赖 artifact。`android-client` 依赖两个 ABI job，当前尚无 Android APK、instrumentation 或 `android-host-pair` 产物。|

同 SHA 的 PR media-source run `46690868428` attempt 1 已取消；其 source-license 与 protocol-mtu job 成功，Windows Sunshine job取消。它没有 Android 客户端构建或媒体结果，未作为 Android 通过证据。

报告271中的历史 run `46660930296` attempt 1、source SHA `71ee673701fd72922f9717b675285216ffd7ff57`，整体 conclusion 为 failure。Android artifact `media-android-client-46660930296-1`（ID `15496646642`）在 API34 x86_64 软件解码器 `c2.android.avc.decoder` 上两轮记录 decoded `142/136`、presented `141/136`、各播放 `191040` 音频帧；这只能证明旧 SHA 曾有真实解码/呈现帧，不能证明当前 `d3fcf57` 或120 FPS。报告272记录该旧 run 的七个双端场景全失败，随后修正的测试/UI诊断需由当前 SHA 新云端结果确认。

## 待云端确认

1. 继续等待 run `46690853822` 终态：确认 arm64 依赖、Android x86_64 debug/androidTest 构建、最终 APK manifest 门禁、instrumentation 与双 AVD host-pair 产物都绑定 `d3fcf573ca8416e44eca09e63795bf5c091f6446`；按产物 `BUILD-INFO`、job ID 与 SHA256SUMS 核实每个 artifact。
2. 检查云端日志中的 Moonlight decoder 选择/配置、frames_decoded、frames_presented、need-IDR恢复、音频及 Surface 销毁/重连断言。仅 source-check 或 AVD 软件解码结果不能作为真机硬件性能证据。
3. 当前 `scripts/media/android_app.sh` 在该 workflow 中构建 x86_64 debug 与 androidTest APK，并检查最终 debug manifest；同 SHA 的 arm64 release/R8 及最终发布包门禁仍需对应 hosted producer。真实硬件120 FPS仍需合规云端设备数据支持。
4. 文档修正提交 `0652529df0e294aff9d044e33c03ae74f7af081a` 未推送；当前 run 对应的源码 SHA 是父提交 `d3fcf57…`。若主代理后续纳入此文档提交，云端 source-license 再按新 SHA 绑定即可；此提交不改变 Android 可执行代码。
