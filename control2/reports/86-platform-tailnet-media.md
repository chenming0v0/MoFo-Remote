# 86：Windows/Android 正式平台接入 TailnetMediaOwner

## 交付状态

2026-11-29。已完成任务86独占范围内的实现、测试源码、静态解析和源码审查。Windows/Android正式入口复用同Engine的79批准与MediaManager，领取真实TailnetMediaOwner，接入new_tailnet及现有host/client后端。Oreach基线为dev2/ac7ff0088572f54b6c7a04ffa74317a8f1e9a164。

本轮修改26份Oreach文件（16份既有、10份新增），另有本报告。没有执行本机编译、类型检查、测试runner、应用、模拟器或媒体运行。没有Git写入、提交、推送，也没有联系或派遣代理。云端编译和真实平台媒体结果仍待主集成方统一执行；本报告不将静态通过计为编译或媒体通过。

## 实施前方案与依据

开始前完整读取任务86、CLOUD-ONLY、report71/74/75/79和contracts/media-v1.md，核对core真实owner、批准状态、manager授权/控制读者，以及两个平台FFI、秘密存储、Surface/Projection和回收源码。初始独占范围diff --check通过，目标文件UTF-8/LF、无CRLF。373个文件hash基线及目标原件副本位于 `C:/Users/HEI/.fastctx/world/conversations/codex-c612c5d2/scratch/`。

1. 保留两个平台现有UniFFI binding字段和方法。Rust按同Engine的真实tailnet_media get识别来源并精确匹配route/session/stable peer/角色/generation；没有对应Tailnet会话时继续原QUIC活引用路径。空profile或普通JSON不能建立授权。
2. 长期保存真实owner，验证owner.validate/role/snapshot和同一lease，接new_tailnet、RouteKind::Tailnet、真实host hooks与pairing_control；client继续等待同manager的received_offer，不重复authorize或启动批准TCP读者。
3. 取消先撤销owner，stop/Closed、线程join、manager retirement、proxy shutdown成功前保留所有者；busy保留原任务编号、代理和平台资源。Android系统权限和capture回调核对活owner及真实媒体上下文。
4. Tailnet秘密和host状态使用独立本机登录身份namespace；Surface按authorization挂载。添加边界测试源码和静态检查，云端运行交接主集成方。

方案已先写入本报告再修改源码。实施过程中只读发现85已增加兼容的source/tailnet字段，平台随后消费实际字段；没有修改85的共享代码。

## 实际可信接线

### 来源、领取与业务材料

`assembly/tailnet.rs`新增私有TailnetApproval。它向同Engine内部请求 `tailnet_media {op:get,session_id}`，仅 `not_found` 回退原QUIC引用验证；已存在但pending、terminated或错配的Tailnet会话直接拒绝，不降级。

检查source=tailscale、protocol=oreach-tailnet-media/1、transport=tailscale、grant=media_session、status=media_authorized、state=active、media_ready=false，以及route/session/peer_id/peer_device_id/role/generation。TS传入的profile_id和peer_public_key必须为空；不存在真实批准时空字段仍被拒绝。记录core生成的current_node、local_generation、两端地址和stable peer，后续owner.snapshot必须与其一致。

Windows在独立授权线程领取，Android在既有受控begin路径领取。`take_tailnet_media`调用后立即把不可Clone的owner放进长期Arc所有者槽；后续失败仍保存在原Job。每次使用复核owner.validate、owner.role、route、snapshot、descriptor和lease Arc身份。取消标记在领取前到达时，迟到owner登记后立即cancel。领取之前的错误匹配不会消费真实route。

`new_tailnet(owner.binding(), owner.lease(), requirements)`使用实际Node、地址和容量；Android传入Job保留的同一lease Arc。route_kinds为Tailnet，close_transport调用真实proxy.shutdown。host使用原有bind_route/pairing_completed hooks；MoonlightClient仍接同manager的pairing_control。client先等真实received_offer并validate_for当前lease，再装配或启动媒体。没有重做authorize，没有transport_socket授权提升，没有新增网络读者。

原QUIC的new_quic_readers、独占incoming/Datagram交接和MTU等待保留；Windows原MTU片段及Android迁移后的QUIC传输片段与开工副本逐字节比较一致。Android安装路由逻辑移至新route.rs，避免继续扩大runtime模块。

