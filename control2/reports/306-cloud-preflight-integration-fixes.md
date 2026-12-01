# 306：新候选构建前检查已修复

根仓run46715251576 / b1e2848、Oreach来源run46715107408 / 96e7760均在构建前失败；主代理已按任务306先读日志/源码并核对LF后修复。

- Windows reorder六个GPL C++/header属于同一个GPL renderer测试目标，原声明准确；许可检查的精确文件映射遗漏六条路径。补齐角色登记，保持vendor/hash/原声明与同目录Python的AGPL规则，添加误标AGPL拒绝回归。
- 原型验证器要求新增PreviewFinalStateTest与PreviewObservationTest，但完整结果的Python XML夹具只含旧两类。补齐夹具，并分别验证漏掉任一新类都被拒绝。实际必需类门槛未修改。
- 本机仅执行纯Python文件/内存回归：SPDX覆盖30项通过，原型scripts全套39项通过，git diff --check通过。没有运行编译、应用、媒体或浏览器。
- 两仓修复分别限定路径提交并推dev；仍须新SHA的云端编译/真实平台/原型截图结果。上轮发生在构建之前，不能计为新的解码或视觉通过。
