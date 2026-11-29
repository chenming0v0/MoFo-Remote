# 对照组恢复状态

## 禁止混淆
当前 cwd 是 `C:/Users/HEI/Desktop/MoFo-Remote(2)`；另一组在不带 (2) 的目录，绝不读写其实现。四仓实际 Git 元数据都独立。本组全部 dev2；main2 有分支保护（PR + branch-policy，同仓 dev2 来源）。main/dev 不动。

## 已完成
- 四仓 baseline tag: snapshot-control2-20261129；基线 SHA 见 BASELINE.json。
- 六份探索任务已派发，报告在 control2/reports。第一轮只读，除指定报告外不修改代码。
- 用户追加 OpenAPI 要求：先派单独代理规划，任务书 tasks/07-openapi-plan.md；尚因六代理并发上限而未成功派发。第一个探索代理完成后关闭其槽位并立即派发。
- issue: 主仓 #2 隔离流程、#3 许可修正；Onexus #1 隔离、#2 OpenAPI；Ornova #1、Oreach #1。
- 主仓 CI d7c9237 对应 run 46215490985 成功；上一轮 46215238778 因旧 .gitmodules ./ 地址错误失败，已修成 ../。
- scripts/verify_delivery.py 验证四组组件和云端清单/格式/来源，当前空目录测试如预期失败。

## 六探索代理 ID
01-android 01a22516-09a0-7ac2-970f-27a511bf9f9f
02-windows 01a22516-055c-76f0-a397-09da27369a8d
03-cf 01a22516-083d-7ac0-ad98-bd7bc942c68d
04-rust 01a22516-06ba-77c3-be20-22125c5f7040
05-protocol 01a22516-0b18-7553-9b21-1389267b8e55
06-ui 01a22516-0cac-7eb0-a98e-056b0ad847ea

## 下一步
等探索最终报告；不得发消息打扰运行中的代理。完成后先读报告再关闭槽位，启动 OpenAPI 规划。六探索全部回来后敲定跨模块契约和第二轮实现任务书，第二轮新代理按不相交文件实现；主要代码交给代理。构建只在 GitHub。最后独立审查、云端失败修复、dev2→main2 PR、三仓预发布、下载四组 artifacts、Python 二次验证、交付表格。没有完成不要自行结束。

## 实现轮已启动
第一轮六代理均完成并关闭；报告已读。OpenAPI代理 01a2252e-f053-7251-ae8c-0c3ad5607f6d 正在规划。
第二轮：11-protocol 01a22534-9839-7231-a7ef-a84593634b02；12-engine 01a22534-94e1-7761-9a7a-48c680c040b3；13-ui 01a22534-96a1-7501-94cb-9e30148bde38；14-android 01a22534-99db-73b3-9557-d646b099395c；15-windows 01a22534-9345-7fd2-a437-7965a899cdbc。
共同接口锁定在 IMPLEMENTATION-CONTRACT.md，版本选Android报告稳定组合（miuix0.9.4）而非UI报告RC。协议crate的DirectListener/DirectSession、FFI Engine.request JSON、common EnginePort/SecretStore均已写固定签名。不能打扰运行代理；结果回来后审查再更改。OpenAPI完成后释放槽位启动CF，然后有槽位启动Rust Onexus，后端必须共用OpenAPI。

## 签名与发布状态补充
固定Android预览签名已生成并放入本机忽略目录 .local/control2-signing，Oreach GitHub四个CONTROL2_签名secrets已配置（不得读取或输出值）。公开证书指纹见SIGNING.md。主仓草稿PR #4 https://github.com/chenming0v0/MoFo-Remote/pull/4 已关联聊天；当前两项检查通过。OpenAPI计划草案与报告已出现但代理仍运行，等最终报告后关闭槽位再启动16-cf。17-onexus任务书已准备，后续有槽位就启动。不要提前改正在工作的代理文件。

OpenAPI代理已完成并关闭；CF实现代理 01a2254b-98a0-7be1-8261-f158aed1ed8f 已启动。17-onexus仍待有空槽位。

Windows代理15已完成并关闭，报告control2/reports/15-implementation.md。主代理阅后修复windows-control2.yml SDK包名android-37→android-37.0，其他源待集成CI。Onexus Rust实现代理17已启动：01a22563-4513-78a1-8b43-b2d17b2dd04d；CF16继续运行。所有实现完成后第三轮审查任务21-24已备好。

