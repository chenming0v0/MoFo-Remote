# 对照组恢复状态（2026-11-29）

## 绝对边界
- 工作根仅 C:/Users/HEI/Desktop/MoFo-Remote(2)，不读写另一组无(2)目录。
- 四仓独立Git，只dev2→main2；不动main/dev/默认分支。快照snapshot-control2-20261129已推，main2保护，草稿PR root#4、Ornova#3、Oreach#3、Onexus#4。
- CLOUD-ONLY.md：本机禁止安装、启动、运行、调试Sunshine/Moonlight/应用/模拟器/驱动/runner。所有应用与Rust/Go/Kotlin/TS/C++编译运行在真正云端；本机仅编辑、静态解析、格式、文件/hash/归档、GitHub编排。
- 不联系运行代理、不编辑其独占文件；最终报告全文读完后close再整合。不用rm -rf，不输出secret。

## 最新提交与证据
- Ornova f1ba4df：三平台CI46244469348/46244474076成功，标准QUIC/TLS1.3；73正在修真实媒体MTU，后续需新CI/消费者rev。
- Onexus b5cf51f：69媒体续租，CF46256197641/46256202628及Rust46256197620/46256202745全成功。D012/Issue#5已记录。76开始中继/部署扩展。
- Oreach cf07a07：a4863b7整合71共享media_session/94状态测试、56+68 Android原生构建/来源许可及MSYS调用修复；cf07a07排除Python缓存。新media run46258739678（a4863b7）已dispatch。
- 依赖锁来源46257180382，SHA256 a11a428e1fa11cf1d09076649dd609203e4736b75bd930f9034a09a7942e7952，267→286包，仅新增JNI依赖族，原有版本/checksum全部不变。正式build仍--locked。
- 六通道46253245668：QUIC7/7、Tailnet5/5含FIN，原始ZIP及内全文件hash通过，.local/control2-ci/transport-46253245668。不能算媒体画面成功。
- 65真实媒体控制4例3过1败：46255132519的control_plane_media.rs中撤销用例触发HTTP429；72独占相关范围，待完成后整合修复，不放宽生产限频。
- Windows WiX长许可路径已修；LGHT0311中文description改英文在20eeeee，最新云端待验。WindowsHTTPSfixture close_notify在b23aaa1，待云端Windows复验。
- Android67修Editable?和API24 getconf失败，源码待75装配后统一提交；68原生来源/双ABI构建已提交，仍待真实链接/运行。
- 原型70已完成并关闭，31组真实交互/双平台47截图与当前71共源接口核对；源码已静态通过，待根提交云端。旧17项3过14败不能当新证据。

## 活跃任务与独占
|任务|ID|独占|
|---|---|---|
|72 核心续租|01a22701-6338-74c2-919d-05a4d32668ce|core/control_plane、coordination、control_plane_media/support与续租测试、control_plane_e2e.py|
|73 标准MTU|01a2270a-d68a-7183-be03-0b3fc649e7d5|Ornova transport/media测试/spec；Oreach media-client、moonlight patch、协议测试/MTU传输、ffi assembly/route.rs|
|74 Windows共享媒体接管|01a2271b-7335-7641-8e9d-639a63851506|desktopApp src、ffi assembly(api/authorization/windows/mod与新文件，不动route/MTU)、trusted.rs、tests/media/app/windows|
|75 Android可信媒体接管|01a22721-c126-70e1-839d-2e7cd546e1d8|androidApp、ffi lib/platform/新android_assembly、tests/media/app/android、必要Android Java；不动assembly/core/锁|
|76 标准中继/部署|01a22724-e0a9-7ea1-b5ca-e4094a5a02ca|Chenova-Onexus全仓、report76|
|77 虚拟显示器|01a22724-e294-7861-b134-ec8144f3020d|Oreach virtual-display、新专用workflow、report77|

已全文读完关闭：51/54/55/56/57/58/59/60/61/63/64/65/66/67/68/69/70/71及更早轮次。不得重复应用58 integration/transport patch，已在3594987/94520f7整合。

## 主代理工作
1. 提交70原型与根gitlink，云端Wasm/31交互与94状态测试；维护证据与发布脚本。
2. 73/74/75完成后一起整合FFI及正式平台，避免提前提交其他任务未完成文件。新的manifest由主代理统一、云端lock刷新；所有依赖精确rev。
3. 72完成后接D012并跑超120秒真实双端续租/撤销；处理HTTP429夹具实际问题，保留生产限频。
4. 68原生云端实际编译/签名/AVD失败逐个定位修复；最终把所有媒体DSO/Sunshine/tsnet/许可源码装进发行包。
5. 仍需TS媒体批准/租约/控制流、四方向30秒图像/声音/OS输入/重连/1%丢包、云端交互桌面资源、手机副屏整合、中继端消费、真实部署。
6. 最后独立审查代理+复现脚本→修复→四仓dev2 PR合main2→main2全部CI+完整资产→三仓Release→四组下载→Python二次hash→最终表格。尚无最终Release，不能标记完成。

## 发布约束
- v0.1.0-control2.1，prerelease、非latest。
- artifacts/Chenova-Oreach-app、Chenova-Oreach-exe、Chenova-Onexus、Chenova-Ornova各版本/杂项/构建记录/交付报告；本地ignored，云端Release。
- 已有13固定workflow、20资产角色、54交付回归；transport_delivery对两真实包通过。媒体/原型/TS/副屏角色仍需补齐。
- 冻结外部plan、reviewed main2 SHA、run_attempt、原始ZIP/Release hash与tag关联，approved=false示例不冒充审批。
- Android固定签名secrets已配置，私钥.local/control2-signing禁止读出。公开证书SHA256 b899ca78accd28bbc7f6881a334fe13157819b472802266cf59f43ee342354bd。
