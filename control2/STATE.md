# 对照组恢复状态（2026-11-29）

## 绝对边界
- 只C:/Users/HEI/Desktop/MoFo-Remote(2)，不读写另一组；四仓dev2→main2，禁止main/dev/default变更。
- CLOUD-ONLY.md：本机禁止安装/启动/调试应用、Sunshine/Moonlight、模拟器/驱动/runner；所有编译/运行测试真正GitHub云端。只源码/静态/文件/hash/GitHub编排。
- 不联系运行代理、不改其独占范围；最终全文读报告后close再整合。不能rm -rf、不能输出secret。
- v0.1.0-control2.1 prerelease非latest；快照已推、main2保护、四草稿PR；尚无最终Release。

## 最新整合
- Ornova a4d54b7：标准QUIC/TLS1.3+PMTU，46260886154/46260889710三平台成功，依赖固定此rev。
- Oreach ac7ff00：正式74/75 Windows/Android FFI+平台、79 TS双方批准、80共享语义、core/ffi manifest+10TS云端用例；云端lock待回填。禁止本机cargo。
- Onexus 4d3333f：76标准TURN/注册表/TUI/WebUI/OpenAPI27操作，原23合同保留；新增锁刷新workflow，旧Cargo.lock待云端回填。
- 18beb5b修真实单端到期后丢弃DELETE终态的缓存问题；83124a9修原生编译/官方签名；92779a8/043db66副屏首跑。
- 46266005032：真实core9场景需下载结果确认；最终Clippy失败4项已ac7ff00修（try_update、两个别名、StartSpec Box）。
- 46265518812：Android双ABI native、host ABI、真实上游Opus1320/ENet900/1400/576成功；Windows官方/篡改/不信任签名三项回归成功；后续失败在MSYS许可证实体。Android client Go缺ts_omit_logtail已ac7ff00修。
- 46266005059副屏真实失败：helper缺objbase，driver CMake反斜杠，以及/kp证书非微软根；前两项主代理未提交改动已交84保留，策略由84核对。
- 80原型修复已回交，旧46259483299为21过10败；新待根提交云端。31测试/双平台47图，不减少门禁。
- 81独立云端真实音频环境已回交，根workflow/scripts/cloud_audio待提交后首跑。
- 根transport_delivery/test_delivery PMTU门禁56文件回归已过，待提交。

## 活跃任务（独占）
|任务|ID|范围|
|---|---|---|
|82正式媒体打包|01a22775-9e45-79c2-8d0f-eed7506a7e97|Oreach windows/android发布workflow、scripts/windows-*、scripts/release_media、desktopApp/build.gradle、tests/release_media|
|83MSYS许可|01a22783-80fb-7c61-a7a5-6a56d70718eb|scripts/media/windows_dependencies.py+windows_licenses.py、build测试、media/README|
|84副屏云端修复|01a22783-8263-7a51-94ee-f01de6fc65c2|virtual-display/**+专用workflow|
|85TS共享媒体UI|01a22790-41d9-7c40-9cec-70fea7d49c2f|app/commonMain/commonTest|
|86TS正式平台|01a22790-4087-7d93-bd80-114862c2ad3f|ffi assembly/android_assembly/trusted/lib、新tests；两平台src、tests/media/app|

72–81全部已全文读完关闭。此前51–71也已关闭。不要重复应用旧patch。

## 接下来
1. 云端锁刷新结果审查回填两个仓；类型/原生/原型失败逐项修复，不能本机编译。
2. 81根workflow首跑、80原型新云端验收；下载core9结果确认真通过，CLippy修后重跑。
3. 82–86最终交回再整合。TS UI/FFI互相报告接缝需主代理核对。
4. 剩余TURN客户端消费、API34+真实输入、真实默认音频、云端四方向30秒画面/声音/OS输入/重连/丢包、副屏接线、部署验收。
5. 最后独立审查/复现→修复→四仓dev2合main2→main2全绿+全部资产→三仓Release→四组下载→Python二次hash→最终表格；当前远未完成。

## 发布
artifacts/Chenova-Oreach-app、Chenova-Oreach-exe、Chenova-Onexus、Chenova-Ornova/<版本>/杂项/构建记录/交付报告。产物ignored，放Release。所有门禁绑定reviewed SHA/run/attempt/原始ZIP/Release/tag。Android签名私钥.local/control2-signing禁止读取输出，公开cert SHA256 b899ca78accd28bbc7f6881a334fe13157819b472802266cf59f43ee342354bd。