## 实现报告与审查进度
12-engine、13-ui、14-android、15-windows均完成，代理已关闭；完整报告为12/13/14/15-implementation.md，已读取。11-protocol仍运行；16-CF和17-Rust Onexus运行。
Oreach应用独立审查23已启动：01a22567-b35e-79b2-83e6-e3dacec5adff，源码只读+临时复现。注意用户规则：不得在审查代理运行期间改其所审源码，等最终报告确认后再修改。
已发现集成待核验：Windows workflow UniFFI0.33仍--library旧参数；JVM目标17消费miuix Java21；Ornova serde旧版与engine精确新版可能需要统一；Android release要求已提交lock，先跑engine取得lock再正式打包。不要本地编译。协议完成后先提交push Ornova云端测试，再Oreach锁定rev并push。所有报告仅静态结果，尚无子仓CI成功证据。

## 首轮云端真实结果
Ornova已推125064e，CI46222072148失败（Linux network短accept测试294行WouldBlock；Win/Android Clippy chunks_exact→as_chunks）。Oreach已推6d79e09，Engine46222184893失败serde精确版本冲突；Android46222184880失败setup-android默认tools包已移除。详见CI-STATUS.md与.local/control2-ci日志。审查代理21=01a2256c-8370-7653-b550-671f284f7e7a，23=01a22567-b35e-79b2-83e6-e3dacec5adff，24=01a22569-1d8b-72c0-91f8-822889d6773b；尚在运行，不能改所审源码直到最终报告。11实现代理已关闭。Ornova lock artifact已可下载，统一serde版本后需重生成。

## 最新用户纠正（最高优先级）
用户要求全部正常使用才算完成，诊断预览不能终结任务；另加Win/Android高保真Web预览，共享真实miuix UI持续一致。18原型代理01a2258a-88cf-7843-b219-52f09ceb0a57已派。
用户禁止自己搞整套密码协议：自定义H1-H4/HKDF/AEAD组合路线撤销（D008）；不再派31旧协议修复。19标准传输规划代理01a2258a-8a4d-7da2-8115-82e9ce4fecd3已派，优先成熟TLS1.3/QUIC实现，辰转星只扩展业务发现/授权/协调。Issue Ornova#4。
21协议审查已结束并关闭，报告21-protocol-review.md已读；18个Win Rust测试通过但探测丢ACK有实际问题，旧握手不继续扩大。23应用审查仍运行；24交付审查已完成并关闭，4问题已派33交付修复01a2257f-6bd9-7363-9d4d-849573c77d0a。
CF16完成关闭，提交294dcd6；云端46223817744通过OpenAPI但TS类型/Cloudflare测试模块失败，34CF修复01a22585-020c-7d12-bf58-5940d68cbd1f运行。Onexus Rust17仍运行。已下载CF package-lock与旧Ornova Cargo.lock到.local/control2-ci/locks，正式源未回填。根主PR4、Ornova PR3、Oreach PR3均draft附到聊天。

23审查完成已读并关闭；32应用修复代理01a22593-dc29-7d10-90a9-7a77563cb497运行。34CF修复完成已读关闭；17Rust实现完成已读关闭，合并CF锁与修复后Onexus推送a8ac7a2触发CF/Rust CI。22后端审查代理01a22595-6bdc-71e1-83eb-4aecd100067a运行，禁止期间修改Onexus源码。33交付修复完成已读，48纯Python回归通过，需各云端workflow补build-info字段和规范外层发布包，详见33报告。

36媒体集成规划代理01a22596-d317-7240-be0f-611fedcab6de运行。用户新增深色miuix磨砂渐变、四导航与线路/账号展示要求已落control2/UI-REQUIREMENTS.md、D009、Oreach Issue4。40-shared-ui-refresh任务待32修复完成后派发；别给运行代理发消息。CF云端14测试+构建成功46225377563，但下载包漏隐藏.gitkeep不满足hash全量验收。Rust46225377572依赖冲突待统一。Onexus PR4草稿已附到聊天。

32应用修复已提交687bc52并push；40共享UI实现代理01a225aa-b74d-7e33-b65d-9611ce90cbe0运行，仅commonMain/commonTest/app gradle。42进程内TS任务书已准备，后续槽位启动，优先成熟官方tsnet而非自制密码协议。

19标准传输规划已完成已读关闭；D010/Issue4采纳，35实现代理01a225b7-a361-7ef1-9915-f451a1435ba4运行，范围见35-execution-scope。42 TS实现代理01a225ad-5e8d-77b2-aa21-aac336e4d2de运行。主代理已补两平台cloud完整归档和Windows run_attempt，纯Python归档样本通过，报告41-oreach-package-integration。协议和UI/TS仍在修改，请只stage你自己完成的文件。

