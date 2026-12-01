# 348：Android 扫码手电筒与相册识别

日期：2026-12-02。执行者/独占 owner：当前会话 codex-30fafce3。依据持久化任务 348 与用户本轮直接实现授权；不派生或联系代理。

## 实施前方案与基线

- 父仓 HEAD：`e1ca10de5cacf753ea0fac9620ab0240ba5a1da2`。Oreach 当前 `dev`：`71a4df200c0598da40a419c9f1cc0418111d10b6`，源码工作区干净，`git diff --check` 通过。
- 指定工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-348-scan-tools`；分支 `codex/android-scan-tools`，从上述 Oreach dev 建立。
- 已完整读取 CLOUD-ONLY、288 扫码缺口、原型 `js/scan.js` 和 `css/scan.css`，以及 AndroidQrCamera、ScanPayload、ScanScreen、PhoneScanPage、MainActivity 和现有依赖。
- 已核对目标现存源码为索引/工作区 LF；`core.autocrlf=false`，无待处理 CRLF diff。新文件使用 UTF-8/LF。
- 现状：按钮只反馈不可用；Android 相机使用 JourneyApps 4.3.0，解析结果由 PhoneScanPage 经 parseScanServerCode → 预览 → 用户确认进入 AddServer。MainActivity 已有 PiP 与媒体生命周期。

## 独占写集

工作树内：

- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/scan/**`：相机、相机参数回读、扫码工具 owner、系统选图与图片识别。
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/MainActivity.kt`：仅在正式根外提供扫码工具组合局部，不改现有 PiP/媒体生命周期及挂载。
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/scan/ScanTools.kt`：小型工具合同与 LocalScanTools。
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/scan/ScanScreen.kt`：既有两按钮能力接线、实际状态语义，保留位置/尺寸/样式基础。
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/scan/**`：owner/驱动回读/图片解码及正式路径所需独立回归类。
- 必要时独立 `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/scan/**`。

父仓仅本报告。临时库 API 来源、Python 验证脚本与结果保存在 fastctx 会话 scratch，不污染工作树。PhoneScanPage、PhoneShell、phone/desktop/theme 视觉写集由 344 保留；不改权限、媒体 owner、Decoder、ABI、vendor、锁文件或 workflow。

## 实现步骤

1. 新增独立 LocalScanTools，由 MainActivity 在 PhoneApp 外提供 Android 能力；保持 ScanCameraContent 三参合同与 LocalScanCamera 原用法。相册识别回用当前 AndroidQrCamera 的 onResult/onError，继续原有真实解析和确认链。
2. 工具 owner 绑定当次扫描及相机预览代次。前台、选图、解码、关闭/重扫相互隔离；旧回调不能命中新页面。没有相机/权限时仍允许用户选取照片。
3. 手电筒只操作当前 BarcodeView 的 CameraInstance。复用库 setTorch 与串行 changeCameraParameters 回读硬件 flashMode/supportedFlashModes；不将库请求布尔值当作驱动成功。暂停/旋转/权限失效/关闭时关闭并释放旧相机，处理无闪光灯、启动失败与回读超时。
4. 使用系统单图 ActivityResult 合同，仅读取用户选择的 URI。在后台有界读取/缩放并处理 EXIF 方向，用已有 ZXing QR 解码；取消、无二维码、读取失败明确反馈，识别值不写日志或报告。选图/解码期间暂停相机，回到同一前台页面才交付结果并恢复。
5. 用临时 Python 文件/内存/静态脚本复现 owner 更替、取消和迟到回调，核对按钮能力与确认链/PiP 保持；补 Android instrumentation 类及云端运行要求。本机不运行 Android/ADB/应用/浏览器/媒体/Node/任何编译。
6. 审查最终 diff 与 LF/写集，精确路径 commit --only。交付 SHA、文件、库 API 依据和静态结果；云端 CI 接线与真实设备验证由主代理执行，不推送或 dispatch。

## 状态

实施前方案先于源码修改落盘。现已完成实现及本机允许的静态/模型验证，并按精确路径提交；指定工作树干净。云端编译与 Android 运行尚待主代理执行。


## 最终实现

