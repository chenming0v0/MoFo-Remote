# 272：实际 Android 双端七场景失败修复

继续253/263上下文。读此文件及CLOUD-ONLY、253与263报告。主根C:/Users/HEI/Desktop/MoFo-Remote(2)，当前Oreach dev021fbf289b8d8b4f6c9a8aa0663c3f27aea1241e已含263、Windows门禁0c381f2与文案fedc01b。主代理尚未push，避免取消正在运行的旧媒体。你现有263已全文审阅并关闭后续接，不要重复实现它。

真实媒体run46660930296/attempt1，source71ee673701fd72922f9717b675285216ffd7ff57，android-host-pair job142704137812已failed，七场景均failed。Windows native、Sunshine、Android native client均success。Android精确artifact15498735543，media-android-host-pair-46660930296-1，129761379 bytes。主代理下载的job日志C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/272-android-host-pair-71.log，先读失败摘要2440行附近；细节在artifact。自行下载此最小必要包到自己scratch，核对run/SHA/hash及脱敏。不要下载GB原生产物。

独占可改：androidApp/src/debug、androidApp/src/androidTest、tests/media/app/android。不可改workflow、生产platform/MainActivity/common/domain/engine/backend/ABI/锁。先用253新增注册诊断与真实页面/失败instrumentation定位，必要看tar/XML/PNG/logcat。不机械延长超时、不自动反复注册刷绿、不放宽旧断言、不删除任何七轮或263第八轮。若根因确在生产范围，报告精确源码证据和最小补丁建议给主代理，先完成可在范围内安全做的部分。

先在任务书写方案、确认源码及LF/diff；仅必要真实问题修复，临时Python文件/内存/归档脚本复现校验。禁止本机gradle/cargo/java/node/npm/adb/模拟器/任何应用媒体。不得push/dispatch，不开代理、不联系在途代理。commit --only完整自己路径，报告control2/reports/272-android-pair-real-failures.md（含源文件hash、根因证据、未解决项及云端待验）；不得全量stage/clean/reset。最终交付后等待。


## 实施方案

已全文读取本任务、CLOUD-ONLY、253及263报告，核对当前Oreach dev为021fbf2，工作树和暂存区干净。独占目录40个文件均为LF，已记录基线SHA256。已核对GitHub指定artifact的run、attempt、source SHA、大小及服务端digest，下载仅指定Android双端包。

1. 下载后核验ZIP digest、内层SHA256SUMS、构建/运行来源和脱敏记录；按七轮整理host/client instrumentation、253 registration及account_ui、tar内状态/XML，必要读PNG与对应logcat。
2. 把实际失败阶段与失败SHA及当前源码对照，先用临时Python文件/归档/内存夹具复现。只修debug/androidTest/tests媒体脚本内有证据的阻塞；生产根因给主代理准确路径行号与最小建议。
3. 保留原注册30秒门槛、真实UI批准和全部媒体/输入/释放断言，保持旧七轮与263第八轮清单不变，不自动重试注册。
4. 定向验证修复前后、旧分支、证据脱敏及失败保留；记录源文件hash和静态验证范围，显式commit --only自己完整路径。本地提交后写272报告，列根因证据、未解决项及云端待验，交付后等待。

### 已确证问题对应实施细化

- 首轮系统无障碍采样把设备端缺失XML的cat错误文本交给XML解析。改为每次唯一采样文件、检查dump/cat及XML结果，记录采样诊断；暂时不可用时只在原30秒窗口内继续采样，最终仍检查真实服务已启用。
- 五轮客户端点击非clickable文字后未出现确认框，原代码以文字enabled代替Button可用性。测试统一定位最近实际可点击祖先，并检查沿途enabled，等待真实操作就绪；确认框只做有界等待，普通滚动查找加入总时限，失败及时保存当前窗口。保留真实查询、请求、二次确认及host批准。
- framework-stop注册轮只确证30秒全unauthorized与账号页unavailable，不能据此认定生产根因。debug实际EnginePort调用增加白名单阶段/结果/耗时诊断，记录账号验证、注册及相关控制面请求；不记录凭证、请求/响应原文和异常message，不额外发请求或重试注册。
- 静态夹具使用真实错误文件与mock adb，验证缺失/坏XML/旧采样、严格成功条件、disabled父按钮、有界等待和诊断脱敏；旧七轮、263第八轮、媒体断言及生产文件逐字节保持。
