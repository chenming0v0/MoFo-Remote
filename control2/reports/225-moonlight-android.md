# 225：Android Moonlight 上游解码替换报告

## 交付状态

- 独占工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and`。
- 分支：`moonlight-decoder-android`，基线 `419a9416c8fc5420a78eb85eb3a96e105a06c89d`。
- 已提交：`47abfa4856150103b7866fc16436d262d4b2a7de`，`feat: 接入固定上游 Moonlight Android 解码器`。
- 提交后工作树干净，未推送；本报告按任务要求写入主仓，未纳入子仓提交。
- 全文阅读任务225、CLOUD-ONLY与HANDOFF（含第6节），检查干净diff和LF后写方案，再实施。
- 全部shell经fastctx `on hei1491`。没有调用其他代理，也没有向其他代理发消息。
- 本机只进行了源码/文档编辑、Git操作、Python文件/hash/归档/语法静态校验；没有运行gradle、cmake、ninja、cargo、javac、adb、编译器、媒体或本机runner。

## 实际变更

生产链路：`NativeBridge → MoonlightDecoder → MoonlightRenderer（继承固定上游MediaCodecDecoderRenderer） → MediaCodec`。
Helper负责默认选码和低延迟设备策略。原`CodecDecoder.java`、`AvcAccessUnit.java`、`CodecSelector.java`已删除。

上游固定revision `b48494cb96bff23d8886c4775cc4f39a1075495d`；归档SHA256
`92820032a6e59306018a30e5600cf6bde5d4ab8b528f396f4a741876a6d34e3d`。
8份vendor文件（含LICENSE）从归档按字节复制，工作区、暂存区及最终提交均核对一致。
manifest逐文件hash及来源保存在`engine/client/android/vendor/moonlight-android/manifest.json`。
上游原有尾随空白保留；vendor子目录.gitattributes禁用行尾转换，其他新文件UTF-8/LF。

适配只做Annex-B NAL分类：分别提交SPS/PPS，其余NAL含多slice合为一次PICDATA；不改写payload或SPS/VUI。
JCodec使用实际Maven依赖`org.jcodec:jcodec:0.2.5`。SPS处理、配置、输入输出及恢复都执行原上游代码。

JNI构造器和原有可见方法签名未变，17个描述符已核对。能力查询转到保留的NativeBridge静态方法；
`native/client_android.cpp`、`native/android_media.hpp`的sink表保持原样。
冻结`engine/native/include/oreach_media_v1.h`、`engine/media-client`、Windows、工作流、MainActivity/UI及音频源码未修改。

Context由解码模块Provider在主线程初始化；Gradle挂接debug/release清单源集，debug保留现有两个云端测试Activity。
Activity适配委托真实application服务，SurfaceHolder借用registry Surface。上游使用低延迟帧调度，
Choreographer代码原样保留但不启用balanced模式。stop先取消上游阻塞输入，detach/cleanup等待输出和回调退出。

## 统计与必要接入条件

- 事件5：真实呈现确认该frame已解码后发出，携带原始64位frame/PTS；上游没有公开逐帧dequeue扩展点，
  已解码但未呈现的丢帧不产生事件5。
- 事件6/frames_presented：真实OnFrameRenderedListener，原始PTS和Android呈现时钟。
- 事件8/frames_decoded：上游numFramesOut，包含输出循环丢弃的已解码帧；与已确认呈现计数取大值，
  避免跨线程采样暂时落后。submit成功不计完成。
- 事件9/10/11：实际错误、Surface失效、上游DR_NEED_IDR或无效AU，保持冻结编号。
- 原frame/PTS保存在票据中；上游receive/enqueue延迟使用本地uptime，因为保持不变的Java提交签名尚未传递ABI已有的收包时钟。
- codec/PTS/输出计数/恢复锁等8个上游私有字段集中在MoonlightAccess，必须保留`moonlight-rules.pro`。
  升级vendor revision时需要重新审查这些字段，不能只更新hash。
- 显式forced_codec经存在性/尺寸检查后，临时使用Helper既有preferredDecoders入口并还原，支持原云端模拟器诊断。
- 变体manifest改由解码模块维护；若主代理后续给原debug manifest加Activity，须同步模块清单，静态检查会报遗漏。

## 本机静态验证结果

| 校验 | 结果 |
|---|---|
| 固定tar SHA256、8份vendor文件与归档/暂存区/提交字节一致 | 通过 |
| check_sources.py：51文件语法、17 JNI描述符、3冻结ABI入口 | 通过 |
| check_moonlight.py：源集、JCodec、Provider、资源、8反射字段/R8、真实事件/needIdr接线 | 通过 |
| 生产AnnexBUnits.java语法树的Python文件夹具：9组有效/无效输入 | 通过 |
| 临时225-review.py：23份Java/Gradle语法树、锁顺序、Context委托、forced codec/失败清理 | 通过 |
| 20份受保护文件与基线HEAD hash一致 | 通过 |
| 39变更路径授权范围、git diff --check、非vendor UTF-8/LF/无BOM | 通过 |

Annex-B夹具直接解释生产源码有限语法树进行字节切片，不运行Java或媒体；覆盖混合3/4字节起始码、多slice、
SEI/AUD、转义字节、前后零字节、无起始码、缺NAL头、禁止位和无图像slice。
静态校验不能确认Android类型链接、Provider实际装载、R8或设备MediaCodec运行，真正验证留给主代理GitHub Actions。
可复现证据：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/tests/media/android-client/static-validation.json`。