- MainActivity 仅新增两行：创建 Android 扫码工具 owner，并在 PhoneApp 外提供 LocalScanTools。移除这两行后文件与基线逐字节一致，PiP、媒体窗口、权限与正式内容挂载全部保留。
- ScanScreen 保留按钮位置、尺寸、间距和基础样式；手电筒高亮/无障碍状态来自驱动回读，相册按钮调用系统单图入口。工具缺省为 null，其他平台沿用不可用反馈。
- AndroidQrCamera 在无摄像头/未获相机权限分支之前绑定扫描 session，使相册仍可使用。相机控制器随前台、选图、预览确认与页面释放开关，并在恢复时重新检查权限。
- 工具 owner 将系统选择请求、图片解码和待交付结果绑定到具体 ScanSession。关闭/重扫后取消解码、释放旧相机；旧选择请求保留原身份直到回调被消费，绝不把旧 URI 读入新页面。后台完成的结果等同一页面恢复前台才交付。
- 手电筒只操作当前 BarcodeView 的 CameraInstance。setTorch 后按同一库队列回读 supportedFlashModes/flashMode；不支持、驱动拒绝与 3 秒无回读都有明确结果。回调检查请求代次、相机身份与前台资格。暂停/旋转/关闭清除库保存的开灯请求并释放相机；无法回读时也关闭相机。
- 系统 PickVisualMedia(ImageOnly) 在支持的系统使用 Photo Picker，其他系统按 AndroidX 合同回退到系统单图选择。仅读所选 URI，不新增相册/存储权限，不持久化图片或 URI。
- 图片在 Dispatchers.IO 读取与解码，编码输入限 24 MiB，最长边按 2 的幂采样至最多 2048 像素；处理 EXIF 8 个方向、透明白底和反色 QR。取消、读失败、大图超限、无二维码、空内容分别反馈。位图最终回收，读取及像素处理检查协程取消。
- live camera 与相册识别均回用原有 onResult。owner 复用 parseScanServerCode 仅判断是否需要停止相机等待预览，真实解析/结果展示/用户确认仍由原样 PhoneScanPage 完成；不自动添加服务器或登录。

## 文件清单

以下路径均相对于指定 Oreach 工作树；本报告位于父仓。

| 文件 | 作用 |
|---|---|
| androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/MainActivity.kt | 两行能力 owner 提供 |
| androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/scan/AndroidQrCamera.kt | 当次扫描与相机/权限接线 |
| androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/scan/AndroidScanCamera.kt | 真实相机生命周期 |
| androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/scan/AndroidScanTorch.kt | 库队列驱动参数回读、失败与代次隔离 |
| androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/scan/AndroidScanTools.kt | 选图/解码/session owner |
| androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/scan/AndroidScanToolsProvider.kt | 系统单图选择与前台观察 |
| androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/scan/ScanImageDecoder.kt | 有界图片读取、方向修正、ZXing 解码 |
| app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/scan/ScanTools.kt | 独立小型平台合同 |
| app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/scan/ScanScreen.kt | 两按钮接线与工具状态 |
| androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/scan/AndroidScanToolsTest.kt | owner 顺序回归 |
| androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/scan/ScanImageDecoderTest.kt | Android 原生图片解码回归 |
| androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/scan/AndroidScanCameraTest.kt | 真实相机参数和关闭路径 |
| androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/scan/ScanToolsUserPathTest.kt | 正式 MainActivity / 系统 Photo Picker / 预览确认路径 |
| androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/scan/ScanTestFixtures.kt | 测试内生成公开虚构 QR |

## 库 API 依据

复用现有 `com.journeyapps:zxing-android-embedded:4.3.0` 及其 ZXing core、现有 Activity 1.13.0 与平台 API；依赖、清单、锁文件均未修改。已下载并逐段检查固定 v4.3.0 原始源码，保存在 scratch/journeyapps-4.3.0。