18原型实现已完成已读，35文件+prototype workflow；首次CI先使用已提交Oreach ae0127e（旧UI，32修复），40新UI完成后更新gitlink。共源Wasm工程首次构建/Playwright待验。主代理更新IMPLEMENTATION-CONTRACT移除旧D004路线、README区分目标与实际，FEATURE-ACCEPTANCE逐项记录整体缺口，43协调/44后端任务已备。

22后端审查最终完成已读关闭，44修复代理01a225de-d9ff-7aa1-8b01-fb83b0ca1b3a独占Onexus。18已close；首次prototype构建和Shared UI配置失败已定位并由主代理修配置，源码业务仍归40。主代理可维护preview(18完成)、平台workflow和androidApp/build.gradle，但不得改35/40/42/44运行范围。

## 恢复记录：媒体合同与共享UI集成
- 36媒体规划与40共享UI代理最终完成、报告已完整读取并关闭。D011采用随包受控Sunshine子进程，Oreach Issue5已记录。
- 40源码已限定范围提交；shared-ui旧run46231233990失败于desktopMain accessor，已改getByName。
- 原型run46231238431失败于Kotlin Node下载仓库与FAIL_ON_PROJECT_REPOS冲突。
- 新运行45合同阶段A Galileo=01a225ec-dac3-77b3-bcab-237cb7825e8f，仅media-api/公共C ABI/contracts；46构建基础 Leibniz=01a225ec-d935-7480-91c2-e874b61e5fb8，仅媒体锁/脚本/独立workflow；47原型 Sagan=01a225ef-0a17-7cb0-900a-23c13ef885cc，仅design-preview和prototype workflow。
- 35/42/44仍独占原范围，禁止联系运行中代理或混合提交其未完成源码。根出现未跟踪.github/workflows/tunnel-control2.yml，可能42路径写偏，等其最终报告再核对。

## 用户最新限制：媒体仅云端运行
用户明确禁止在当前设备安装、运行或调试Moonlight/Sunshine，详情CLOUD-ONLY.md。本轮只读进程名快照未发现sunshine/moonlight/oreach进程；未杀其他组或用户进程。活动任务书已追加此限制，未来任务同样必须携带。本机不能作为自托管runner。

## 恢复记录：云端成功与媒体推进（07:40 UTC附近）
- 四仓仍dev2，main/dev未动。Onexus d15ec3a修复Windows UTF8及SQLite夹具连接关闭并纳入云端Cargo.lock；Oreach新增50配对信任及媒体生成物格式/SDK/归档修复，确切SHA请git log。
- Ornova dbc2145 push46235912639/PR46235915689成功；Oreach82d515b共享UI46236699775成功；Onexus80bab22 CF46236701729成功。不能据此宣称整个媒体产品完成。
- 48协议审查完成已全文读取关闭；两个P2：邀请reserved/consumed后失败吞没、STUN discover取消不响应。50配对UI完成已全文读取关闭，新增17例待云端，原34例保留。
- 新53 Ornova审查修复/媒体流DATAGRAM代理Boole=01a22635-c252-7360-911f-fe5be04eaac5；54 Windows客户端呈现代理Copernicus=01a22635-c42b-7243-a609-488d179b3bfa。均严禁本机编译/媒体运行。
- 46/49/51/52原代理继续，不联系运行中代理。任务49报告虽已出现但未获最终完成，不能整合其独占文件。
- 47原型已完成关闭；主代理将DemoEngine补齐50要求的protocol/peer_public_key及可选pin，仍为标识清楚的演示数据。
- 引擎82d515b锁已下载 .local/control2-ci/engine-lock-46236699674（250包）；49正在改Cargo.toml，暂未回填engine锁，后续须新云端生成与固定。媒体schema本机缺jsonschema依赖，完整验证交CI；生成器字节一致和Rust格式检查已通过。

## 恢复记录：08:55–09:05 UTC
- Ornova f1ba4df 媒体协议三平台push46244469348/PR46244474076全绿。Onexus fe4f8d6既有CF/Rust全绿；59后端媒体grant新代理Kuhn=01a2268f-03cb-73f0-96cc-92cab16c1eaf独占相关OpenAPI/会话源码。
- Oreach 8c22c5e最新；51公共Moonlight和54Win呈现最终报告完整读完并close，准备限域装配。55/56/57/58仍运行，不联系。
- Engine46244481299失败于旧tailscale空payload测试仍预期unsupported，实际invalid_input；需保持无配置能力为false并验证合法status路径。Windows46244481431 WiX103尚缺详细原因；重放jpackage因相对目录错误未成功，下一步修采集路径。media-source46244481298失败URL空字段，交60构建集成。
- 根原型Canvas偏移/定位修复待提交；已有51/54/52源码等待真实编译及画面，不能宣称完成。
