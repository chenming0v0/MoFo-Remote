# 任务175：独立审查媒体许可 catalog/source archive锚定修复

## 被审实现

task165修复task163复现的catalog复制字节与SHA同步改写、归档`licenses/index.json`和source tree不一致仍可通过的问题。阅读task/report159/160/163/165；只读审查 `Chenova-Oreach/scripts/media/package_sources.py` 和 `tests/media/build/test_integration.py` task165差异，并运行其指定纯Python 7项或同等独立临时fixture。

确认catalog/index package集合、license、revision、精确license路径和SHA都绑定source lock及独立source archive字节；coverage 35包/74文件/20 NVIDIA原头；task163重算SHA负例以及三副本同步漂移负例确实从实际归档verifier拒绝；包生成在归档上传前调用验证；正例不误拒绝，缺失、重复、路径穿越和包错配现实路径覆盖。勿补SPDX到上游头，不改代码/lock/catalog/workflow。Python回放和读取报告为只读；报告 `control2/reports/175-review-media-license-archive-binding.md`。

## 共同约束

工作根仅 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，只dev2；禁止另一组和main/dev/main2写入。读PLAN、CLOUD-ONLY、STATE/TODO、本task及实现报告。先核对HEAD、已有差异和LF/CRLF。代理工作范围限定只读：只可新增本报告和本task指定的临时证据目录，严禁修改实现、workflow、测试源或git状态。不得commit/push/dispatch/联系/派生代理。所有shell通过fastctx run并以on hei1491开头。本机仅做Python/文本/归档/hash静态验证；禁止Cargo/Gradle/Kotlin/Wasm/应用/媒体/设备/驱动/Sunshine/Moonlight/ADB/AVD/runner。禁止rm -rf和输出secret。

要求给出具体文件、代码行、数据流或可复现输入作为证据，只报现实中会发生且影响验收的问题。临时Python回放不得包装成production测试。报告写准确SHA、静态/hosted证据区别、发现及对应修复建议；若没有现实问题明确说明。