- [CameraPreview.java](https://github.com/journeyapps/zxing-android-embedded/blob/v4.3.0/zxing-android-embedded/src/com/journeyapps/barcodescanner/CameraPreview.java#L402-L424)：setTorch 只保存请求值并转发，不返回硬件完成；pause 关闭 CameraInstance，内部旋转也会 pause/resume，因此每次 previewStopped 必须清除请求值。
- [CameraInstance.java](https://github.com/journeyapps/zxing-android-embedded/blob/v4.3.0/zxing-android-embedded/src/com/journeyapps/barcodescanner/camera/CameraInstance.java#L137-L168)：setTorch、changeCameraParameters、close 都进入相机队列。
- [CameraManager.java](https://github.com/journeyapps/zxing-android-embedded/blob/v4.3.0/zxing-android-embedded/src/com/journeyapps/barcodescanner/camera/CameraManager.java#L453-L510)：setTorch 捕获 RuntimeException，不能把请求发出当成功；changeCameraParameters 先读取 camera.getParameters，再进入回调。本实现依据后续读取的 flashMode 回填，回调不修改参数。
- [CameraThread.java](https://github.com/journeyapps/zxing-android-embedded/blob/v4.3.0/zxing-android-embedded/src/com/journeyapps/barcodescanner/camera/CameraThread.java#L41-L45)：同一 Handler 按 enqueue 顺序执行设置与回读；关闭/新相机之间另有实例身份和代次检查。
- [Android Photo Picker](https://developer.android.com/training/data-storage/shared/photopicker)：使用现有 ActivityResultContracts.PickVisualMedia 的 ImageOnly 单图合同，无相册遍历权限。

## 本机已完成验证

- `git diff --check` 通过。14 个提交文件均 UTF-8/LF，无 BOM/CRLF；变更路径全部属于独占写集。原型只读。
- 临时脚本：[validate_scan_tools.py](<C:/Users/HEI/.fastctx/world/conversations/codex-30fafce3/scratch/validate_scan_tools.py>)。
- 结果与各源码 SHA-256：[scan-tools-static.json](<C:/Users/HEI/.fastctx/world/conversations/codex-30fafce3/scratch/scan-tools-static.json>)。
- Python 静态/内存模型共 76 项检查通过：包含 14 个 owner 场景（重复点击、取消前后台顺序、旧 picker 回调、旧解码/旧 dispose、待交付期间换页、无效 QR/读失败恢复等）、5 个手电筒回调模型场景及 4 组采样边界。
- Tree-sitter Kotlin 静态语法解析 17 个相关文件，语法错误为 0。解析器以预构建 Python wheel 解压到 scratch，仅执行语法解析；没有安装项目依赖、调用 Kotlin/Gradle/Node 或编译。
- 校验 MainActivity 除两行 provider 外完全等于基线；PhoneScanPage、PhoneShell、ScanPayload 三参合同、ScanResultSheet 和 ScanViewfinder 与基线逐字节一致；ScanScreen 原有 dp/sp 尺寸序列相同，按钮空平台回退仍存在。

这些是静态和 Python 模型证据，不能替代 Android 类型检查、系统选择器、相机驱动或真机运行结果。

## 云端验收交接

新增四个 instrumentation 测试类，共 21 个用例，包名均为 `io.github.chenming0v0.oreach.android.scan`：

| 测试类 | 用例数 | 执行环境与覆盖 |
|---|---:|---|
| AndroidScanToolsTest | 10 | Android 主线程与协程；mock 相机，验证生产 owner 身份、取消、迟到回调、前后台、失败和确认等待 |
| ScanImageDecoderTest | 7 | Android BitmapFactory/EXIF/ZXing；测试内生成正常/反色/透明/4096px QR，全部 EXIF 方向及非对称像素、损坏/空白图、读取上限和中途取消 |
| AndroidScanCameraTest | 3 | 真正云端摄像头与已授权 CAMERA；通过 JourneyApps 回读真实 flashMode、关闭旧 CameraInstance、恢复不重亮、拒权关闭及不存在的 camera id 失败 |
| ScanToolsUserPathTest | 1 | 干净、未登录、竖屏的 API 33+ AOSP 云端设备，Photo Picker 可用且相册只含测试导入图；操作正式我的页扫码入口、相册、系统取消/选择、重新扫描、添加服务器确认后进入地址/指纹编辑 |

构建前沿用现有云端生成的 UniFFI Kotlin 绑定及 `oreach_engine`、`oreach_android_host`、`oreach_android_media`、`oreach_media_client`、`oreach_tsnet` 对应 ABI 原生库。由主代理在真正云端编译 debug / androidTest 并按完整类名选择运行；不需要新增测试依赖或媒体夹具配置。

- 带闪光灯的云端真实 Android 设备运行 AndroidScanCameraTest 时必须传 `scanRequireTorch=true`。不带闪光灯的模拟器仅能覆盖不支持提示与相机生命周期，不能关闭真实开灯验收。
- ScanToolsUserPathTest 的 AOSP 选择器定位依赖 `icon_thumbnail` 资源；初始相册应只含该测试自行导入的单图。测试仅创建并删除自己的 MediaStore URI，不截图、不导出二维码。API <33 的系统选择合同回退路径另需云端补验。
- 系统实际撤销 CAMERA 会终止应用进程。组件测试模拟检测到撤权的路径；主代理还需在云端执行进程重建/恢复后原请求不投递新页面的系统级验证。
- 现有 `ScanPayloadTest` 与 Android PiP 回归应按主流水线要求保留；本次没有修改其实现或门槛。
- 本轮未编译、未运行 Android instrumentation、未本机启动应用/ADB/相机/浏览器、未推送或 dispatch。尚待主代理完成当前提交 SHA 的云端编译、上述 21 项执行、真实闪光灯验证及正式 UI 运行确认；代码/静态完成不代表真机通过。


## 提交与最终状态

- 分支：`codex/android-scan-tools`。
- 提交：`ddaa169e98781aabb404bbfa10e26d2fe6fd02e0`，标题 `feat: 接入 Android 扫码手电筒与相册识别`。
- 提交基线：`71a4df200c0598da40a419c9f1cc0418111d10b6`；使用 `git commit --only` 指定 14 个精确文件路径。
- 最终工作树 `git status --porcelain` 为空；提交内 14 个文件与验证 JSON 中 SHA-256 逐项匹配，索引/工作区内容一致，提交 diff 检查通过。
- 父仓仅本报告属于本任务写入；报告保留在父仓供主代理汇总，Oreach 主 checkout 未被本任务改写。
- 云端 CI 接线、编译、21 个 Android 测试与真实闪光灯/系统回退/撤权重建验收仍待主代理处理。没有推送、dispatch、代理派生或代理联系。