### 生命周期与系统权限

Windows/Android Job均持有批准、lease、proxy关联。cancel不等待start锁，先置取消状态并调用owner.cancel。Windows还修正线程创建失败的编号保留：Job先入槽，再spawn；失败返回可查询/回收的原授权编号。

release沿既有真实流程执行stop、等待Closed、等待授权/路由线程退出后join、manager retirement和proxy shutdown；任一步busy/错误保留对象。只有这些步骤成功才清除秘密scope并标记released。owner仍在该Job中，直到成功回收后的下次替换或Engine释放；Kotlin继续持有窗口/Surface/capture，直到登记注销成功才释放。没有在临时装配函数结束时drop长期owner。

Windows Surface仍在target产生前创建、登记，Android仍按authorization挂载Surface。Android在打开本次录屏授权前、系统结果回来登记capture前，均调用androidMediaIsAuthorized并在IO协程核对活授权。原isAuthorized链路经Job.check进入真实Tailnet owner校验，同时验证平台token、host角色、同一lease、实际HostPrepare关联的media/session/generation；未绑定上下文时仅允许0/0。减少了同次回调中的重复原生身份查询。旧系统授权回调仍受sessionSerial和cancelled门控。

### 秘密和host状态隔离

客户端DPAPI/Keystore键使用：

`tailnet/<base64url(JSON数组[current_node,local_generation,stable_peer_id])>/gamestream/v1/...`

材料来自同Engine真实批准，并在实际owner领取后再次核对；不使用空profile作为namespace。current_node是core随机runtime epoch，本地登录代次允许真实初始值0。两端地址同时用于活身份匹配，不用地址充当stable peer。

同一Tailnet namespace用于host持久状态：Windows以安装配置的私有data根加入namespace后构建HostPaths；Android为 `private_data/<namespace>/host`。TS的host及hooks使用此实例，Androidcapture能力探测也指向同一实例；完整回收前保留。原QUIC profile scope和高级手动邀请行为保留。没有记录PIN、私钥或认证key。

## 新增导出与共享接口

- 新增纯Rust可信方法：`Engine::take_tailnet_media(&self, route_id: &str) -> Result<oreach_core::tailnet_media::TailnetMediaOwner, EngineError>`，位于trusted.rs，转发同Engine core入口。
- **没有新增UniFFI导出、UniFFI record字段、普通JSON授权操作或C ABI符号。** 原mediaRouteTakeover/mediaAuthorizationStatus/mediaStartAuthorized/mediaAuthorizationCancel/mediaAuthorizationRelease及Android对应方法原样使用。lib.rs和platform registry均未修改。
- MediaPlatformPort接口保持不变。消费85已实际加入的 `MediaAuthorization.source`、`tailnet`，两个平台映射要求：Tailscale来源须profileId/peerPublicKey为空且tailnet非空；ControlPlane来源须profileId/peerPublicKey非空且tailnet为空。
- 85提供的routeId/sessionId/peerDeviceId/role/generation/expiresAt来自79完整已批准view，source为MediaAuthorizationSource.Tailscale，tailnet为真实TailnetMediaIdentity。Rust以route/session取回真实owner并验证，不要求Kotlin传入或伪造公钥。
- 共享层无额外字段变更要求；host监听、明确申请/审批、get/sessions轮询和终态处理继续由85负责。默认后端、QUIC批准和高级邀请入口保留。
- 主集成方按74/75流程在云端重建Engine与平台包；本轮没有改变UniFFI公开签名，云端重新生成绑定即可沿用现有入口。

## 测试源码与已执行静态结果

新增7项Rust测试源码：4项普通单测（逐字段错配/缺失拒绝，身份类型/transport_socket拒绝，peer/runtime/login namespace隔离，JSON与空profile不能创建owner），2项ignored真实tsnet云端用例（pending/错配不消费、一次领取、撤销；取消抢先领取、busy保留owner），1项双平台FFI未批准描述拒绝集成测试。

新增3项Kotlin测试源码：Windows两项覆盖真实字段映射、来源混用拒绝、Surface先于target、release busy保留窗口及晚到授权编号取消回收；Android一项覆盖stable peer/ULong/host角色映射及来源混用拒绝。原25份FFI/桌面/Android测试文件hash全部保持。上述runner本轮均未执行。

