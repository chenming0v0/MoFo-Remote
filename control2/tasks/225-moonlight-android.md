# 225：以固定 Moonlight 上游替换 Android 自研解码

## 位置和目标
独占工作树 C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and，分支 moonlight-decoder-android，已从旧 1c697a8 快进到改名后 dev 419a941。主仓与 UI 工作树不修改。
先全文读主仓 control2/HANDOFF-20261201.md 第6节、CLOUD-ONLY.md 以及本任务，再检查源码并写实施计划（放自己的 scratch 或最终 SOURCES.md）。主代理将并行修后端 pin 和 workflow，之后集成你的独立提交。

最终要真实使用 Moonlight MediaCodecDecoderRenderer 与 MediaCodecHelper，移除 CodecDecoder.java、AvcAccessUnit.java、CodecSelector.java 自研状态机和 SPS patch。旧链路 46 AU / frames_decoded=0 /38 recovery，不能只修改指标或保留旧解码冒充接入。

## 上游与写权限
上游 C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/media-plan36/moonlight-android-b48494cb96bff23d8886c4775cc4f39a1075495d（旁边 tar.gz 和 moonlight-android.lock.json）。先校验 tar SHA256=92820032a6e59306018a30e5600cf6bde5d4ab8b528f396f4a741876a6d34e3d，vendored 源文件逐字节原样保留上游许可，写清来源和文件 hash。依赖 shim/胶水另写，禁止修改上游解码逻辑。
独占修改：本工作树 engine/client/android/**、androidApp/build.gradle.kts（只解码源集/依赖）、必要的 androidApp/src/main/res 中解码资源、tests/media/android-client/** 或实际对应 Android 解码测试目录。不要触碰 UI/MainActivity、Windows、.github/workflows、engine/media-client 或冻结 engine/native/include/oreach_media_v1.h。

## 接口约束
NativeBridge 保持 JNI 可见方法、sink ABI 和事件 5/6/8/9/10/11；真实统计与 needIdr 接通。原 native/decoder_jni.cpp/client_android.cpp/android_media.hpp sink 表保留薄适配。上游 renderer 按参数集/IDR buffer 单独提交，而 sink 提交整个 Annex-B AU；仅做适配层 NAL 切分，不重写 SPS/VUI。传递实际 frame/pts、Surface 生命周期、解码/显示计数和错误。解决上游 Activity、SurfaceHolder、jcodec 0.2.5、MoonBridge 常量、PreferenceConfiguration、BuildConfig、R.perf_overlay 和 Choreographer 依赖，尽量用薄而真实的兼容层。不得通过空成功回调伪造统计。

## 验证与交付
CLOUD-ONLY：严禁在本机运行 gradle/cmake/ninja/cargo/javac/adb/编译器、Sunshine/Moonlight 或媒体测试，严禁本机 runner。只可源码编辑、静态解析、Python 文件/hash/归档校验。必须写临时 Python 检查 vendored 字节一致、旧实现退出构建、JNI 方法与调用签名/统计路径等实际风险。运行测试只由主代理推 GitHub media-control2。不要调用子代理，不要向其他代理发消息。
修改前确认 diff 和 LF/CRLF，编辑 UTF-8/LF；不要 rm -rf、git clean/reset --hard，不碰无关改动。务实原则：只处理真实可发生且影响功能的问题，不过度防御。完成后提交到本独占分支（英文前缀+中文标题/详细正文），不推送；报告所有改动绝对路径、提交 SHA、验证结果、需要主代理接的 workflow/测试接口及已知问题。报告写主仓 control2/reports/225-moonlight-android.md。
