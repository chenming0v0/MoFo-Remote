# 开发恢复状态（当前进度见文末 2026-12-01 第三轮接手）

## 绝对边界
- 开发目录 C:/Users/HEI/Desktop/MoFo-Remote(2)；用户授权只读 C:/Users/HEI/Desktop/MoFo-Remote(3) 高保真原型。四仓 dev → main，main 为默认且受保护；poor-dev / poor-main、对照组标签及 Release 原样保留。
- CLOUD-ONLY.md：本机禁止安装/启动/调试应用、Sunshine/Moonlight、模拟器/驱动/runner；所有编译/运行测试真正GitHub云端。只源码/静态/文件/hash/GitHub编排。
- 不联系运行代理、不改其独占范围；最终全文读报告后close再整合。不能rm -rf、不能输出secret。
- v0.1.0-control2.1 prerelease 非 latest；四仓恢复快照已推，main 保护已复核；四个 dev → main 草稿 PR 已重建：主仓#9、Oreach#8、Onexus#8、Ornova#10，尚无最终 Release。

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

## 历史活跃任务记录（2026-11-29，现状以文末更新为准）
|任务|ID|范围|
|---|---|---|
|82正式媒体打包|01a22775-9e45-79c2-8d0f-eed7506a7e97|Oreach windows/android发布workflow、scripts/windows-*、scripts/release_media、desktopApp/build.gradle、tests/release_media|
|83MSYS许可|01a22783-80fb-7c61-a7a5-6a56d70718eb|scripts/media/windows_dependencies.py+windows_licenses.py、build测试、media/README|
|84副屏云端修复|01a22783-8263-7a51-94ee-f01de6fc65c2|virtual-display/**+专用workflow|
|85TS共享媒体UI|01a22790-41d9-7c40-9cec-70fea7d49c2f|app/commonMain/commonTest|
|86TS正式平台|01a22790-4087-7d93-bd80-114862c2ad3f|ffi assembly/android_assembly/trusted/lib、新tests；两平台src、tests/media/app|

72–81全部已全文读完关闭。此前51–71也已关闭。不要重复应用旧patch。

## 历史计划（2026-11-29，现状以文末更新为准）
1. 云端锁刷新结果审查回填两个仓；类型/原生/原型失败逐项修复，不能本机编译。
2. 81根workflow首跑、80原型新云端验收；下载core9结果确认真通过，CLippy修后重跑。
3. 82–86最终交回再整合。TS UI/FFI互相报告接缝需主代理核对。
4. 剩余TURN客户端消费、API34+真实输入、真实默认音频、云端四方向30秒画面/声音/OS输入/重连/丢包、副屏接线、部署验收。
5. 最后独立审查/复现→修复→四仓dev2合main2→main2全绿+全部资产→三仓Release→四组下载→Python二次hash→最终表格；当前远未完成。

## 发布
artifacts/Chenova-Oreach-app、Chenova-Oreach-exe、Chenova-Onexus、Chenova-Ornova/<版本>/杂项/构建记录/交付报告。产物ignored，放Release。所有门禁绑定reviewed SHA/run/attempt/原始ZIP/Release/tag。Android签名私钥.local/control2-signing禁止读取输出，公开cert SHA256 b899ca78accd28bbc7f6881a334fe13157819b472802266cf59f43ee342354bd。

## 历史接手波次（2026-11-30；旧分支名以 D024 取代）

### 工作边界与 GitHub 基线
- 本轮仅操作 `C:/Users/HEI/Desktop/MoFo-Remote(2)`；四仓都在 `dev2`，各自 PR 目标是 `main2`。没有切换或写入 `main`、`dev`、`main2`，未提交或推送。
- 已提交/远端 `dev2` 旧 SHA：MoFo-Remote `533298ced50a94267721b7778c356dddde1c0189`；Oreach `7e098535ca24a7b35610494f42b936c0c611a193`；Onexus `97058ed969eab0efbcc10774d03eb8497d57fac6`；Ornova `959f725ab9547e41a704ad4ebacf94ab6ae60847`。当前未提交树的所有本地修复都必须在产生新 SHA 后重新跑 hosted CI，不能引用旧 SHA run作验收。
- `artifacts/` 只有 `Chenova-Oreach-app`、`Chenova-Oreach-exe`、`Chenova-Onexus`、`Chenova-Ornova` 四个空归档目录；四仓 `v0.1.0-control2.1` Release 尚不存在。没有产物、哈希交付或正式 Release可验。
- 主 PR branch protection 为 strict，唯一必需 check `branch-policy`。最终仅接受各自 `dev2 → main2`；branch-policy及全部 required CI、资产校验通过后再合入和发 prerelease。
- 不在本机运行项目构建、测试、应用、Sunshine/Moonlight、模拟器、驱动、媒体或 runner；这些必须 GitHub-hosted。允许静态、纯 Python fixture、Git/GitHub编排。禁止 `rm -rf` 和任何 secret 输出。

### 本轮已完成的本地接手工作
- 任务144（Kuhn）：修正 TURN QUIC session evidence 漏验，Rust test、runner、最终 gate 现在要求精确应用层 DATAGRAM `1414` 收达、`1415` 拒绝；真实 adapter 外层 UDP 长度独立要求双向 `RecvMeta.len=1452` 与 `try_send(1453)=InvalidInput`。静态正负 fixture 通过；hosted待新 SHA。
- 任务145（Wegener）：修正 `verify_delivery.py` 对根外原始证据树不拒绝计划外文件/空目录。`test_delivery.py` 71/71、`test_verify_artifacts.py` 25/25；实际空 artifacts 按预期不通过。
- 任务146（Turing）：修正 `removeSelected()` lazy coroutine 启动前取消会漏本地 profile 清理的竞态，改 `CoroutineStart.UNDISPATCHED`，新增立即取消 commonTest。身份优先级、加密 SecretStore与清理源码复核完；commonTest/hosted待验。
- 任务147（Pauli）：预览/凭据脱敏独立审查，QA Python回归6/6。发现3份共源摘要失配和官方线路双平台正向选线缺用例，交任务153。Wasm/Playwright hosted待新 SHA。
- 任务148（Banach）：只读映射四仓旧 SHA 失败 job/log、PR/branch protection与本地差异，报告148完成。指出Ornova先跑、之后Oreach/Onexus固定新revision并hosted lock-refresh。后续Windows2022/2025 device对照实测均因runner `testsigning Yes` 在preflight安全拒绝；官方签名driver已核验、无需额外signed-helper输入，修正见report148补充。
- 任务149（Russell）：修复 Android API34输入映射必须等待系统 `onCapturedContentResize` 正尺寸确认；权限拒绝 fixture 等系统撤权完成。91源码/74语法树静态检查通过；设备/cloud未验。`media-control2.yml` 当前只运行单设备client测试，host双设备系统流程从未接入，交任务154。
- 任务150（Laplace）：修正 Windows active media 阶段虚拟显示 helper 可能被取消过早断开，保留媒体停止/join/route shutdown后再恢复拓扑；静态生命周期检查通过，媒体/设备待 hosted。
- 任务151（Ptolemy）：核实 Onexus旧 run Linux/Windows 都在 Rustfmt 失败；现有工作树含格式修复。新的 lock 阻塞为 Cargo.toml pin Ornova `959f725…`、Cargo.lock仍 `acd6a02…`；需新 SHA hosted lock-refresh审核后回填，再跑完整CI。
- 任务142：SPDX scanner 修复后498文件覆盖，fixture14/14；真实 hosted待新 SHA。任务143：敏感 Playwright 输入关闭 auto trace/video/failure screenshot，深度ZIP Auth Key扫描；fixture6/6，hosted待新 SHA。

任务与报告均在 `control2/tasks/`、`control2/reports/` 按编号保存；重要进展已评论在根Issue #2/#5、Oreach #4/#7、Onexus #1、Ornova #6。

### 当前代理与复审波次
- 任务152（Avicenna）本地复核完成：固定Sunshine GPL patch的source-lock角色/target/license和SPDX hash同步错标AGPL仍可通过scanner，已固定绑定；15/15 fixture、4/4归档合同和1/1 catalog通过，hosted待新SHA。
- 任务153（Beauvoir）本地实现完成：45份commonMain合同同步；双视口官方线路Canvas点击与同route_id拨号回归，43/42交互、8几何、58张/平台截图；preflight/verify合同与Python7/7通过，hosted待新SHA。
- 任务154（Arendt）本地实现完成：Android API34双AVD真实host媒体系统场景接入最终gate、失败时仍留双端日志/录像/证据；静态验证通过。但原计划要求仓库URL/账号/PIN四项配置，当前repo没有这些变量，未运行hosted。
- 任务162（Meitner）：评估并实现GitHub runner临时启动固定SHA真实Onexus HTTPS服务，用run内随机账号和TLS精确pin替代持久Secrets，不使用mock，运行后清理；不覆盖CF公益端点/公网TURN验收。
- 任务161（Aquinas）本地修复完成：logout逐键尽力清理，单键失败仍失效内存身份/增加密码revision并保留本地io+远端timeout诊断；新增删除故障commonTest。限定静态19/19通过，Kotlin/commonTest待新SHA。
- 任务164完成：commonMain 45项逐项一致，仅task161的AccountStore SHA相对task153变化；聚合SHA=`1bf791b4de873a2ca276e765ce127888b0a026a18b3dfdbd1fefe26496fcf980`。preflight/verify合同、QA7/7通过；clean-source因root Oreach gitlink旧SHA而停，提交子仓后需更新gitlink再hosting验。
- 任务155（Nash）：虚拟显示设备runner策略调查；两种公开Windows镜像都报告`testsigning Yes`，只可保持安全拒绝并寻找合规云端runner。
- 任务156（Confucius）只读独立复审完成：TURN应用层1414/1415与adapter层1452/1453、Coturn日志脱敏及final gate正反fixture均通过，无可复现新问题；hosted待新SHA。
- 任务157（Bernoulli）只读独立复审完成：delivery 71/71、artifact checker 25/25，collector两层正例和计划外文件/目录/额外Release/junction负例通过；真实Release未生成。
- 任务158（Lagrange）：Oreach身份优先级、SecretStore、profile撤销/取消清理只读独立复审。
- 任务159（Zeno）只读独立复审完成：GPL patch角色固定绑定无误；发现catalog字段未与source lock交叉校验的P2，交任务160。
- 任务160（Newton）实现完成：catalog与source lock的35包id/license/revision、74文件license_files路径/hash、20个NVIDIA许可头及lock驱动归档index精确核验；定向fixture4/4通过，hosted待新SHA。
- 任务163（Bohr）：独立只读复审task160错标重封绕过及catalog/source lock归档路径完整性。
- 任务189只读复审task108完成：run `46363099032` 的 `windows-sunshine` 在官方签名/`TRUST_FULLY` 后由旧 SHA 复现 gettext `.tar.lz` 误拒绝；当前 diff 的真实配方与 hash 正例通过，但缺实体加 `.py` 可绕过配方及包版本检查（P2）。真实 `prepare_packages` 文件/控制流接缝 8/8 纯 Python 场景通过；报告已写，待补强负例和新 SHA Windows hosted 验收。

### 下一步依赖顺序
1. 收齐152–154并审阅代理报告/diff；按准确报告更新TODO、Issue和本状态文件。之后对144–146、149–153分仓独立复审并修复实际问题。
2. Ornova实现合入 `dev2` 新 SHA后先跑 `protocol-control2.yml`，要求所有 format/test/clippy/build、真实 coturn九场景、socket边界、脱敏和最终gate成功。
3. 将已通过的Ornova新SHA同步到Oreach/Onexus manifest与 transport pin；分别在各自新SHA上跑 `lock-refresh-control2.yml`，审核run/attempt/lock diff后回填 Cargo.lock，再跑Oreach Engine/transport/media/shared-ui及Onexus Rust/CF全部CI。
4. Oreach完成后把最终提交SHA更新到根仓gitlink；合入预览/交付合同后跑 root `prototype-control2.yml` 与 `control2.yml`。核对45项源hash、41+交互、40 Canvas、8几何、两平台各57截图、QA凭据脱敏和两个delivery checker。
5. 完成独立审查与真实功能缺口：Android双端host媒体、Windows声音/画面/OS输入、签名虚拟显示驱动与拓扑恢复、TS双方完整媒体、默认TURN/注册表部署等；没有证据的功能保持未通过并继续派修复代理。
6. 四仓各自 `dev2 → main2` PR required checks全绿后才合并；更新固定20角色交付计划。创建三仓 prerelease，下载四类资产到对应 `artifacts/<组件>/<版本>/`，保存构建记录/报告；运行 collector 与两个 Python checker、二次SHA256核验并最终报告。

### 当前阻断状态
- 尚无包含当前工作树修复的新SHA、hosted运行、正式Release、真实资产或本地 artifacts 版本目录。不得宣称项目、平台媒体、预览、TURN或交付闭环完成。
- Oreach和Onexus仍pin Ornova旧提交且Cargo.lock不一致；需先Ornova成功再lock-refresh。
- Oreach Android双端host系统测试尚无CI job（任务154中）。虚拟显示已对 Windows 2022 run 46342727765 与 Windows 2025 run 46343500409 显式启用真实device job：两类runner的 `boot-policy.log` 都是 `testsigning Yes`，安全preflight拒绝安装；helper/driver构建及官方CAT/DLL签名与catalog成员核验通过，实际驱动安装、屏幕像素和拓扑恢复未发生。任务155调查合规云端设备，不放宽策略。
- 用户凭据/运行runner资源不应暴露到日志；如目标 hosted 环境不能执行真实测试，要记录具体外部能力阻断并继续完成其它可行工作。

## 新代理接手波次（客户端日期 2026-11-29）

- 用户继续授权发新代理接手旧工作；162尚在进行，不打扰其独占文件。165修许可归档catalog/index字节绑定；166复审logout；167后端CI准备；168客户端CI/打包准备；169合规Windows云端设备路径；170共源原型需求核对。所有派发内容持久化tasks，代理只改独占范围。
- 主代理即时关键路径：复核Ornova已有5文件diff及156报告，提交并推送dev2新SHA后跑protocol全部gate，再按结果推进revision/lock依赖链；不等待旁路只读报告才启动关键构建。
- 163已确认task160残余P2，归档须将catalog与独立source-lock生成index按包/许可/revision/路径/SHA精确绑定，交165；161完成未代表commonTest已运行。

### Ornova 提交与云端验证（客户端日期 2026-11-29）
- 按任务156的独立复审，通过源码/测试/hosted gate与限定 diff 检查后，提交 Ornova `dev2`：`b50112fb01e8b8603db53e4238974e840841b1ea`（`fix: 完善 TURN 云端验收`），已推送 `origin/dev2`。本提交含5个已复审文件，共1209新增、33删除；只改dev2。
- workflow push触发自动 CI；上一轮查询尚只显示旧 SHA runs，因此新 SHA run ID/attempt待出现后确认。不能用旧run替代。
- 本地仅执行限定 `git diff --check`，未运行项目、Cargo或coturn。

### Ornova workflow调度根因（客户端日期 2026-11-29）
- 新SHA `b50112fb01e8b8603db53e4238974e840841b1ea` 的 run `46353821108` attempt 1 failure但Jobs API为0、check suite为0 check runs、无日志。actionlint 1.7.12指出`.github/workflows/protocol-control2.yml:207-210` job-level env不允许`${{ runner.temp }}`。这会在runner调度前使workflow无效，尚未运行任一构建/gate。任务171先修step-level runner temp初始化并通过Actions重新验收。

### CI与退出清理新发现（客户端日期 2026-11-29）
- Ornova `fd3e7c0cb80da3a6e18f925e1381e0b0415e1d11` 的真实 run `46355386429` attempt 1 已创建并执行job：branch-policy、lock、source成功；Linux失败原因不是代码编译，而是 `cargo fmt --all --check` 要求 `queue.rs` 一处 assert展开，详 task172；tests/build/turn relay随后跳过，最终gate显式失败。
- 任务166复审task161发现 Android `AtomicFile.delete()` 忽略底层 `File.delete()` false 的现实静默失败；注销时密文残留却无io诊断，详report166；实现接手任务173。
- 任务162实现已完成；11纯文件fixture和脚本静态检查通过，真实服务构建/Android双端场景待新SHA hosted。任务167、169 readiness/资源调查完成，报告待整合。

- 任务171提交 `fd3e7c0cb80da3a6e18f925e1381e0b0415e1d11` 修复job级 `runner.temp` 使用不合法；新SHA run `46355386429` attempt1证明调度成功，branch-policy/lock/source通过。Linux rustfmt在queue.rs一个断言格式处失败，tests/build/turn relay未执行，任务172接手。详情见report171与Ornova Issue #6 comment。
- 任务162已完成静态实现（11 pure fixtures；真实Android hosted未跑），174独立复审中。任务165归档漂移修复完成（7/7纯Python），175独立复审中。任务166确认Android AtomicFile false-delete漏报P2，173实现中。任务169 Windows签名设备云资源调查完成，当前无合规runner，见报告。

- task173已完成Android SecretStore AtomicFile删除后base/.new/.bak残留检查及Android instrumentation路径用例，Python文件状态fixture 5/5；真实instrumentation待同SHA hosted。独立复审任务177已建立。

- Ornova run `46357380339` attempt1 SHA `bdb552e3fc92045d53eddd8a11464dccea43a8fc`：branch-policy/lock/source、rustfmt成功，Linux tests在 `enrollment_mtls_echo_listener_drop_and_reliable_backpressure` 的远端关闭 `Closed`断言失败，其他network tests成功。可疑代码路径为关闭Err先入events后worker取消，`receive_two(prefer_ready=false)`先看取消；实际Err未打印。任务176要求实证并精确修复，不放宽断言。Windows/Android/Clippy/build/真实TURN未跑。

### 新SHA hosted路径与并发接手（客户端日期 2026-11-29）
- 任务171修复workflow无效runner context，任务172修复真实run报告的queue.rs格式，Ornova `dev2` 当前最新提交 `bdb552e3fc92045d53eddd8a11464dccea43a8fc`。push run `46357380339` attempt1已通过branch-policy/lock/source、Rustfmt，并启动真实tests。
- 该run的Linux tests失败于 `enrollment_mtls_echo_listener_drop_and_reliable_backpressure`：client close后server `recv()`未返回严格要求的 `Closed`，另外4个network tests通过。任务176追查真实终态，不允许放宽错误匹配；最终Clippy/build/relay/gate没有运行。
- Oreach task173 Android AtomicFile修复完成：base/.new/.bak残留转换为IO错误，不存在文件仍视为成功；instrumentation新增、Python回放5/5；task177独立复审中。task162 hosted Onexus/Android后台接线完成并由174复审中。task165许可归档漂移修复7/7及独立task175复审通过。
- task167/168云端矩阵已完成；task169确认当前无合规VDD runner。task170生产UI/45文件合同审查通过，官方路线双视口Demo通过静态定义，但未提交/Wasm/Playwright未验；生产功能仍由Oreach云端验收。报告里列出的 Windows interactive 配置和 release-acceptance 缺口仍待专门实现任务。

- 已预写依赖Ornova最终成功SHA的两个下一批实现任务：178更新Onexus manifest→hosted lock-refresh候选审核；179同步Oreach全部pin→hosted lock-refresh。二者都禁止猜revision、改错库或本机构建，等待Ornova所有protocol/relay gate全绿后再派发。

- task177已独立审查task173并发现第二处P2：`File.exists()`对Android目录查询EACCES折叠false，可能让删不掉的base/.new/.bak仍通过。任务180改用精确errno查询，仅ENOENT为不存在，EACCES/EIO走现有io错误。

### 2026-11-30 接续
- 任务176于 Ornova `dev2` SHA `3a2c53aadf10dfe1540bb1809ebe978509044ec4` 修复首次远端关闭竞态；该 SHA 的 Linux tests 通过，Clippy 失败点由任务185修正。
- task183 默认 origin 已经 task186 独立复审并提交 Oreach SHA `58441e1939e7f8b60dda4ca2244ac47daeeecdef`。该 SHA hosted：Shared UI、Tailscale tunnel、source-license、MTU通过；Engine Rustfmt、QUIC/Tailnet固定revision失败；Windows Sunshine真实构建仍在gettext缺实体 fallback拒绝。正式Windows/Android候选包配置尚未验收。
- task182 复审 task180 发现 instrumentation 残留测试尾随lambda误绑lstat的假阳性。task187 已修正为显式 no-op delete、真实默认 `Os.lstat` 检测；Python复现旧假阳性3/3、修复残留3/3、正常2/2、errno6/6。Android instrumentation待hosted。
- task184发现 Ornova 队列满时丢终态/丢FIFO payload；task188将错误终态分离为容量1通道、保持payload FIFO，新增6项Rust合同；task191独立审查通过，建议补一次并发poll屏障用例（建议不阻塞，现有直调测试与实现合同通过）。
- task193确认 Coturn `-V` 启动服务而非退出，版本探针已在工作树改成有界 `--version` 并与4.6.3来源pin逐字节对照，纯脚本通过；与task188一起提交 Ornova SHA `40084a1c072d28ec8d51af2be94ef846a80a579c`。上一轮挂住的 runs `46362132506`、`46362138323` 已取消；新SHA完整Rust/三平台/Coturn九场景待hosted。
- task181 正在 Cloudflare Dashboard 配置独立官方后端，目标为 `p2p.chenl.ing`，保留 `openaikey`。辰林说明名为 `work` 的 Worker 是其本人主动删除；D020已修正为记录该账户现状、说明与本次部署无关。
- Ornova `40084a1c072d28ec8d51af2be94ef846a80a579c` 已启动 push/PR全量workflow，runs `46368446184`、`46368454458`。branch-policy/lock/source通过，Linux协议测试和三平台build正在执行；`turn-relay` 需确认 `--version` probe快退后开始Coturn九场景。
- Onexus `dev2=e8508839cf6f876c88f96dcba31c5fba45f91a5a` 的 CF control2 jobs通过；Rust run `46367453834` Linux source/contract、test/build、真实HTTPS/UDP、WebUI隔离及交互部署通过，Linux TURN与Windows构建仍在执行。

### 2026-11-30 最新接续
- Ornova `b48125bf327183d352675bf034823ddd6eb9312f` 的 push/PR runs `46384486049`、`46384477850` attempt1：Linux、Windows、Android arm64、lock/source、真实 TURN 和 final gate 全部通过。
- Onexus task196 提交 `ecbe5a26240983fc7b425fbb4b044c90539e81ff` 的两组 Rust/CF run通过。task178 固定来源 M=`b816fd362fdd55c6afc4548b352a1809501ae31e`；hosted lock-refresh `46401874413` attempt1 artifact hash `9fae1db105991eb3797bc5d26f0c8a60ae478f2b5c87d74ce8204b97adacaaa2`已核验，锁提交 N=`2b8d611bac80c590c90d42daa99cae37128341c6`。N 的Rust runs `46402457653/46402447344`和CF runs `46402457749/46402447311`进行中。
- 官方CF `https://p2p.chenl.ing` 的 health、capabilities、`/openapi.yaml` 实测200；公开OpenAPI与仓库文件逐字节一致，SHA256=`2b3b2ad115fb29c3461b00d3c775b2df6471d01c07ab6e5c0a61d2db00232deb`。public/open已确认，真实注册/登录与账号会话闭环由任务203验收中。
- Oreach任务201确认旧run `46363099098` 的 `tailnet_pending_expires_and_never_revives` 70秒未观察到expired，当前改动未覆盖；task207独立修复已派发。gettext失败由task194本地修复，需新SHA Windows hosted验收。task179四处pin已同步到b48125...，Cargo.lock仍需Oreach hosted refresh。
- 任务202双端预览新增Tailnet媒体Auth Key busy等待修复，本地QA fixture 8/8通过；严格预览hosted等待Oreach干净提交和根仓gitlink同步。
- 当前没有正式Release/完整本地产物；不得把旧SHA门禁、静态检查或已通过的lock artifact视为完整首版验收。

### 2026-11-30 进度刷新（用户询问任务与代理状态后）
- Onexus 当前 `dev2` SHA `b0b229f64d360caca8b4d9ba2a233d327985440a`。官方 smoke `46409486492` attempt 1 全绿，真实验证 health、capabilities、OpenAPI、注册/登录、两设备签名注册、会话批准与关闭；CF runs `46409486486`、`46409494906` 全绿；Rust runs `46409486478`、`46409494908` 全绿。Linux 完成真实 HTTPS/UDP、WebUI、交互部署、隔离云网标准 TURN、打包上传；Windows build/真实 HTTPS-UDP/WebUI和打包通过，Linux-only部署/TURN步骤按条件跳过。前一次 smoke `46408647353` 因生成33字符用户名超契约上限失败，没创建账号；缩短为32字符后成功。本次 smoke 清理设备令牌并注销，但API不支持删除账号，留下一个随机 `official_smoke_*` 测试账号。
- Ornova 已验收 SHA `b48125bf327183d352675bf034823ddd6eb9312f`，Linux/Windows/Android arm64、真实 Coturn 九场景、锁与最终 gate 全通过。
- Oreach 最新已提交 SHA仍是 `1cbb1e1acf917f9a0896277d843d7349915b8313`。push transport `46406135171` 与 Tailnet consent、QUIC、Shared UI、Tailscale tunnel 成功；PR transport run `46406125754` 的 Tailnet transport 失败。Engine 两个 run因三项 relay 生命周期测试未获得真实 `OREACH_TEST_URL/PIN` 失败；Media Source `46406135198` 因 gettext 源码实体检查失败（task194修复尚未进新SHA）；虚拟显示 `46406136755` helper/driver 构建通过但设备 job skipped，真实安装/像素/拓扑未验。task209正修复Engine workflow接线；当前大量媒体、Android host、profile/SecretStore及预览改动仍在未提交工作树。
- 根仓最后已提交 SHA仍为 `533298ced50a94267721b7778c356dddde1c0189`，当前根原型源码与交付校验有未提交改动；最后一次 prototype workflow在旧 SHA失败，等待 Oreach 最终 SHA和gitlink更新后重跑。
- `artifacts/` 只有 `Chenova-Oreach-app`、`Chenova-Oreach-exe`、`Chenova-Onexus`、`Chenova-Ornova` 四个空目录；无正式 Release、版本文件夹、可交付APK/EXE或最终Python SHA256复核。
- Onexus `b0b229f` 的 Rust push/PR runs `46409486478`、`46409494908` 均已完成成功。Linux 标准 TURN 客户端仅在隔离 hosted 网络验证通过，不等同公共日本 VPS 生产部署；检查到的 GitHub secrets 仅用于 Oreach Android 签名，没有 VPS 主机变量或部署 SSH 凭据，因此生产 TURN 仍无部署证据。
- task210已完成且审阅关闭：原型45/45共享源码SHA、QA 8/8及58张/平台截图合同静态通过；没有改UI/workflow，需等Oreach最终SHA更新根gitlink后才跑Wasm/Playwright。
- task211已完成且审阅关闭：Windows静音代码静态通过，发现 P2 hosted coverage 缺口（stereo初始音量0后恢复路径未被调用），task212已派发补 workflow/evidence门禁。
- task213独立复审task209发现 P2：固定Onexus `b5cf51fbbd1afaa7c61981bf89b448570411128f` 不支持relay，`--no-relay`/relay配置不兼容且capabilities=`relay=false`，导致真实relay场景必失败。 task216已派发把backend固定revision切换至已全绿Onexus `b0b229f64d360caca8b4d9ba2a233d327985440a`，核对实际CLI/schema并增加 `/v0/capabilities` `relay=true` fail-closed断言；仍需新Oreach SHA hosted验证。
- task214根交付链复审完成：collector→两 checker 的 synthetic 正例、20角色和主要错误资产/哈希/ZIP/junction负例通过；发现 collector下载中断后固定 evidence目录使同路径重试失败P2，task217已派发修事务化 staging。真实三个组件Release仍404、artifacts为空。
- task215复审task212 Windows stereo 零音量WASAPI workflow通过；纯Python 5类状态与两轮证据阈值复现通过，未发现P1/P2；同 SHA hosted仍未运行。
- task216已把Oreach Engine relay测试backend revision更新到 Onexus `b0b229f64d360caca8b4d9ba2a233d327985440a`，加入启动后 `/v0/capabilities.features.relay=true` 检查和Python合同测试；静态/CI与最终报告仍待task216完成及新SHA hosted。
- 代理状态：task209/210/211/212/213/214/215报告已完成；task216正在收尾relay backend兼容修复，task217正在修复collector重试，均需独立复审。task212仍待新SHA Windows hosted；根交付需等三仓Release。

### 2026-12-01 中继与客户端收敛
- Oreach `dev2` 媒体中继断流定位到两处真实缺陷：标准 turn 客户端每 120 秒发起端口 0 的 CreatePermission 刷新，被 Onexus 监听器静默丢弃导致事务卡死；Oreach 30 秒整点续租与保守截止无余量。分别以 Onexus `73a0e13`（仅对 CreatePermission 接受端口 0）和 Oreach 20 秒续租修复。
- 中继滚动用例在 `61d67ee`、`80ded9e` 的 hosted 运行中通过 130 秒持续送达与 95% 送达率门禁；`control_plane_e2e.py` 对显式关闭中继的场景传 `--no-relay`。
- Tailnet pending 到期竞态：对端先关闭控制通道时，host 未到自身截止点会把会话记成 closed；`160263c` 将 pending 的通道关闭收敛为 expired。
- Clippy 暴露的既有问题已修：`materials` 仅测试使用、`fetch_update` 改名、`abi.rs` 手写对齐判断；`bbb8f3c` 后原生装载测试包含 ffi 模块时允许未直接调用项。
- 原型 Playwright 在 `46452986928` 出现 20 项失败（多为选择器 strict mode 与文案变更）；前端将由辰林替换，暂不在旧演示 UI 上继续修。虚拟显示仍因公共 runner TESTSIGNING 被安全策略拒绝，无合规真实设备路径（task223）。

### 2026-12-01 接手轮次：Windows 原生链路与 Android 解码
- Oreach `dev2` 依次修复：`da78600` WASAPI 断言格式、`9922e1f` 自我递归的 `e_fail` 与 `CoInitializeEx` 的 `HRESULT`、`33a18c0` WASAPI hosted 签名音频端点准备、`86dd7c2` 准备脚本漏加载 `InstalledCable.ps1`、`afdfee6` `IMMDeviceCollection` IID 错误（`CC5392387B5E`）、`4c461de` 准备证据 `git_sha` 字段对齐；WASAPI 440Hz 双声道回录在 `4c461de` 全绿。
- `1c33a22` 修复 Android `MediaCoordinator.onInputMappingChanged` 缺少 `override` 及固定 Opus tarball 缺 `package_version` 导致 pkg-config 版本 0；`native_dependencies.py` 在构建副本补 1.6.1，Windows 客户端 configure 已识别 `opus 1.6.1`。
- `eea9bad` 修复 Windows 虚拟副屏模块的 `pub(super)` 可见性、`Package` 方法误当自由函数、`ChildStdout`/`Receiver` 类型，以及 MSYS2 下 `SystemRoot` 与运行库 PATH；Engine Windows 与 Media Native 的新一轮 hosted 验证进行中。
- Android 真实 MediaCodec 用例仍未通过：`dc30094` 已在首帧前把 SPS/PPS 写入 `csd-0/csd-1`，但 `c2.android.avc.decoder` 仍为 0 帧；`deaf69f` 的“csd + 原始 AU”曾解出并呈现 1 帧（PTS=1s），随后输入缓冲被反复 flush。下一步应围绕首帧后 drain/输入缓冲与 PTS 票据继续定位，不能把该用例标记为通过。
- 原型几何回归 `82f63b4` 修正右栏节点被误当同列后继；仅本地提交，根 gitlink 仍待 Oreach 最终全绿 SHA 后统一更新。

## 2026-12-01 第三轮接手

- 已读取 HANDOFF-20261201.md 与前序聊天，四仓待提交范围和 LF 行尾核对完成。
- Onexus punch WIP 已保存为 75c9931；Pages 生产分支引用修复为 17ec396。主仓 D022/D023 和任务书 180/181 已保存为 7269405。
- 四仓 snapshot-pre-moonlight-decoder-20261201 均已推送；main 的默认分支、strict / branch-policy / enforce_admins / 禁强推删除已重新核实。
- Oreach 43 个 UI WIP 文件保持原样，已保存内容哈希用于整合前后核对。
- .local/wt/and 与 win 已从 1c697a8 快进到 419a941；任务 225/226 独占各平台范围，完成后整合，旧 md 分支不合入。
- 活动任务：224 只读 punch 复审；225 Android 上游解码；226 Windows 上游解码；227 对照 MoFo-Remote(3) 高保真原型全面核对 UI。全部任务先写文件再派发，代理不嵌套。
- 接续顺序：后端复审及云端修复 → 固定 Oreach 后端 SHA → Onexus/Oreach/Ornova/主仓依次推 dev → 重建四仓 draft PR → 解码集成与 media-control2 实测 → 按 UI 差异清单补齐并云端截图对照。

## 2026-12-01 第三轮继续：解码集成与云端阻塞

- 四仓草稿PR已建立并附在当前会话：主仓#9、Oreach#8、Onexus#8、Ornova#10；找回标签已推。第7行“待重建PR”已完成，以此为准。
- Android任务225完成：原提交47abfa4已cherry-pick为Oreach dev的ac5f370。原样Moonlight renderer/helper的8份vendor文件与固定归档逐字节一致；旧三个自研解码文件已删除，ABI保持。集成时43个UI WIP文件摘要完全一致（reports/232-ui-preservation.json）。
- 主代理269bb60添加月光源码云端门禁及最终APK Provider/R8检查；Python校验51源文件、17 JNI、9分包夹具通过，APK检查器2正常/6拒绝夹具通过。本机未编译/运行媒体。
- Onexus任务229完成8f1cb78并已推送：CF control2的46630702978和46630694596成功；Rust因fmt阻止，已按云端输出调整为9c4bc8d并推送，等待新云端结果。客户端携票尚未接入，features.punch保持false。
- Oreach旧SHA39978b0的media run46625200749已结束：Sunshine构建/审计/包、NDK双ABI、Android ABI、Kotlin、WASAPI及MTU成功；旧Android sink为decoded=1/presented=0/33次recovery。Windows host测试窗口std::min宏冲突，已b5848ea修NOMINMAX。Android host-pair七项系统场景失败交任务234。此run不含新Moonlight解码。
- Oreach本轮ac5f370/269bb60/b5848ea尚未推送，等待231来源校验和233 JCodec来源实体完成后一起进入云端；不要遗漏现有UI WIP。
- 活动代理：226 Windows解码（01a230fb-3ffd-7743-8c5a-1963a08a19db）；227原型全面对照（01a230fe-0b81-75c2-8501-abdf6fb7a860）；231原样vendor许可/打包（01a23120-e61b-75a1-b17d-eea76b08d961）；233 JCodec来源（01a2312e-ccc4-7720-9cb1-bd70be54f1eb）；234 Android双端云端失败（复用01a230f9-9253-7d41-9c5c-24eba1d5e59c）。所有详细任务先落盘，不给运行代理消息、不嵌套。
- 主代理当前scratch：C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch。232-check.py为APK临时验证；232-backend-rust.log、232-windows-native.log、232-android-client.log、232-android-host-pair.log为云端失败原始证据。
- 下一步：读取231/233完整报告并close，验证来源门禁后推Oreach；后端Rust新SHA绿色后更新Oreach三处workflow与run_cloud后端pin；Windows226完成后审阅合入；查看新media-control2结果修到真实解码/呈现成功；原型227完成后按差异任务补齐UI并云端截图验收。Android release/R8仍需同SHA producer成功后android-control2正式构建。

### 双平台已推送（19:15左右）

- 226已完整审阅并关闭，原提交a2830f0合入为68682bf；Windows旧9自研文件退出构建，36份上游/5shader原字节、未知fps上限移除。43个UI摘要仍一致。
- 231来源校验554f0cb、233 JCodec293a4b5已完整读取报告并关闭，统一包含在Oreach dev推送；44份vendor及50项来源回归通过，JCodec7项和基础归档17项通过。
- 9718838适配engine通用检查器到精确vendor hash，Windows源检查接CI，真实夹具GOP60/bf0；be08814接入JCodec门禁；d6a972e修双轮音频证据路径。源包云端首次因35/74旧计数失败，6a9db6d按真实36包/78许可修复并已推。
- 当前正式媒体新run46634068043，SHA6a9db6da5e24bb4b289f57901190b2ba160a7726，排队/运行；来源run46634067334已通过静态回归在打包。此前46633681471因新提交取消，不作运行结果。
- Onexus9c4bc8d的新Rust run46631863509：Windows完整成功，Linux正跑最后标准TURN独立客户端；CF成功。Oreach旧后端pin仍需等Linux结果后更新。
- 227审计、234 Android系统测试修复仍运行，不能联系或修改独占文件。完成报告后再接UI实施及双端测试修复。

### 已验收后端同步与并行修复（19:35左右）

- Onexus 9c4bc8d 的Rust push/PR run46631863509/46631856110完整成功，Linux真实标准TURN、Windows构建/HTTPS/UDP和打包通过；CF run46631863583/46631856218成功。PR#8已按实际结果更新，保持草稿。
- Oreach本地51b9806修复双端测试UiScrollable事件超时后提前停止查找，234报告已全文审阅。后续237复用Faraday（01a230f9-9253-7d41-9c5c-24eba1d5e59c）追查两轮设备注册超时并保留脱敏失败诊断，独占androidTest相关文件，不改生产UI/decoder。
- Oreach本地7d7339c同步relay与host-pair后端pin到9c4bc8d，包含JSON锁、workflow、合同测试；七轮证据按case/audio独立保存，汇总核对身份避免静音被有声覆盖。7+11项文件合同、5组真实汇总代码夹具通过；暂未推送，等待本轮首次媒体编译结果统一修复。
- 新月光run46634068043已通过双ABI native依赖、Kotlin、源码vendor/许可/完整来源、WASAPI、MTU；Android模拟器ABI与client构建运行中，Windows native与Sunshine构建运行中，尚无新解码呈现结果。
- 新PR transport run46634074440的Tailnet pending到期仍host=closed/client=expired（旧160263c未覆盖全部路径），确切日志在scratch/239-tailnet。239交Hegel（01a2315a-8462-7161-a4af-7891b9127231），仅tailnet_media源码/测试；不能放宽expired断言。
- 238交Harvey（01a23158-3d37-7763-8d5c-0305d7062d91）按原181授权，用当前SHA成功CF artifact同步既有onexus-control2 Worker契约并运行官方smoke；保留D1/KV/绑定/数据，不本机构建或读取token。227原型审计仍在最终核验报告，未开始改UI。

### 月光真实解码已取得首轮证据，UI原貌已保存

- 46634068043/6a9db6d 的android-client job142601822951成功，3项真实instrumentation通过；20项产物哈希核验通过。两轮引擎decoded/presented分别143/143、141/141，每轮播放191040音频帧；已查看实际1280×720测试画面。不是120fps硬件性能验收，详reports/232-moonlight-cloud-results.md。
- 同SHA来源run46634067334完整成功（含Sunshine构建/审计/来源包）；Windows新月光native编译已完成，正跑双轮renderer。host-pair仍用旧测试夹具在当前run跑，234/237修复待下一SHA。
- 237诊断aed8308和239 Tailnet终态修复f572cb8已完整审阅并关闭；Oreach本地dev当前f572cb8，尚未推送。注册原因需下一轮新脱敏证据，Tailnet回归需新云端。
- UI审计227完整报告已读。43原始WIP按232哈希逐字节保存到独立Oreach工作树 .local/wt/ui，分支codex/prototype-parity-20261201，基线提交53cd29d；主Oreach原件保持不变。快照自带两处既有EOF空行，未为备份改字节。
- 240（Archimedes，01a230fe-0b81-75c2-8501-abdf6fb7a860）负责A组真实状态/动作/根；241（Hubble，01a23160-9cfd-77d1-aa9d-f12cbd8394a4）负责F组精确SVG/原型图片/主题；243（Faraday，01a230f9-9253-7d41-9c5c-24eba1d5e59c）负责D组完整会话/输入组件。全部仅写UI工作树互斥范围。238 CF部署仍活动。
- 主代理242已提交UI工作树5fedbdc：引导先开场景再找目标、保持返回方向、提供SecretGuideSeenStore。正式根持久化接线待240完成后整合，详报告。UI B/C页面真实按钮、E扫码、G同入口云端预览尚待后续任务，不能宣称原型全部完成。

### 双端解码通过，正式原型入口补齐中（最新接续）

- Windows首次月光云端run46634068043的两轮renderer各呈现782帧，首帧23/4ms；Android两轮引擎decoded/presented143/143、141/141，真实音频通过。Sunshine来源及构建完整通过。硬件120fps尚待真实设备性能验收。
- 新run46641935931（60e95cc）双端基础媒体、来源、WASAPI、Kotlin仍成功；完整Windows回环已通过桌面及签名音频准备，失败在OCR安装目录无程序。主代理251已改固定归档解包，提交6569c34已推Oreach dev，等待真实云端。
- Android双端最新失败与PR Tailnet同SHA差异交253（Socrates，01a231a6-d2e6-73e3-bbb9-969c1ba3d273）核验新artifact并修复，任务禁止本机编译/媒体。VDD编译成功但实际设备验收未运行，不能算安装/扩屏成功。
- 238已完成官方Worker当前契约部署bcac0323，Onexus7620932的CF构建和生产smoke成功；具体报告238。后端固定SHA同步计划254等待253结束后统一改同范围文件。
- UI工作树已提交240真实状态4dd9306、241素材7d7b1db、242引导5fedbdc、248手机引导44ab681、249真实扫码47c2a6c、250真实输入73b1848、243远控组件1499e05。243完整报告已审阅，代理已关闭并复用到252正式挂载与平台画面选项；保留原43WIP。
- 活动UI任务：245手机业务页（Archimedes）、246桌面业务页（Harvey）、247同根预览/云端截图（Hubble）、252正式远控挂载（Faraday）。全部先有任务文件，互斥范围；不要联系运行代理或修改其文件。主代理当前仅修云端Windows准备与记录。
- 接续：审阅活动任务报告 → 安全保存主Oreach原43文件并合并UI完整分支 → 同步后端pin/根gitlink → 推dev云端编译、真实媒体和原型截图验收 → 修实际失败。Android release/R8需同SHA成功producer。草稿PR保持，不合main、不发布。

## 2026-12-01 第三轮整合进展（255–260）

- Oreach 原43UI文件逐字节核对232清单与53cd29d，原样保存01fc35c；42处合并冲突全部核对旧侧为原件，再采用已审阅UI侧，146个UI路径与25个dev独有修复均完整保留，整合并推dev f852fbe。记录见255-ui-merge-record.json。
- 双端业务245/246、正式远控挂载252与预览247均完成实现并全文审阅；258已补桌面引导跨重启存储、对象所有权及真实流程文案。19项远控平台Kotlin测试和5项引导测试等待云端。
- 同根预览主仓b111378c，148用例、111业务截图、64组原型对照，尚待本次gitlink云端构建与实际审图，不能宣称像素验收通过。
- 媒体run46650942639：Windows native、Android client、双ABI/Kotlin、WASAPI、Sunshine构建/来源成功；Android双端和interactive失败。253已修填字返回键误退，增加两轮注册/六通道诊断；259的60e6690显式绑定英语模型并保留OCR输出。二者已随整合推送，等待新run。
- 后端pin统一7620932，官方真实smoke46639632324成功。Ornova测试修复a57d949已推；新protocol46659098264/46659109377进行中，Oreach依赖仍固定生产实现相同且曾完整验收的b48125b，待新protocol成功再审是否统一pin。
- 260已写任务并派代理接通现有domain的设备撤销确认入口。所有编译/应用/媒体/截图均云端，本机没有运行。VDD合规环境与硬件120fps仍缺真实验收条件。

## 2026-12-01 云端收尾（261–266）

- Oreach f3c2d59 的共享UI run46663207453：38类、233项全部通过且零跳过，已下载XML逐项核对。新增撤销9项、引导5项与远控挂载均包含在内，证据261-shared-ui-success.json。
- f3包含测试夹具修复与260的15文件，原因及hash核对见261/260报告。后续限定路径commit，避免共享index并发误收录。
- Ornova a57d949 的push46659098264、PR46659109377均成功；26项来源/结果/日志hash核对，真实TURN九场景全过。中继退出4351ms、双端cancel64357ms，媒体关闭/拒绝发送成立且无runner补清理。Oreach原b48125b与a57生产代码一致，保留已审核锁文件，见265成功证据。
- 264 f68c7bc修复Skiko在Node初始化失败，改用真实云端Chromium，148交互用例/111业务图/64对照门槛保留。推本次主仓后再执行；实际图像尚未产出，不能称像素验收完成。
- 媒体run46660930296（71ee673）仍在运行；263补正式PhoneApp入口双轮媒体，266补正式Windows平台测试门禁。所有编译/媒体/截图仍只云端；合规VDD设备和120fps硬件证据未具备。


## 2026-12-01 最新云端证据与剩余工作（267–274）

- 引擎 run46663207049 / Oreach f3c2d59 已完成成功，Linux、Android、Windows均通过。传输run46663207661也成功；QUIC13项、PMTU4项、Tailnet5项及批准/控制/撤销门禁通过，来源/日志/结果哈希已复核，见268。传输证据的media_presented/input_feedback_verified均false，不代替画面输入验收。
- 媒体run46660930296 / 71ee673已结束failure。Windows native产物42文件、Android client产物23文件及各54个构建脚本hash逐项通过。Windows双轮各782呈现、首帧16/13ms、静音；Android引擎decoded142/136、presented141/136、各191040音频帧，API34 x86_64软件解码。详271，均证明frames_decoded或平台呈现实际大于零，尚无120fps性能证据。
- 同run的Windows准备/OCR/独立protocol-os成功，live约29.91FPS但按钮文字反馈超时。273修测试的桌面→视频留黑坐标及连续点击反馈时序，Oreach dfd1359，20组Python往返校验通过；完整媒体需新SHA云端。Android七场景失败交272修真实UI查找与诊断。
- Oreach本地新增正式Windows平台测试门禁0c381f2、官方文案fedc01b、正式PhoneApp双轮媒体021fbf2、Windows输入dfd1359。等待272交付审阅后统一推dev，避免反复取消长媒体构建。263/266不以静态验证冒充正式平台成功。
- 原型预览0acf的46665203259/46665217540由267跟踪，148用例、111业务图、64组对照门槛保留；实际图像和逐项审图尚未完成。270复核剩余正式功能，报告完成后再安排实现。原型目录只读。
- Onexus7620932的签票/验票和官方账号、设备、批准控制面已通过；D023使用独立public.punch_endpoints，普通stun_endpoints不作为验票回退。Oreach/Ornova携票客户端尚未端到端接入，features.punch保持false。

## 2026-12-02 第四轮继续：共享编译修复与双端解码审计

- 四仓 `snapshot-pre-moonlight-decoder-20261201` 均已在远端；四仓默认分支仍为main，`dev → main`草稿PR仍开放：MoFo-Remote #9、Oreach #8、Onexus #8、Ornova #10，均未合并。
- Oreach dev `d3fcf573ca8416e44eca09e63795bf5c091f6446` 已推送。新增277 Android观看/控制本机全屏和281三处Desktop编译修复。全屏只操作当前Android窗口系统栏；窗口暂停/销毁或媒体停止会恢复。音量会话控制、系统PIP及应用内小窗仍未实现，因缺少绑定同一媒体会话/Surface生命周期的可用运行时接口。
- Oreach 18f0e15的Shared UI云端编译失败已定位到DesktopModel穷尽when及两处遗漏import，281修复包含在d3fcf57。该SHA的GitHub-hosted Shared UI、Engine、Media Native、传输、虚拟显示等push/PR工作流正在执行；只有新SHA终态通过才能认定修复通过。18f0e15共享测试失败日志见run46686761106；完整媒体push run46686761850仍需确认终态与artifact。
- Oreach同SHA `d3fcf57` 真实Android/Windows媒体、正式平台测试和输入回归待云端执行。当前已有的run46660930296源码71ee673整体失败，但Windows两轮各782呈现帧、Android两轮解码142/136且呈现141/136；它只证明曾经有真实帧，不证明当前SHA通过或120 FPS。合规虚拟显示设备验收也没有证据；d3fcf57的VDD run正在执行。
- 当前dev已包含Moonlight Android MediaCodecDecoderRenderer/Helper与Windows FFmpeg decoder、pacer和renderer上游实现，冻结sink ABI未改。旧任务225/226的分支实现提交各自基于419a941，不能直接cherry-pick到当前dev。既有`.local/wt/and`与`.local/wt/win`已快进到d3fcf57；新审查任务282/283在`.temp/agent-worktrees/oreach-282-android`和`oreach-283-windows`并行核固定上游字节、生命周期与最新云端证据。
- Ornova `cefa13c`新增携票STUN客户端后，run46686991939只在`cargo fmt --check`失败，未进入tests；已用`1c2c613f3a61eea277e22368598407875ee8a011`修复格式并推送，push46688343902和PR46688360588正在进行。客户端尚未由Oreach调用，打洞E2E仍关闭。
- Oreach T1/设备库报告276已审阅；Android全屏报告277已交付。Android pinch/pointer捕获任务278在独立临时worktree执行，tablet触控279必须等278审阅与整合后再开。原型审图280目标为52组可用三联图逐组目视审阅，另12组待新云端产图；未有完整100%视觉验收结论。
- 当前下一步：等待93d5408的Engine/Windows Sunshine/Android双ABI与双端媒体任务终态；新SHA Shared UI已240/240全过。Ornova 1c2c613的push/PR、Linux/Windows/Android构建、format/tests/Clippy与9场景TURN gate全过。审阅278/280/282/283报告后串行推进279，并接通Onexus短效票据到Oreach同socket STUN；更新依赖锁只使用GitHub-hosted lock artifact。VDD helper/driver构建通过，但Windows 2025/2022真实设备run 46692303840 / 46694929742都检测到runner启用了testsigning而按安全门禁拒绝安装；需要合规Windows设备环境证明，绝不能为过验关闭策略。120 FPS仍需实际设备证据，四个PR不得在必需检查/资产未通过时合并。

## 2026-12-02 进一步复核（280–285）

- Oreach `93d54089ed48891df6c08448c60d780b04923979`：Shared UI push run `46693871283` 成功，240/240测试通过；包括284规范化注册用户名修复。与之同SHA的PR Shared UI `46693886114`也成功。
- 同SHA Engine Linux Rust真实集成作业 `46693871516`、PR对应`46693886204`仍在执行；传输Quic/Tailnet批准/撤销门禁大部分通过，Tailnet相关作业和Media Source Windows Sunshine仍执行。上游媒体完整push run `46690853822`基于前一SHA `d3fcf57`，Android ABI依赖、Android ABI job及JVM门禁已成功，Android client/Windows native互动仍在运行；没有最终解码/帧率结论。
- 原型报告280逐组审阅52/64组。8种完整success设备页截图均见空设备状态但DTO含注册成功和设备列表；手机/横屏signed-out服务器页的4组状态错误；另有桌面设置默认状态、主列宽、手机pill、横屏边距、协助ID裁切/旧文案等实际差异。12组缺三联图（8组全缺、4组只有app图）。报告 `control2/reports/280-prototype-image-review.md/json`，像素门槛未过。
- Android 282审查证明当前固定Moonlight Android上游文件与源锁逐字节一致；JNI/sink统计和停止顺序静态复核未见可复现解码缺陷，修正一行JCodec混合许可说明的本地提交0652529尚待整合。Windows 283审计待交付。
- 284注册草稿用户名规范化提交 `0d2f85f` 已挑入Oreach并推送为 `93d5408`；源文件及重试测试两文件改动，云端Shared UI 240项全通过。
- Android 278已在独立worktree `oreach-278-20261202` 实际开始pinch/pointer工作；286手机布局与287桌面视觉任务书已写并分别在 `.temp/agent-worktrees/oreach-286-phone-visual`、`oreach-287-desktop-visual`启动。285携票STUN整合在 `.temp/agent-worktrees/oreach-285-punch-client` 开发中；feature仍为false，未宣称端到端完成。

## 2026-12-02 继续推进与云端失败复核

- Oreach本地 `dev` 目前为 `c9a966a`，比 `origin/dev` 的 `93d5408` 领先7个提交：手机布局 `9b491f5`、桌面布局 `060da74`、Android JCodec许可说明 `2ce189f`、Android pinch/pointer捕获 `5de3ddb`、Punch接线 `7a7c175`、Rust单测导入修复 `2e47e4f`、Windows Moonlight B-frame帧关联 `c9a966a`。已审阅的各项均通过限定路径/diff检查，尚未推送、尚无新SHA云端验收。278已整合；平板多点触控因Android/Windows host均不接受多触点而保持disabled。Punch维持关闭，Cargo.lock待GitHub-hosted lock artifact生成。
- 同SHA媒体run `46690853822` / `d3fcf57` 已终态failure。Windows native、Moonlight来源、Android APK/ABI及依赖等主要构建job成功；Windows两轮各782 decoded/presented，稳定段约29.94–30.03 FPS，resize恢复段总体约26.06 FPS。完整live交互在Tesseract OCR退出码1处失败，缺stderr；交互artifact的顶层清单列248项但只上传247项，两个隐藏文件未封存。没有物理GPU/D3D11VA/DXVA2和120FPS证据。
- 同一run的Android host-pair job `142825435817` 在准备Onexus、API34双AVD、APK后进入九个场景；九个实例均返回1，failure-safe artifact为 `15517147195`。需要按任务293下载该精确56.8MB证据查共同失败阶段，不能用状态汇总代替根因。
- 任务283静态审计确认Moonlight链通过；后续复核发现FFmpeg B-frame重排会错配提交顺序帧号，修复 `feb5e5b` 已整合为 `c9a966a`，静态Moonlight/vendor归档门禁通过，需云端B-frame解码和Present复验。288全量原型矩阵已完成：当前候选最终同SHA验收率0%，148交互历史run为93/148、52/64组三联图已审但像素门槛全未过，报告 `control2/reports/288-prototype-100-parity-audit.md`。四仓只读核对290已交付；成功设备projection追踪291、Windows OCR诊断292、Android当前host-pair失败取证293及平板触控评估279由独立代理处理。
- 任务294将核实GPU大型runner与合规VDD可用性。初查 GitHub repo runner API 为0个已登记runner；`chenming0v0` owner类型是个人用户，org runner-group查询返回404。GitHub文档中的GPU大型runner不能据此认定已对当前仓库可用。
- 推送顺序仍遵守Onexus → Oreach → Ornova → 主仓。四仓快照标签均已在远端，Onexus当前`dev=7620932`、Ornova当前`dev=1c2c613`与远端一致；Oreach和主仓本地提交待全部相关修复/审查完成后统一推送。120FPS、合规VDD、同SHA双端完整媒体、64组三联图和148/111视觉门禁均未完成，不得提前合并四个草稿PR。

## 2026-12-02 云端锁回填与真实输入修正（297）

- Oreach已推`382b43350e32e66e354c5c3506ae39d35fa9de59`，包括手机/桌面视觉、Android pinch/捕获、Punch客户端及Windows B-frame身份修复。捕获事件296复核发现SOURCE_MOUSE_RELATIVE需读X/Y；40a50b5已按固定Moonlight Android合同修正，a0ea413把新PointerCapture测试类纳入真实云端执行。
- 锁刷新run46710436597/attempt1/source42b4de3成功，精确artifact15522805902通过ZIP、hash、来源核验。382b433回填Cargo.lock和三份Rust格式；唯一锁变化是Ornova→1c2c613，其他依赖不变。402份Engine源码静态检查通过，完整Rust/媒体云端仍待结果。
- 292已确认实际BMP的BI_BITFIELDS不被固定Leptonica接受；兼容BMP输出、OCR失败日志和隐藏源码封存已审阅整合为本地5661d09（尚未推送）。294核验硬件环境，295修预览最终设备/线路状态，293处理Android双端当前失败，298补Windows真实重排帧回归，299实现真实呈现FPS。每项都有持久任务书和独立路径。
- 279确认多指不是简单开关：Android host丢触点ID且只有单stroke；Windows上游可用系统synthetic pointer但产品能力尚禁用。报告提供合同/host/客户端四阶段；当前tablet仍不可用。真实120FPS与合规VDD环境仍缺证据。当前验收以具体检查项和来源记录为准，不按源码行数估算完成率。

## 2026-12-02 当前整合候选与并行工作（298–305）

- Oreach dev已推送 `96e7760cf0fdaa7ebb9f19c7b8f14af79c9b2e2a`。相对382b433新增Windows兼容BMP/OCR诊断与隐藏源码封存5661d09、Android本轮注册/双端诊断8858a0f、DesktopAssist编译与Guide标准点击语义438770e、注册诊断云端类7edb476、真实呈现FPS818e458、Windows真实B-frame身份回归c31a8d0、Android协助按钮预算/滚动策略681f6d8、查找回归云端类96e7760。新增平台测试仍需本候选云端运行。
- Windows回归已确实接入现有cloud_checks→renderer_smoke，包含原两轮no-B以及固定FFmpeg真实B帧、64位AU身份、真实Present、重复计数和释放回收。整合后13项Python证据反例与402文件静态检查通过；未本机编译或运行媒体。
- 根仓1952b14/fa81d43修正预览direct_udp声明、正式Compose双快照观测、最终设备/线路状态与截图门禁；RemotePresentedFrameRateTest加入必需共享类。12项最终状态Python检查和静态QA通过，148交互、111业务图、64组三联和像素门槛保留。当前根gitlink更新到上述已推Oreach与Ornova1c2c613后触发新云端复拍。
- 382b433的Shared UI push46710904311/PR46710916546已failure，确切DesktopAssist参数错误已由438770e修复；媒体46710904472的来源下载job142870155897遇到HTTP502，Sunshine后续构建因此跳过。此轮失败不能算解码回归失败；下载实际修复交304。
- 382b433的传输push46710904161成功，但PR46710916821的tailnet-consent六通道失败，控制/音频recv_from超时。精确artifact15521893664已核验ZIP SHA256/CRC，修复交305；不把单个push绿色当整体验收完成。引擎46710904419在本次push前仍处于Real HTTPS registration步骤，需跟踪取消或最终日志与下一候选结果。
- 活动工作全部先有任务文件并使用独立.temp/agent-worktrees：302 Android会话AudioTrack音量、303真实CF签票→Rust UDP验票、304上游固定源码下载瞬断修复、305 Tailnet六通道时序排查。代理不得互相改文件/联系/派生；主代理审阅后统一整合推送。302/303未交付，不计完成。
- 更正历史统计：46690853822的Android host-pair是8次执行/7个case名（音频场景执行两次），非九次；Windows interactive顶层248条清单实际246文件通过，两个隐藏文件缺失，嵌套SHA256SUMS不属于顶层，见292/293。完整双端媒体仍待新SHA通过；同SHA原型视觉、120FPS硬件与合规VDD验收仍未完成，四个dev→main PR保持草稿。

## 2026-12-02 当前结果与新增音量能力（306–313）

- Oreach 96e7760的Shared UI run46715097349成功，精确artifact15524436657的ZIP digest/CRC和41份XML核验通过：41类252项、0失败/错误/跳过；真实FPS新增11项实际执行。证据307-shared-ui-success.json。后续c46af00的Shared UI push46717164020/PR46717176970也成功（本段252数量来源仍明确绑定96e）。
- 根仓fa46381仍固定Oreach cafb408，原型工作流已经进入实际浏览器测试。上一轮46715850306完成259项、258通过，multi-profile新用例遭Mocha默认2秒超时；309按已有双平台各10秒内部截止配置25秒外层，继续由310独立工作树跟踪真实结果并修复。39项Python门禁通过，148交互/111业务图/64三联及像素门槛保留。
- Oreach304下载重试修复整合037a373；c46af00媒体46717164126的source-license与Moonlight来源检查已成功，Sunshine/Windows原生/Android构建继续中。305真实UDP回环夹具整合c46af00，保留六通道与所有长度，使用就绪确认/有界逐包重传处理UDP实际丢包，不变更生产传输。
- 308移除携票候选的多余八参包装，保留既有七参探测函数与取消/期限/timeout逻辑，并将Clippy提前。云端锁任务46717160277成功且锁不变，但格式产物漏收engine外的tests；实际Engine46717163990在approved_udp排版检查失败。313按云端输出修正9处格式并将产物diff改从仓库根收集，不能用旧空diff宣称全仓格式通过。
- Android会话音量302已全文审阅并整合ed2ec9e，9fa2777把3类10项独立instrumentation纳入云端名单；生产链校验当前Surface/批准/mediaId/generation/客户端活lease，操作真实AudioTrack局部增益，停止/旧代次不回填。连同313格式修复16424e0已推Oreach dev，仍待实际平台运行。302报告已从隔离实现树复制到父仓统一保存；原报告提交保留。
- 当前并行执行310原型云端修复、311独立审阅303的CF签票→RustUDP集成、312真实双端音量的控制/观看/无音频三场景CI接线。均先有持久任务文件与独占.temp工作树，主代理没有修改其运行中的写集。303实现e7a5109尚未整合推送，features.punch保持false。
- 这轮仍未完成当前同SHA完整Android/Windows媒体、120FPS硬件、合规VDD设备与原型视觉验收，四个草稿PR保持开放。所有编译、应用、浏览器和媒体运行继续仅在云端。

- 311独立复核完成，无需修复；303已整合为Onexus e17a398c04ed538367dda65026a3f7c054254f2a并推dev，新增CF→UDP push46719186210/PR46719198568进入队列。后端生产字节未变，Oreach仍固定已验证7620932，待本轮Onexus成功后统一来源。314独立工作树开始接通Windows自启动/防休眠，限定desktop平台写集，其他运行代理范围不受影响。

- Onexus e17a398的CF→RustUDP push46719186210与PR46719198568均success，CF构建push/PR也成功。主代理核验push精确artifact15525227960、ZIP SHA256 017ac5211d93bc2b747340fbccef44abaf6bc085ad16e091040f26c737bc153b、CRC、19/19阶段、69项源码hash、同票关联/自然过期/恢复与进程清理均通过，证据316-cf-udp-success.json。完整客户端打洞仍未验收、features.punch仍false，Rust三平台工作流尚在运行。
- 当前16424e0的VDD46718554497为helper/driver成功、device跳过、acceptance按实际设备证据门槛失败，见317；没有放宽门禁。Shared UI PR首次依赖获取失败而push成功，315核对精确POM当前HTTP200后仅定向重跑失败job，等待attempt2结果。

- 16424e0的传输push46718540479/PR46718554356全部success。主代理核验tailnet-consent artifact15525788001、ZIP SHA256 707ffb3a3370deca0d08e80a52c3b8efab4c3fb26e344da55369689a6d32bc6a、全部成员/17项源码hash；6通道双端均passed，3路UDP ready与全部6种长度完成，本轮每阶段仅发1次。终态/批准/控制/故障/传输共18项通过，证据319-tailnet-six-channel-success.json；仍不代替画面与输入反馈验收。
- Shared UI PR46718554305 attempt2已success，依赖获取首次失败已闭环。Engine46718540661通过真实relay与Rust测试后在Clippy explicit_auto_deref失败，318单行修复保存为本地daa25d5，待统一推；没有增加allow或修改密钥处理。
- 312双端音量已交付并全文审阅，限定7文件整合为Oreach本地7de41ae，18项纯Python回归通过。原8次场景保留并新增控制/观看/无音频3次，共11次；同SHA实际双AVD验收仍待运行。当前不为这两项本地提交打断运行中的16424e0媒体构建，等待当前批次统一推送。

- 314 Windows真实自启动/防休眠已审阅整合为本地0277f10，217b8da启用正式Windows平台的4项原生测试。新增7项common状态回归、18项Windows回归，全部真实执行待云端；主仓shared-ui-contract的DesktopSystemSettingsTest暂留待随新gitlink一起提交，不能先推缺少该类的旧gitlink。
- 单独将318修复daa25d5推到Oreach dev（相对164仅candidates.rs一行），该路径不触发media-native；16424e0媒体46718540953保持运行，新的Engine46722620010/46722633105继续检查。Oreach本地HEAD217b8da还有312/314/320三提交待批量推送，避免中断当前长媒体构建。
- 321任务已持久化并在新temp工作树开始Android系统PiP，明确保持同Surface、当前授权/目标、系统回调回填及输入释放；不处理自动PIP/悬浮窗。310仍负责当前原型实际run的完整取证与必要修复。已完成代理关闭，工作树及WIP均保留。

- 322已将Oreach本地五处Onexus固定引用更新到e17a398，提交06c6a4d；7项后端来源/relay纯Python合同检查通过，403文件静态检查通过。Onexus完整Rust push/PR与CF/CF→UDP均成功，生产代码与旧762逐字无变。
- 队列复核：当前活动Oreach仅daa25d5的Engine/transport/Media Source和16424e0的完整Media Native，根仓仅fa46381的prototype push/PR；没有可确认废弃的旧任务需要取消，保留所有活动验收。164媒体Sunshine已进入完整bundle上传，双ABI依赖已完成并开始Android ABI/client后续。

- Oreach完整当前批次已推0561414d736f252a50c813006ba241bf9d294000：含312双端音量三场景、314Windows设置、320原生测试开关、322后端e17a398五处pin、323测试冗余trait导入修复及324媒体排队策略。media-native同ref不再取消正在运行轮次，新候选排队；推后确认16424e0/run46718540953仍in_progress。
- 根仓下一候选gitlink同步Onexus e17a398、Oreach0561414、Ornova1c2c613，并纳入DesktopSystemSettingsTest必需类。先本地保存和preflight，等待310当前原型fa46381完整证据/补丁后再推root，保留正在取证的prototype run。


## 2026-12-02 根状态阻断修复与解码实际证据（325–334）

- Oreach325类型推断修复4e87e8d已推。Shared UI push46725823958精确artifact15530466550/ZIP SHA1356360f182475e839283764c6c703ebc3aa5b42f25da086538885ddad34589d核验通过：42类259项全过，含DesktopSystemSettingsTest7项；报告332。PR46725838712失败于Maven依赖解析，新候选将重新执行。
- 326独立核验16424e0 Android client：8类32项全部实际执行，0失败/忽略/假设跳过。两轮生产JNI sink各146解码/146呈现/191040音频播放帧；会话音量两轮0/37/100回填，播放头持续增长。精确artifact15529097228、来源锁/54构建脚本与APK归档hash均核验，详326两份报告；此轮不包含312双端音量，也没有120FPS证明。
- 完整媒体46718540953终态failure：Windows原两轮no-B成功，新增多参考B帧在完整Moonlight SPS fixup下于frame104失败；真实B桥接48提交47解码24呈现接点通过。327隔离提交59fec22保留B桥接门槛，完整DLL独立验证Sunshine低延迟合同，交330复审；vendor/ABI/生产decoder不改。Android host-pair8场景失败，6项协助按钮定位、2项无障碍设置定位，331继续实际取证；interactive因依赖失败跳过。
- 310已完成两轮root fa46381精确取证：43类259共享浏览器测试全过，148交互31过117败，0/111业务图和0/64三联。234份观测证明运行态更新而正式页面模型停滞16–21秒。证据提交已整合f5ddbed；333在两处正式根立即读取State.value，Oreach `0d2521723432a8b215d7d31fcf81f1d227b0beda`已推dev；根gitlink同步此候选后重新执行完整门禁。334独立temp工作树补实际Compose根重组回归。
- 321系统PiP实现97bed0b已交付，未整合dev；328从最新基线拣选后复审并接同Surface真实PiP云端控制/观看测试。329独立工作树补Oreach双方携票STUN到QUIC授权的E2E；features.punch保持false。328/329/330/334均有持久任务文件和各自temp工作树，未联系运行代理。
- 同SHA完整媒体、原型视觉、120FPS硬件与合规VDD设备仍待验收，四个dev→main PR保持草稿。本机仅编辑/Git/Python静态归档；所有编译、浏览器和媒体执行在云端。

- 327/330已合入并推Oreach dev8d37981：B帧bridge保持原门槛，完整DLL独立低延迟流，ffprobe增加count_frames使refs来自实际SPS；17项Python回归和来源静态核验通过，完整media46730362563排队。旧4e87/run46725919702仍运行，kotlin在Kotlin BOM依赖获取失败，未取消其其他长构建。
- 328已全文复审并本地整合752d5c4/016859b：修复PiP旧窗口迟到销毁误伤新会话，双端由11扩为13轮，31项Python回归通过；真实API34系统PiP仍待云端。335独立设备就绪helper完成后统一接线/推送，主代理未修改其运行中写集。
- 334真实Compose根回归已整合根615ef9a，单次正式挂载后两轮源响应变化；共享测试合同加入RemotePipPresentationTest与ComposeRootStateRegressionTest，共44个必需类。39项预览Python验证通过，实际Compose待下一候选。339独立工作树接正负对照workflow，不能把旧根编译/依赖失败当成功捕获缺陷。
- 329客户端携票E2E入口已提交f2f70e8，暂未合入；337独立复审，336在Onexus补明确opt-in但默认关闭的真实配置。只在隔离云端实例开启验收，正式服务未部署变更。
- 338独立Windows host工作树处理硬编码encoder=software和只接受[software]的问题，按固定Sunshine实际选中记录回填硬件属性。当前双方启动仍固定720p30，120FPS尚未实现/实测，不能以Moonlight替换完成推导性能完成。
- 根7dfa21a的workspace push/PR已成功；prototype push46729564900已进入实际148交互/截图，PR46729580407两次均因Kotlin插件获取失败，固定Maven POM当前HTTP200但不继续无限重试。根下一批暂不推以保留push实际视觉取证。


## 2026-12-02 完整新候选整合（335–343）

- Onexus `012538b12decc6b16ce09b2f1e9fbf7b61c7edfe`已推dev，真实CF push46732594799通过13文件85项（含新增42项PUNCH_ENABLED配置用例），精确artifact15533747184/ZIP SHAad76b2fba38c8aa3b34b7d45ccc9e6afcbc8f8f7e2f112c888d0ecfc0d23c81e/XML已核验，报告341。默认及线上配置仍关闭，没有deploy。
- Oreach `fdd9536b97dc97475e9ff99575ced00ec7916f7a`已推dev：含PiP752d5c4/016859b、设备就绪e4c01fd/75fd95e、Windows Sunshine实际自动编码器选择b0f54b3、携票客户端63bf808/1b79cd7及新后端配置接线fdd9536。七处后端来源统一012538b，临时真实Worker显式配置PUNCH_ENABLED=true；生产能力不自动开启。20携票+7后端来源+77设备/PiP/音量及8Windows选择Python验证通过，405文件引擎静态通过；实际新候选Rust/Android/Windows仍待云端。
- 引擎与根prototype并发取消改false，和media一致保留运行中结果，新候选排队。根gitlink同步上述已远端存在的两个SHA。当前8d37981的Engine/run46730362289/46730371835和root7dfa21a的prototype/run46729564900需继续拿终态；新推送不得据此直接算成功。
- 手动启动新来源的云端锁/格式收集46734162476，检查新增Rust的实际rustfmt.diff；本机不运行cargo/rustfmt，不因格式刷新擅自升级依赖。
- 339仍在独立root-temp工作树接Compose正负对照；未修改其新workflow/脚本。四仓PR保持草稿；120FPS仍受720p30协商与硬件实测缺口限制，VDD合规设备及最终原型视觉未完成。

- 345云端rustfmt仅三文件五处排版，已精确回填并推Oreach `2a8e08d39add44903695c4d3972fc7696613a2d0`；锁字节未变。根下一候选固定此来源。339正负对照workflow已整合，62项预览Python回归通过；真实两绿/两红结果待新workflow执行。
- Onexus012538b的CF→UDP run46732595196已success，精确artifact15535295098/ZIP SHA4153763032c0a957a06ff4de35570a37909f8c7f4f9599dc88eab1d2f9b24395核验通过，19阶段均passed并复核源码hash，见341-cf-udp-current-success.json。当前Engine客户端E2E尚待新候选，不从服务单项推导。
- 344已在新的temp工作树跟进root7dfa21a/run46729564900实际原型终态和后续新候选；可按精确证据修复preview/phone/desktop/theme，主代理不覆盖其写集。旧原型仍未取得最终新图，不能报告视觉100%。

- 346依据实际4e87/run46725919702来源检查失败补齐Android独立onexus-pin-lock及对应测试，Oreach `71a4df200c0598da40a419c9f1cc0418111d10b6`已推，11项标准库与Git/manifest/锁只读校验通过；早期source-check纳入该回归，后端来源总九处一致。
- 339独立对照首次run46735077642因setup-java无法解析21.0.6+7失败，347改为与主prototype一致的Temurin21并保留实际版本日志，测试未执行、不能记为两红成功。根下一候选同时更新71a4df2 gitlink并重跑。

- 349核验Oreach71a4df2 Shared UI push46735645567精确artifact15536570657，ZIP SHA43b8b9a8a0d149cc1ea2271c7cffe88a8e30f9251a3d0ed1f9de1f142b8f29d1：43类261项全部通过，包含RemotePipPresentationTest2项；不替代Android系统PiP实测。
- 347修复后独立根对照run46736045831/e1ca10d完成编译并执行两项：Phone通过，Desktop已完成首轮双槽传播后因侧栏/列表两个同名设备而选择器失败。353按实际XML把桌面断言精确限定“设备名且在线”的正式列表行，root c656c81已推；不放宽双槽/两轮或负向语义门槛，新的两绿两红仍待验。
- 348在独立temp工作树实现扫码手电筒/相册能力，限定scan和MainActivity必要接线，不能改344的phone/desktop/theme视觉范围；350只读高帧率边界与后续351/352实施任务，禁止把max_fps常量修改冒充120FPS。


## 2026-12-02 正式根对照完成与下一轮隔离并行（354–358）

- 355核验root c656c81 / Oreach71a4df2独立对照run46737389459：手机/桌面正向2项通过，恢复旧声明后2项均在运行态前进而页面模型槽停滞的指定断言失败，无错误/跳过。精确artifact15537460025/ZIP SHA143b3873a6508c0c6a0460799fb0eb9d22ed5e7dc5bc9c56e256ed6d380b22ad；全部产物hash、2046源码文件和源码恢复已核验。完整原型148/111/64继续由344验收。
- 348已交付并关闭：ddaa169e98781aabb404bbfa10e26d2fe6fd02e0在独立工作树接入真实相机手电筒和系统单图选择；14文件、4个Android测试类21项，尚未整合dev。357在新的temp工作树独立复审并接云端扫码验收，不能改344视觉范围或媒体既有门槛。
- 356在独立temp工作树处理当前71a客户端ticketed-punch失败：run46735645594/job142966103771，精确artifact15535684081；先核实际证据再修，默认/线上punch不自动开启。350继续高帧率合同与351/352任务，未联系运行代理。
- fdd完整media/run46734165393的android-client已success，358正在核验精确artifact15537690122；host-pair来源检查因旧pin失败，71a已修。android-abi因模拟器安装归档损坏失败，运行中定向rerun被GitHub403拒绝；354在整轮终态或新候选等价实际成功后处理，不取消其余长任务。


- 358已核验fdd/run46734165393 Android client精确artifact15537690122：10类46项全过，含PiP owner13和availability1；两轮解码/呈现147/147及146/146，音频各191040帧，音量两轮0/37/100回填。385项纯文件/来源/归档检查通过。fdd Windows native及Sunshine构建已success，361独立核精确新产物；interactive仍在执行。
- 356最终交付a5627b6已复审/关闭，整合95cdbe2并推dev。首个携票会话已通过真实STUN/QUIC/TLS/数据交换，旧产物在关闭阶段退出101；修复可复现的引用撤销等待竞态并新增去敏panic位置。24项Python通过，修复后完整真实链路待云端。
- 350已交付/关闭。359主代理在隔离temp实现S0共同合同14ef45d并合dev，95cdbe2的Shared UI push46741690266/PR46741711904均success；362核44类273项0失败/跳过，新增12项合同回归通过。后续UI971aefa整合并推为7ac9b57，新增7项UI回归待新云端；根必需类从44增46。当前平台尚在消费S0，不能宣称流配置全链生效。
- 当前六条子代理：344原型、357扫码复审/云端接线、351 Windows启动配置/AUTO、352 Android协商/同VD重配、360固定Sunshine精确模式probe、361 Windows原生实际证据。351/352/360均从明确S0_SHA14ef45d建立temp工作树；写集互斥，所有任务先落文件且不联系运行代理。
- .local/wt/and与win已核干净并快进至95cdbe2。原始两份无文本diff的报告WIP继续保留。S1同批准动态重启/回执、连接前配置入口（须等344交还phone/desktop）、真实120FPS硬件和合规VDD仍未完成。

- 357已全文复审/关闭，348与357整合为4681b93/34e2fbd，主代理46c3819补android-scan到最终汇总needs，完整候选已推。14项Python与工作流静态通过；23项扫码真实设备用例尚待新候选。
- fdd/run46734165393现已整体failure：Windows原生/Sunshine构建成功，interactive在run_protocol_os真实键盘文本/up等待超时，365独立工作树修复；361仍只读取证原生成功，范围互斥。344跟进的root7dfa完整原型也已终态failure，代理继续精确图像/日志取证。
- 364确认7ac Shared UI失败是Maven Central HEAD429，尚未进入编译/测试，46c当前候选继续验证。354复核旧ABI定向rerun存在同attempt产物名不匹配，优先取新候选同批实际ABI；没有把环境失败改绿。

- 366修复46c media工作流在job.env层引用runner.temp导致尚未生成job即失败的问题：835d2dc改首步骤env/GITHUB_ENV，新media46743573358已正常pending。现835 Shared UI push46743573406/PR46743591855均success；369核artifact15539416141/ZIP SHA69dfefc7e3221194ecbeea89b07227959abc02b4b16319f6b699057605e7e139，45类280项全过，新增公共配置12+UI7均实际通过，364的429等待已由新候选成功替代。
- 351已全文复审/关闭，71849b4整合为cdb6975；Windows开始消费真实冻结偏好并使用AUTO，仍保留软件回退、音量0与输入关闭默认。367/b0ebf9d把15项配置用例加入Windows必需验收及局部过滤，纯文件复核69项源码及四种拒绝路径，已推dev；实际平台/媒体仍待当前候选。
- 368在新temp工作树实现Windows Moonlight客户端精确模式probe，与360的Sunshine host范围互斥；旧INT_MAX和软件60自检不能用于放开120。当前继续六条代理：344、352、360、361、365、368，全部持久任务文件，主代理不联系运行代理。

- 361最终取证已全文复审/关闭：固定fdd的五个精确Windows归档全部API/CRC/内部来源核验；B-bridge48提交47解码24接点且最后引用23→24，完整DLL no-B/ref1可见48/48/48、隐藏12/12/0+12回收。四轮默认smoke各900提交782呈现，两次resize各等待约2秒IDR；不冒充900全部呈现或网络实时恢复。Sunshine仅构建/来源通过，无本报告内最终运行编码器选择证据。371独立工作树补同sink隐藏再显示的实际新回归，不改368生产decoder。

- 344最终报告已全文复审/关闭：原7dfa run46729564900为266共享浏览器全过、34/148交互、18/111业务图、0/64三联；117份双槽观测证明根状态修复已生效。实际首失败40参考ready、73合并语义、1弹层重名。Oreach空态修复09e7整合并推eb4a2fc；root49284/02bf/798证据整合为5cd2d32/6d8dbba/4eb68c7。65项Python与静态入口通过，保留46必需类及148/111/64；根下一候选将统一推送新gitlink。
- 352与365均已交付并关闭，主代理已全文读报告。352 Android27文件2926b3e尚未合dev，374独立temp从b0拣选并复审实际生命周期/JNI/输入几何及新增云端配置用例接线。365 aed3b63修真实输入夹具WM_CHAR重复次数和分阶段观察，主代理复审后整合。
- 360已交付/关闭，fdd969f精确Sunshine720p五档probe与实际编码观察尚未整合，主代理继续复核22文件及补云端lib测试/真实模式入口。372独立取证835/run46743573371的完整携票客户端success；PR46743591612对应job也success，整轮其它Engine任务仍在执行。


## 2026-12-02 Windows配置、携票成功与六线续接（368–381）

- 360/365/376已整合并推Oreach470f563：Sunshine integration2逐档真实configure+IDR、实际编码观察、WM_CHAR重复次数修复及八场景云端接线。source-license真实暴露catalog锁哈希失效，377独立temp修复；不放宽来源门槛。
- 368、371、370均全文复审/关闭：dev本地0be3bf7加入AUTO候选样本、86e4d61加入同sink隐藏恢复、dc0ab7a加入双端连接前偏好/失败显式恢复30/8000。样本探测仍只开放30，高档真实配置接缝由379继续。
- 380/8c0bd8f补host --lib退出检查、Windows21必需/75完整测试门禁与hosted AUTO软件回退日志验证；精确lock-refresh46747373881/artifact15542156422仅回填五个Rust格式文件，Cargo.lock无变化。69项Python回归及静态通过，当前新增真实编译/运行待云端。
- 根shared-ui-contract必需类46→49，370新增14项；共源静态165文件、51可发现类通过。381独立根temp补新配置实际用户路径，375独立跟root781b489完整原型；旧148交互/111业务图/64三联门槛保留。
- 372完整核835 push46743573371/PR46743591612携票job：8检查点、4会话/3批准、两次正向携票STUN与同socket QUIC/TLS、重放回退/取消/关闭/撤销、exit0/panic0/进程清理0；主artifact15537704748 SHAdec68bd4f3f2d657ef4b24495483dcfdb5f3dad650fd302212fc831e60b074df。整轮push另因linux HTTPS用例失败，378独立修复。
- 完整media71a4df2/run46735646567已取得Windows native、Sunshine、Android client、Android ABI的API成功终态；host-pair/interactive仍运行。ABI成功尚待精确产物核验，当前候选新增项仍待同SHA云端。
- 当前六线：374 Android协商复审/接线、375原型、377来源清单、378 HTTPS、379客户端目标FPS配置、381连接前UI云端路径。新temp工作树均按任务文件创建并附加。原261/265报告WIP保留；S1同批准重启/回执、真实120FPS和VDD继续待完成。

- 377已全文复审/关闭，fb46632整合为71dbb8f0887b1a86fa5605f520028d7176070e28并推dev；整合后17项来源许可文件验证通过。当前批次包含368/370/371/380全部提交，待新SHA云端。空出的名额已分派382，核71a精确Android ABI与双端系统结果，其他五线继续。


## 2026-12-02 Android协商与新原型计划整合（378–390）

- Oreach dev/origin已推f0e76a14ca2ba02813cda5e985ea3d4d840595e2：378整合5b7cf5f，352整合4e9e9c9，374整合c71777f；f0e76a1只回填精确云端HTTPS格式。Android单机名单13类59项，原13双端轮次后新增3场景；61项Python和Android host70文件/45语法/14合同、Moonlight来源通过，实际新设备运行待同SHA。
- 379已交付/关闭，41ec0caf真实非testOnly/Pacer/合法bridge配置接缝尚未合dev；387独立temp复审并接Windows实际构建/产物、26配置必需/80完整平台名单和同源DLL/独立probe。383另树补完整live AUTO与帧/decoder同会话证据。
- 382已全文核验/关闭：71a/run46735646567 ABI实际AVD成功，单端46项0skip，两轮146/146呈现与189120音频播放；双端host冷启动null-root/缺XML被误作XML，44.425秒提前失败，13轮0开始。退出后emulator日志追加246字节导致唯一内部hash失配。389独立修就绪重采样与wait后封存，不削弱媒体门槛。
- 同71a Windows交互失败位于OCR：精确artifact15541757614的原图可见nonce/text，OCR exit0/空stdout；真实按钮/text/松键均已记录。388新独立云端对照入口复用固定OCR工具与原图，布局模式原因尚待实跑，不把读取图片当完整视频通过。
- 381已全文复审/关闭并整合根99c6bed，9dba72f接入四处合同：166交互/147业务图/64三联，保留旧148/111集合；新增18/36与9项preview Kotlin待云端。14项Python门禁和共源165文件/53可发现类通过。批准过期恢复场景不等于完整能力拒绝浏览器路径，后续仍需显式伙伴批准入口。
- 当前六线：375旧完整原型、383 Windows live AUTO、385共享UI精确新成功、387 Moonlight配置复审/接线、388固定图片OCR对照、389 Android冷启动/封存修复。原261/265报告WIP继续保留，S1/实际回执/120FPS硬件与VDD未完成。


## 2026-12-02 新共享成功与完整AUTO闭环接线（385–394）

- 385已全文复审/关闭：71dbb8f Shared UI push46749693379/PR46749708512均48类294项0fail/error/skip，370新增14及原280完整保留；主artifact15542860017 ZIP SHA999a9614250cf68ba97b968eb64a63cdb91bcf12c2d39a8555ea43d05b56d007。41类反例全部拒绝，精确源码/merge与实际Kotlin日志已核。
- f0e76a1 PR Engine46751462164因relay动态import control_plane_e2e时缺配套模块路径失败；392/807d3ba已精确复现并修复推dev，后续HTTPS九场景当轮被跳过。普通输入计数与真实probe门槛未改。
- 383已全文复审/关闭，83e360f整合56cbaae80a43895fd6259bc86fea5be226d44dd7并推dev，完整live实际AUTO+0→100音量、逐帧/context/decoder/final stats及清理白名单接线，21项Python/mock通过；真实同SHA两轮仍待云端及OCR修复。
- 原470/run46747375765 Android双ABI在源码归档catalog绑定失败（native已构建），377已修；最新完整media pending56cbaae/run46753400524。根801a701正负对照run46752544126成功；完整原型781由375跟进。
- 当前六线：375原型、387客户端配置复审/接线、388固定图片OCR云端对照、389 Android冷启动/退出封存、391显式伙伴批准后的配置拒绝/恢复浏览器路径、394 S1具体合同与时序模型。均文件先行，不联系运行代理。S1实现/完整当前媒体/120FPS硬件尚未完成。


## 2026-12-02 正式Moonlight配置接线与后续复审（387–402）

- Oreach已推36ef872da9da655c0e5195670a6e2f0d42a6d76d：379/387整合为c6a1f8f/36ef872，采用合法既有bridge进入非testOnly Moonlight decoder/renderer/Pacer目标配置。生产DLL与独立验证EXE均接同源producer、运行/attempt及完整native哈希，180秒超时明确失败，保留失败日志。集成71项Python回归及源码静态通过；配置26项/desktop80项和真实C++/媒体运行待此SHA云端。配置接受仍不等于持续120FPS。
- 388独立固定图OCR入口已按两次push接入。b4554d9/run46755017949/attempt1/artifact15543792986（ZIP SHA256 4c38d1003711c711f6a4c88e1534180f7572985deb690bde6c415666c12c0a92）真实执行默认PSM3与PSM11各一次，两者均未完整识别nonce和输入文本。原BMP和固定工具/模型hash保持；401依据实际窗口/编码/缩放/字体几何修复真实返回画面的可读性，不能猜参数或降低文字门槛。
- 389首次冷启动null-root/本次XML缺失重采样与退出后封存已交付4469876；75项Python和7组原响应重放通过，398进行独立复审，尚未合dev。双端13+3和单端59项真实执行仍待新候选。
- 391新增明确preconnect-approval两次Canvas批准路径，已本地整合b4ca85c；根计划168交互/157业务图/64三联，14项Python门禁及165共享文件静态通过。源码复现旧媒体notice锁住第二连接、手机取消遮住媒体原错，402独占修正式生命周期与相关回归。根此批等待修复一起推，不记录真实UI通过。
- 470f563/run46747375765终态失败：Windows native构建后package仍用旧catalog，377已修。56cbaae/run46753400524实际source-license成功，Windows native/Sunshine与Android双ABI正在构建；36ef872/run46755392137排队。保留运行中轮次，不取消以抢队列。
- 当前六线：375完整原型云端验收、394同批准流内切换具体合同、398 Android冷启动独立复审、400修复后HTTPS九场景真实证据、401 Windows返回画面可读性、402正式连接失败恢复。每项均先写任务再派发，工作树在.temp/agent-worktrees，原261/265报告WIP保留。S1实现及实际参数回执、当前完整媒体、原型视觉、120FPS硬件和合规VDD仍待完成。

- 398已完成独立复审并关闭，修复采样前Launcher ANR在dump期间消失会被忽略的真实逻辑漏洞；原389与后续修正合为0e84fd2/63238f8ff1d4d76fdcfa0412581b7ca5af6b1a70，已推Oreach dev。集成77项纯Python回归、AST/LF/YAML通过，Windows probe和所有其他job保持。新增设备结果仍待同SHA云端；后续实现等待394合同与402界面修复交付，其他运行owner不受干扰。


## 2026-12-02 返回画面与重连修复、S1公共合同（401–408）

- Oreach已推58104cb6b7c4966450ef1fe819a3751012935355，包含401/e0ebe46真实远端字体/窗口几何与402/bfc165a重连错误生命周期修复。原图7/8像素文字源已核，两种OCR均失败；新夹具保持原图完整随机字符串要求和两轮30秒媒体门槛。33项live Python回归与静态通过，新实际OCR待同SHA云端。402新增7项Kotlin回归，沿用既有类；静态共源摘要013b2cd725fa3fe1f762052eba3ff9afe42f84bf964c6b56ae23704997793ddd，真实301项结果待云端。
- 根81983ef新prototype push46753908563/PR46753919859在Python preflight失败：test_verify_domain成功XML漏381两个必需类。当前391再加第三类，405已在scratch复现旧6项中1失败/候选6项全过，保持每个preview类缺失拒绝；等375交还实际scripts后应用单文件补丁。
- 394最终572行合同与47项proposed model已交付/复审/关闭，接受ALPN显式profile+Tailnet46981、route epoch与18字节封套、最小paired-revalidation及严格实际回执Applied。403 Rust公共类型独立提交db481c1并接CI58104cb，6份完整样例与130Schema拒绝例、19份旧v1文件摘要通过；默认Legacy/空适配器，不等于S1运行完成。云端格式审阅46760320219已触发。
- 六条独占工作：375原型最终证据/修复，400当前HTTPS证据，404 Ornova媒体profile，406共享Kotlin C0，407 Windows真实decoder观察，408 Android真实decoder观察。父代理负责403公共Rust及整合。395–397完整平台/manager任务等待精确CONTRACT_SHA后派发；不得使用浮动dev或占用他人写集。


- 400真实HTTPS取证已完成/关闭：807d3ba/run46753006355/attempt1整轮success；artifact15545750724，53911 bytes，SHA cf2512bd19610cf1bf424eb78b65873c149a3407c5e87798243899f06aa04462。九场景每项1pass/0fail/0ignored/0panic，859条HTTPS请求核取消/撤销/同代重放/单方不可续租/到期/清理；96个直接断言位置，非每场景32。该精确HTTPS任务无剩余待验，不能当画面结果。
- 56cbaae完整媒体Sunshine实际编译失败为encoder.name的string_view传给const string&（video.cpp:2721/oreach_stream_modes.h:80），410独占最小补丁与来源hash/catalog修复；本次与377旧catalog问题不同。该批Windows在真实WASAPI音视频回归，Android双ABI和ABI运行已success，client在执行。
- 403 Rust公共合同已通过独立真实云端09c4ea7/run46761200839/attempt1，artifact15547797118（5033bytes，SHA2653888a7cf61ff32df148ed6c5a364d5d00d3b8f3b0a1b6151a033c3dd849c8），11项Rust合同实际全过。409入口隔离长媒体队列，旧/新Schema及格式门槛保留；默认未装配，不计S1媒体完成。完整根65项Python门禁已用405候选内存fixture全过，待375交还后实际应用。


## 2026-12-02 公共合同汇合、两端观察与正式六线实施（413–418）

- Oreach已推3fe448a0ac2fbef4ee32a7c67818c4ab6b8cf0a7，组合CONTRACT_SHA=dc900a0（Rust/Kotlin C0、两端native真实观察及云端名单）。Windows原getter导出门禁补齐，Android15类66方法保留原59及双端13+3；KotlinPTS统一u64并允许零frame，C0新增33回归，实际共享334方法等待精确产物核验。当前平台controller默认Unsupported，不能计S1运行完成。
- Ornova新profile已推73d5bd3，Linux真实Tests/Clippy通过，Windows/Android/TURN继续；Oreach manifest/lock已固定该SHA，云端回填来源run46764091226/artifact15549155585精确核验，仅Ornova source一行变更。Onexus保持012538b。
- 375最终根781b489两轮：push116/148、PR117/148交互通过，业务图69/111与70/111，64/64三联但64像素均未过；289共享浏览器和21JS全部实际通过。根修复7f1fe8已整合46cd394、证据26dbdc3整合72df4aa；新31JS及14滚动操作待新云端。405实际补成功fixture三类与逐类缺失，完整65Python全过；根当前计划168/157/64保留。
- 416独占正式UI按375原图修Tailnet canStart、disabled语义、手机行宽、横屏边距与桌面布局等明确差异，原型P只读。六线现在为395 core/tailnet、396 Windows同批准流切换、397 Android同VD切换、411 route epoch、412公共client缓存配对restart、416正式原型差异修复；每项先写文件、固定基线和互斥temp树，不联系运行owner。
