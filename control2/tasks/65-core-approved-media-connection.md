# 65：真实控制面媒体批准接入管理器

根 C:/Users/HEI/Desktop/MoFo-Remote(2)，Oreach dev2。先完整读CLOUD-ONLY、reports/49、53、57、58、59、冻结contracts/media-v1.md和core实际源码。先写control2/reports/65-core-approved-media-connection.md的方案，检查CRLF后实施。

独占：engine/core/**（含core/Cargo.toml）、engine/ffi/Cargo.toml、engine/ffi/tests/media_registry.rs、tests/media/manager/**、engine/ci/control_plane_e2e.py、engine/core/tests/**（重复包含无妨）、engine/ffi/src/trusted.rs。不得改其他ffi源码/平台registry（58已完成主代理会提交）、root engine/Cargo.toml/lock、media-api/media-client/media-transport、GoTS、UI/Gradle/workflows。禁止联系运行代理/派代理。主代理处理CI、平台装配和root workspace，不动你的范围。

1. 应用58 integration.patch里core入口及core/ffi manifest，核对lib现有变化，保留所有49真实控制面能力。transport-integration.patch目标media-transport由63活跃，禁止应用，报告需主代理待63完成应用。58媒体管理器源码已落地，你可修实际接缝/类型问题。
2. 按59报告142行后的最小接线逐项实现明确media_session申请、expected_grant批准，local pending approval必须绑定session/revision/peer/grant，诊断禁止升级。Ornova已固定f1ba4df三平台CI全绿。使用Grant传入connect_candidates_with_grant_cancellable，验证返回与邀请、对端证书/公钥一致。
3. 成功media_session取真实DirectSession进入ApprovedMedia/可撤销SessionLease，授权后的媒体对象不能进入diagnostic::serve抢读者。确保先分离58控制流再交57 acceptor/datagrams。给平台assembly提供清晰可信方法取出/保留媒体连接与管理器对象；不通过JSON传地址/指针/原生库路径。
4. routes discovery/connect明确业务grant，route_id在profile/target/peer/epoch/grant绑定，显式媒体动作新申请，旧诊断route不可复用。保持已有diagnostic JSON旧调用默认diagnostic_echo兼容61正在做的控制面UI；新媒体UI后续由平台owner接入。
5. 拒绝/关闭/过期/设备注销/profile退出到MediaSession.cancel_handle及租约撤销，停止中的资源由manager完成回收。当前OpenAPI120秒授权期限先遵守，不暗自续期；最终报告指出长期会话需明确续期合同，不声称完整远控已可用。
6. 对TS只保留真实runtime/Node/peer信息的可信接口，不能把transport_socket或诊断连接冒充ApprovedMedia。当前58只接DirectSession，TS媒体批准完整实现若需要新标准流程，报告具体缺口，不伪造QUIC或user_confirmed。既有TS诊断接口不坏。
7. 增加真实云端HTTPS两个Engine的媒体批准/正确grant/offer交换/撤销与诊断拒绝升级测试（无需媒体窗口可验证真实传输和控制帧）；保留49全部用例。运行仅GitHub，主代理统一推送。

执行：严禁本机编译/运行/安装媒体、APP或网络测试，禁止本机runner；只静态解析/rustfmt/Python文件合同检查。不要Git写入，不更改依赖版本，若需新增依赖固定并在报告注明。最终文件列表、API签名、云端命令、静态验证与未完成项详尽；不将静态或诊断成功计为四方向远控完成。