已执行：

- `tests/media/app/check_tailnet_static.py`：本轮26份文件完整Rust/Kotlin语法树、Python AST、UTF-8/LF、无BOM/CR/尾随空白、末尾换行、可信接线和回收顺序静态检查通过。
- 既有Android `check_static.py`：89份文件、72棵Kotlin/Java/C++/Rust语法树，ERROR/缺失节点0；ABI合同hash检查通过。
- 固定绝对路径Rust 1.100.1的rustfmt `--edition 2021 --config skip_children=true --check`，本轮17份Rust全部通过。没有调用Cargo/rustup或安装工具。
- 独占范围只读git diff --check通过；原测试hash、Windows QUIC MTU和Android QUIC传输片段比较通过。
- 保护范围core、media-transport、host/client、冻结media-v1合同及原生ABI、lib.rs均保持基线hash。观察到共享app/src和engine/Cargo.lock被并行任务更新，已记录为concurrent_changes；没有编辑、还原或冒认这些修改。

证据目录：`C:/Users/HEI/.fastctx/world/conversations/codex-c612c5d2/scratch/`，包含baseline86.json、original/、static86.json、android-static86.json、review86.py、changes86.json。静态结果明确写compiled=false、application_tests_run=false、media_run=false。

## 云端交接

详细命令、真实环境变量及前置条件见 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/app/TAILNET86.md`。基于主集成方整合本轮文件后的固定SHA运行，不能以ac7ff00旧ref结果代替。

1. Windows云端执行oreach-ffi类型检查、原control_plane/media_route_takeover回归、新tailnet单测和tailnet_route_boundary。普通tailnet单测预期4通过、2 ignored。
2. 真正GitHub hosted环境提供79的testcontrol/DERP、真实tsnet动态库及三项OREACH_TSNET_TEST_*变量，运行 `assembly::tailnet::tests::cloud -- --ignored --test-threads=1`，预期2通过、0 ignored。保留JUnit/日志与固定SHA；这些用例验证批准/所有权，不加载媒体后端。
3. Windows沿74构建最新DLL、绑定和真实媒体stage，执行原测试及新增两项桌面用例。Android沿75执行arm64/x86_64类型/链接、UniFFI/JNI/R8与instrumentation，增加TailnetRouteMappingTest。
4. 在真实云端双端执行Tailnet双方明确批准的Windows/Android四方向host/client：首帧/持续呈现、配对/offer/Surface/Projection等待取消、退出/重登录撤销、旧token/media/generation拒绝、busy重试、完整停止及资源注销、同peer跨登录代次配对状态隔离；保留原QUIC/MTU门禁。API34+按现有仅观看能力验收。

本轮没有新增manifest/lock依赖或workflow要求；79/75依赖已由主流程提交，锁刷新由主流程处理。平台编译、native链接、真实首帧、输入/声音及系统资源回收都尚待以上云端结果。

## 精确修改文件

以下26条均为本轮Oreach文件的绝对路径；另有本报告。完整SHA256见changes86.json。

- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/TailnetRouteMappingTest.kt`（新增）。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaBindings.kt`。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaCoordinator.kt`。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaRouteMapping.kt`（新增）。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/DesktopMediaSecrets.kt`。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaBackend.kt`。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/TailnetMediaPlatformPortTest.kt`（新增）。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/android_assembly/api.rs`。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/android_assembly/binding.rs`。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/android_assembly/job.rs`。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/android_assembly/lifecycle.rs`。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/android_assembly/mod.rs`。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/android_assembly/route.rs`（新增）。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/android_assembly/runtime.rs`。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/android_assembly/secrets.rs`。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/assembly/authorization.rs`。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/assembly/control_plane.rs`。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/assembly/mod.rs`。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/assembly/tailnet.rs`（新增）。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/assembly/tailnet_cloud_tests.rs`（新增）。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/assembly/tailnet_tests.rs`（新增）。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/assembly/windows.rs`。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/trusted.rs`。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/tests/tailnet_route_boundary.rs`（新增）。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/app/TAILNET86.md`（新增）。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/app/check_tailnet_static.py`（新增）。

签名：小辰 / 任务86，2026-11-29。源码实现与静态复核完成；编译和真实运行待云端验收。