## 主代理云端接入要求

1. 集成本提交`47abfa4856150103b7866fc16436d262d4b2a7de`（本分支基于已改名dev），由主代理推送并触发GitHub `media-control2`。
   本任务未改workflow；如主代理改了同一Gradle源集块，保留本提交java/compat/vendor、JCodec、manifest及R8四组接线。
2. 云端静态步骤执行：

```bash
python -B tests/media/android-client/check_sources.py --dependency-path <预编译Python依赖目录>
python -B tests/media/android-client/check_moonlight.py --dependency-path <预编译Python依赖目录> \
  --archive <固定Moonlight归档> --output <证据目录>/225-moonlight-static.json
```

依赖tree-sitter、tree-sitter-java/kotlin/cpp/rust。`--archive`可省略时只验vendor manifest hash；源码归档交付仍须验tar SHA256。

3. GitHub hosted编译x86_64 debug/androidTest及arm64 release/R8。检查merged manifest含
   `DecoderInitializationProvider`，debug仍含CloudMediaRouteActivity与CloudMediaFixtureActivity；确认R8不移除反射字段。
4. 运行现有AndroidMediaSinkTest和ClientInputMapperTest，保留原阈值：≥60次真实呈现、两个不同PixelCopy图像、
   AudioTrack播放头≥48000帧、坏AU→needIdr→IDR恢复、Surface销毁后无新呈现、第二连接、错误codec清理后重连。
   日志应出现上游`Selected AVC decoder`/`Configuring with format`。显式软件decoder继续使用原MEDIA_CODEC参数。
5. 实际Sunshine→Android及Android host→Android链路确认frames_decoded/frames_presented均大于0，
   旧38次recovery风暴与`getVuiParams/CORRUPTED`消失；保存decoder_name、原始frame/PTS、logcat、截图和sink JSON。
   事件5数量与事件8输出总数的差别按上面统计语义验收，不能用submit数量替代。
6. 真机硬件/120fps需要真正云端设备证据。源码资产/SBOM收录固定Moonlight归档与LICENSE、manifest、JCodec BSD许可及Opus许可。

当前没有本提交的云端构建或媒体运行结果。主要待验点是Provider/Activity适配、R8反射、codec恢复后的监听器重装与真实设备呈现；
未把静态通过写成编译或解码成功。性能浮层关闭，RTT入口未接入且明确抛错；低延迟模式不提供balanced Choreographer节拍。

## 本提交所有修改绝对路径

共39项，A新增、M修改、D删除；SHA256为新文件内容，D项为删除前内容。提交SHA统一为`47abfa4856150103b7866fc16436d262d4b2a7de`。

