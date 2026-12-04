# 37-media-02：GameStream六通道QUIC与Tailnet代理

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，实现根 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。先读报告36§4–5/§8、00合同、35标准传输任务的最终公开接口。禁止其他组、代理联络/再派代理、Git写和本地编译；GitHub验证由主代理/07触发。本任务不得定义新的安全握手/加密协议。

## 唯一可写范围

`engine/media-transport/{Cargo.toml,src/lib.rs,src/route.rs,src/ports.rs,src/tcp_proxy.rs,src/udp_proxy.rs,src/quic.rs,src/tailnet.rs,src/control.rs,src/limits.rs}`；`tests/media/transport/`。不改Ornova/35、tunnel/08、媒体codec/01/04/05、公共API/00和顶层构建/07。

## 前置与确切接口需求

35必须提供经身份校验且业务授权完成的session，以及`open_bi/accept_bi/send_datagram/read_datagram/max_datagram_size/close`语义和取消。00提供SessionLease、MediaOffer、RouteLease、LocalGameStreamEndpoint。实际命名以35为准，写薄适配，不维护第二套quinn版本和TLS身份。35未完成时实现本地代理与接口合同，真实QUIC验收必须等待其交付，不能用旧Ornova DATA封装冒充完成。

## 端口及连接算法

1. 固定B相对端口：TCP B（HTTP）、B−5（HTTPS）、B+21（RTSP）；UDP B+9（video）、B+10（control/ENet）、B+11（audio）。B+1管理UI禁止转发。依据`.temp/Sunshine/src/{nvhttp.h,rtsp.h,stream.h}`，不额外开放老GFE端口。
2. 受信业务通道商定B；client尝试实际绑定全组loopback端口，host准备相同B的Sunshine。端口冲突就在启动前重试另一组，启动后冲突返回port_in_use；不能悄悄改变一侧端口而保留serverinfo中旧端口。
3. 本地代理SERVER_INFORMATION.address指本地监听IP，原始HTTPS/RTSP字节透传。common-c从sessionUrl0解析RTSP端口、从SETUP读取UDP端口，故同base策略使加密内容无需改写。未来异base只接01的目的地址映射钩子。
4. 每条TCP新连接对应独立QUIC双向stream，先发有界JSON头`{v:1,media_id,channel}`并长度前缀（u32大端，最大1024），再透明传字节；双向半关闭、取消、错误传播一致。拒绝未知channel/旧session/generation，再决定是否打开本机端口。
5. 每路UDP绑定client服务端口，学习common-c临时源端口；host用每会话每通道独立的已connect UDP socket发送到Sunshine，以真实ping建立回包端口。对端数据回同一映射；回复不发回代理自身，不跨会话串流。停会话后立即销毁映射和socket。
6. QUIC DATAGRAM封套固定10字节：v:u8、channel:u8、media_id:u64 big-endian，后接原始UDP包；channel固定3=video/4=control/5=audio。保留数据报边界，不自创分片、重传、nonce、AEAD或replay窗口。ENet仍接收原始UDP。
7. 一条已认证QUIC session的datagram reader只有一个，02内部按media_id/channel分发；若35也有其他datagram消费者，由35提供dispatcher，禁止两个consumer同时read_datagram抢包。
8. packetSize初始1024，显式REMOTE。开始前检查max_datagram_size及最大实际各通道包长，含封套；video按16字节对齐下调，不能静默截断。用实际音频/文本/ENet协商包验证边界；超限如无法通过协商MTU修正，返回明确mtu_unsupported并附捕获长度。
9. 有界队列/限龄：video最多64包或50ms（先到者触发丢弃），control/audio独立预算；背压不会阻塞关停。控制包仍走DATAGRAM由ENet可靠化，避免视频可靠流造成积压。统计dropped/oversize/queue_age和route类型。
10. 网络代理仅目标固定loopback白名单，拒绝任意远端指定IP/port；配对阶段也必须先有00/35批准的SessionLease。通路取消即使媒体线程尚未返回也能关闭listen/复制任务。
11. `tailnet.rs`消费08的用户态TCP/PacketConn接口，实现同端口代理；不把普通system socket拨号Tailnet IP当嵌入。Tailnet路径已有标准隧道保护，不重复强制QUIC层。

## 云端测试

提供真实TCP/UDP端点和真实quinn两端测试：六通道并发、半关闭、取消、端口冲突、临时源端口回包、payload含零字节、不同长度UDP连续发送/收取、不同session隔离、超MTU失败。添加可调1%丢包/乱序转发fixture，观察真实common-c+Sunshine能持续媒体/恢复IDR，不在测试中伪造已呈现帧。

07运行`run_e2e.py --case windows-loopback --route quic`，客户端呈现与host窗口输入反馈必须同时通过；代理字节往返仅是局部证据。Android双AVD使用经10.0.2.2到runner的UDP转发器连接真实QUIC两端，不能用adb TCP forward假装UDP已通。公网STUN/NAT打洞由35另验，不从loopback推导。

交付：RouteLease接口实现、端口表/媒体业务封套精确定义、运行证据、真实阻塞。无需泛化网络风险审查，只处理会妨碍本次媒体闭环的实际问题。