| 状态 | 绝对路径 | SHA256 |
|---|---|---|
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/androidApp/build.gradle.kts` | `c5446b54680ff3c5ce4dce451a184694fe0655f22193aaa02c7d0b6350299e5f` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/androidApp/src/main/res/values/moonlight_decoder.xml` | `e66b97133f5862b438ebe7dc71545f6ebe6ebc823f57fb3dd44b2300b1f611dd` |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/SOURCES.md` | `28aa929dec4781c030aba5f385129254ce76185c9668bc5eb0661a776f589556` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/compat/com/limelight/BuildConfig.java` | `c7de9ce6fcaf8d481ebee4df34728b894be30802e3d07f96c6e074680108d540` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/compat/com/limelight/R.java` | `08107db3a1bce87ee05f0a2a3ea70427e2e7a997536628611f975f53f2135c4d` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/compat/com/limelight/nvstream/jni/MoonBridge.java` | `839825af445bf071c8fb61fdd4c0d29fc1d66b6a776a6700c6b64a34f057e232` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/compat/com/limelight/preferences/PreferenceConfiguration.java` | `641090027c95e957b30b1e0b87f212f6d8c2ee5f966e0d1fec071ced8806fc40` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/java/io/github/chenming0v0/oreach/media/client/AnnexBUnits.java` | `273b0addb86c26f13adab87fb2c4f531cdf554f8cd3f58d94b01894cbd785f34` |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/java/io/github/chenming0v0/oreach/media/client/AvcAccessUnit.java` | `c8ebda7a2d15dc815272c2edf3971207d33e3803660e7eea5adb3ed3974b1325` |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/java/io/github/chenming0v0/oreach/media/client/CodecDecoder.java` | `b47192f3b207375e989b3502186846e3909d3016fc912d27dae2924c946785d8` |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/java/io/github/chenming0v0/oreach/media/client/CodecSelector.java` | `83d50352b625a49579d2de549dc1861f608431147d36b397ba6fa2929a48faa3` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/java/io/github/chenming0v0/oreach/media/client/DecoderEnvironment.java` | `35e9441a15fc58dffac2137b8e9e85cd41ee4cecc65ed067bb9c8aa8d36a8a38` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/java/io/github/chenming0v0/oreach/media/client/DecoderInitializationProvider.java` | `9d57aa18170d8d3df8d4ee07d4b03d0c8fc4ef744ef1b159b59faf05917c7936` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/java/io/github/chenming0v0/oreach/media/client/DecoderPlatform.java` | `1e70cbd3e040c88fa3e2bddc364246aa4f1e9794dd9d090da2b305d0320aab68` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/java/io/github/chenming0v0/oreach/media/client/MoonlightAccess.java` | `3d4364c9960a8d4713aa70c48625ceff65c146ac3bc96ce84d452317380e1654` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/java/io/github/chenming0v0/oreach/media/client/MoonlightCapabilities.java` | `41ace3ff01b7bdc3db718784d6fc07bfb27b269ab782ed96b8890656ccb438d3` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/java/io/github/chenming0v0/oreach/media/client/MoonlightDecoder.java` | `053be2d6b32ac7241fe2eebb765bd411d99b41ca032875df33a90a4c9029fce2` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/java/io/github/chenming0v0/oreach/media/client/MoonlightRenderer.java` | `e455fdb1fcd76f9cfdf099c254e4457fd634bcce510709346c3510fc55792676` |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/java/io/github/chenming0v0/oreach/media/client/NativeBridge.java` | `ce5b63e3a1eae87172ec7b805083a21419651964a9bd84817694fa7a3e6f52b0` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/manifests/debug/AndroidManifest.xml` | `8a4137423af6389c224e601170ffd9ad718b624ca3ec705d1ac0ec4d0a61b769` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/manifests/release/AndroidManifest.xml` | `7491a2d158a98a8b466b90b2d6ec464da2a0cd32bd095a3580379a428d0ba28b` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/moonlight-rules.pro` | `78760d25af40afe53ce772a96b412d8609fbc995b8ab13bba3cdfdab0b9ae8a5` |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/native/decoder_jni.cpp` | `b5f0d7ffd6919239eaf9d9c5e5a4dec53f6a95bcf0a1a23d3e7633ec47a54461` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/vendor/moonlight-android/.gitattributes` | `6e9152dd4d2881596e9bf295d84a45502b54cb34a791c2d939ec4b8daeba85b2` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/vendor/moonlight-android/LICENSE.txt` | `8ceb4b9ee5adedde47b31e975c1d90c73ad27b6b165a1dcd80c7c545eb65b903` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/vendor/moonlight-android/app/src/main/java/com/limelight/LimeLog.java` | `29eb49ca6b8590b2867f7f2cb115b83f3f4f07fd73b2116ed0af1342a8a81517` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/vendor/moonlight-android/app/src/main/java/com/limelight/binding/video/CrashListener.java` | `0d481f883cc81af28323ea9877b715887ebe6960ccbfa70cbea94e636b53ba55` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/vendor/moonlight-android/app/src/main/java/com/limelight/binding/video/MediaCodecDecoderRenderer.java` | `7d005fa96389fd26af1849f6b424bdef8b2c15b4f75f69fde7a220f312442f53` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/vendor/moonlight-android/app/src/main/java/com/limelight/binding/video/MediaCodecHelper.java` | `bbc8966f03664cc451b533749cf7f42f6c03eaa16c71dad408beac2cc9da20ae` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/vendor/moonlight-android/app/src/main/java/com/limelight/binding/video/PerfOverlayListener.java` | `3faa2a8c1229cf220623371b34332c9d8516342d35a9f366de496cbc25bdde74` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/vendor/moonlight-android/app/src/main/java/com/limelight/binding/video/VideoStats.java` | `ec42feb00d4f4341ccd6b06ed3c10eef0e4095ad60137b6e39df6a97da7a8dae` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/vendor/moonlight-android/app/src/main/java/com/limelight/nvstream/av/video/VideoDecoderRenderer.java` | `7d38896f16a35f76d30658835e24fc7eb9d3b285e759b4c456ad781673ab00d5` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/engine/client/android/vendor/moonlight-android/manifest.json` | `c03f02df2e351c90cd403694e6cc77a633cb1ac7894cf6b808eae22923b25c6d` |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/tests/media/android-client/README.md` | `5b07d243ebcc30807d0c2964c0686dab37d973f193fc39d18d7a7757da098a42` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/tests/media/android-client/annexb-fixtures.json` | `ef7813050996df779572e30b30baf605d03d3d45648a81587d8dca632293c297` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/tests/media/android-client/annexb_source_fixture.py` | `e32a62c05a952e06eff0c436a9bd69ba7a8c678618eb8fdd9eb94f25ca693736` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/tests/media/android-client/check_moonlight.py` | `c008c92299b3c98936a6df446dc6472f2d639ca2accdc13d72796c1e21143a69` |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/tests/media/android-client/check_sources.py` | `cc939cb644fc11ed5632a7cf9efb026275602d3b884e3d7cc5992583f7fed579` |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/and/tests/media/android-client/static-validation.json` | `f72a30f35167892f432c3e12f23c11c63c14f21910810dd1e6123d5ce2833b55` |

## 额外交付路径

- 本报告：`C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/225-moonlight-android.md`（主仓未提交）。
- 修改前方案：`C:/Users/HEI/.fastctx/world/conversations/codex-aab900be/scratch/225-plan.md`。
- 临时复核脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-aab900be/scratch/225-review.py`。
- 临时复核输出：`C:/Users/HEI/.fastctx/world/conversations/codex-aab900be/scratch/225-review.json`。
- 静态接线输出：`C:/Users/HEI/.fastctx/world/conversations/codex-aab900be/scratch/225-moonlight-static.json`。
- 提交正文：`C:/Users/HEI/.fastctx/world/conversations/codex-aab900be/scratch/225-commit.txt`。
