# 57 · GameStream 六通道媒体代理

## 实施前方案

2026-11-29。已读取任务57、CLOUD-ONLY、37-02、报告53/49/42、报告36§4–5/§8、45冻结的media-v1合同与backend.rs，核对Ornova媒体源码、tsnet Node/Socket及Go桥实际行为。写入前 Oreach git diff --check 通过，公共依赖源码为LF；media-transport及transport测试目录原本不存在。

1. 新建oreach-media-transport，消费公共GameStreamRoute/RouteResource，使用SessionLease、RouteOpenRequest及RouteLease验证。构造器注入已获媒体业务授权的真实MediaSession或tsnet Node与固定peer；不把49的diagnostic_echo转换为媒体授权。
2. 六端口取ChannelPorts::from_base，默认47989，client实际持有完整loopback监听组；失败整体回收并返回port_in_use，不单侧重选B。host目标仅为验证后的loopback六通道。
3. QUIC仅调用53的MediaSession；独占DATAGRAM与stream acceptor，按不可复用wire ID/generation分发。TCP有界冻结JSON头后透传，FIN保留反向；UDP每路host独立connect socket，client固定首次合法临时源端口，原始数据报封套、独立限额/限龄队列、超MTU明确终止并报告长度。
4. tsnet仅使用用户态Node::dial/listen及Socket::read/write，以实际peer地址校验入站；原始TCP/UDP字节通过相同本地代理。当前42接口缺少Socket写方向半关闭；在调用处明确Unsupported，不以close冒充FIN，也不引入改变冻结字节流的额外分帧。此项交由tunnel owner补API。
5. open/close异步trait通过专用工作线程执行阻塞操作；取消唤醒队列、关闭TCP/tsnet句柄，短时限读循环观察租约撤销；close等待工作线程回收。写真实双端QUIC/tsnet测试与独立云端入口及可调丢包/乱序fixture，不在本机执行。
6. 本机仅源码/文档编辑、静态解析、文件/hash检查。禁止本机编译/媒体测试、Git写、代理联系或派发；只写media-transport、tests/media/transport及本报告。

## 交付状态

已写入真实Ornova QUIC六通道代理、真实tsnet Node/Socket六通道字节桥接、端口与租约生命周期、UDP队列/MTU处理以及云端双端测试源和独立入口。本机只完成Rust/Go格式与语法解析、Python AST、TOML、UTF-8/LF/hash及差异检查；未执行Rust/Go编译、测试程序、网络/媒体运行，也未触发云端任务。因此本报告交付的是源码和验收入口，没有云端通过记录。

**完整57合同尚有真实缺口：42当前Socket不提供写方向半关闭。QUIC已实现双向FIN；tsnet字节桥接在需要向用户态TCP发送FIN时返回Unsupported并终止该route，不能标为tsnet完整媒体可用。** 独立`tailnet_fin_contract_gate`保留真实失败门禁。详见后续owner签名需求。

## 文件与依赖

本轮写入仅为：

- `Chenova-Oreach/engine/media-transport/Cargo.toml`与`src/{lib,error,ports,runtime,limits,control,route,quic,tailnet,tcp_proxy,udp_proxy}.rs`。
- `Chenova-Oreach/tests/media/transport/{Cargo.toml,support.rs,quic_routes.rs,tailnet_routes.rs,unit.rs,run_cloud.py,udp_impairment.py,README.md,cloudcontrol/control_test.go}`。
- 本报告`control2/reports/57-media-route-proxy.md`。

crate名`oreach-media-transport`；直接依赖`oreach-media-api`与`oreach-tunnel`相对path、`ornova.workspace = true`及`serde_json = 1.0.154`。没有新增quinn/rustls/TLS身份或加密协议。根workspace当前仍需由构建owner注册`media-transport`，并把Ornova rev切到任务53已修复编译后的提交。独立云端入口复制实际53源码并在临时workspace以path关联，避免旧dbc2145缺少媒体API造成假接线。

## 冻结构造器与适配签名

```rust
pub struct DatagramRequirements {
    pub video_overhead: usize,
    pub max_audio_payload: usize,
    pub max_control_payload: usize,
    pub requested_video_packet_size: u32,
}
pub struct MtuPlan {
    pub max_datagram_size: usize,
    pub max_udp_payload: usize,
    pub video_packet_size: u32,
}
impl DatagramRequirements {
    pub fn negotiate(self, max_datagram_size: usize) -> MediaResult<MtuPlan>;
}
pub struct TailnetBinding {
    pub runtime: oreach_tunnel::TunnelEngine,
    pub node: oreach_tunnel::Node,
    pub peer_id: String,
    pub peer_ip: std::net::IpAddr,
    pub local_ip: std::net::IpAddr,
    pub max_datagram_size: usize,
}
impl GameStreamProxy {
    pub fn new_quic(
        session: ornova::MediaSession,
        lease: Arc<SessionLease>,
        requirements: DatagramRequirements,
    ) -> MediaResult<Self>;
    pub fn new_tailnet(
        binding: TailnetBinding,
        lease: Arc<SessionLease>,
        requirements: DatagramRequirements,
    ) -> MediaResult<Self>;
    pub fn mtu_plan(&self) -> MtuPlan;
    pub fn statistics(&self, route: &RouteLease) -> MediaResult<RouteStatistics>;
    pub fn shutdown(&self) -> MediaFuture<'_, ()>;
}
impl GameStreamRoute for GameStreamProxy {
    fn open(&self, lease: Arc<SessionLease>, request: RouteOpenRequest,
        operation: OperationContext) -> MediaFuture<'_, Arc<RouteLease>>;
    fn close(&self, route: Arc<RouteLease>) -> MediaFuture<'_, ()>;
}
pub fn default_endpoint() -> LocalGameStreamEndpoint;
pub const DEFAULT_BASE_PORT: u16 = 47989;
```

`RouteStatistics`包含kind、三路UDP顺序video/control/audio的forwarded/dropped/oversize/expired/max_queue_age_us，以及上游MediaSession的upstream_dropped_datagrams。forwarded是成功交给本地socket或网络队列的包数，不是已呈现帧数。statistics允许读取已取消route的最终计数；实际启动/使用仍必须`route.validate()`。

`new_quic`必须运行在管理线程/阻塞工作线程，构造时会调用`max_datagram_size`并独占`take_acceptor/take_datagrams`。同一MediaSession只能构造一次适配器；此acceptor只接六通道TCP头。管理器的配对/业务控制不能与它竞争读取，可保留已授权DirectSession的既有send/recv通道并单一分发，或在上层先解决控制流归属。不能将新的PairingMessage直接送入本适配器的媒体acceptor。

`new_tailnet`由受信管理器传入同一原生运行期的runtime与Node；peer_id须为租约对应的真实stable peer ID，peer_ip/local_ip来自Node.snapshot。构造及打开时核验地址归属，后续TCP逐次read的from和UDP来源继续核验peer_ip。拨号使用`Node::dial(network, peer_id, Some(peer_ip), fixed_port, 3000, Some(cancel))`，`TunnelEngine::cancellation()`连接route取消；系统socket仅访问已验证loopback。

## 管理器接线顺序

1. 明确取得media_session批准与真实认证MediaSession，构造可撤销SessionLease；49当前diagnostic_echo授权引用不能用于此步骤。媒体管理器负责验证session身份、peer与业务授权的关联，因为53的MediaSession本身不公开peer/session ID；应在DirectSession转媒体句柄前完成登记。
2. 两端商定相同base B，准备host实际endpoint/offer。client使用offer同B实际保留六路loopback监听，遇冲突返回PortInUse并回收部分绑定；管理器选新B、重新准备host与offer后，以新的wire ID重试。适配器不单边更换端口。
3. 使用实际捕获/协商的最大音频与ENet长度、视频额外开销构造DatagramRequirements，requested_video_packet_size初始1024。取mtu_plan.video_packet_size写入最终StreamOptions并同步host协商；管理器/native client必须显式使用REMOTE，不能根据loopback切入本地MTU策略。RouteOpenRequest没有StreamOptions，代理不能替上层默默修改该字段。
4. 调用open并等待Arc<RouteLease>，再次validate，将descriptor.endpoint交给真实client的SERVER_INFORMATION.address。host侧open指向已准备的固定loopback服务；不修改HTTPS/TLS/RTSP正文。
5. 用户取消、租约撤销、operation取消、传输断开或MTU失败都会停止对应route；正常停机调用close等待工作线程退出。释放RouteLease最后引用只发取消；管理器仍应显式close。适配器shutdown是不可复位终态，等待其全部route与QUIC分发器；随后由原owner关闭MediaSession/Node。

## 已实现行为

| 项目 | 源码行为 |
|---|---|
| 六端口 | TCP B/B−5/B+21，UDP B+9/B+10/B+11；默认47989；B+1没有监听或转发表项 |
| TCP头 | u32大端长度1..1024 + 严格TcpRouteHeader JSON，schema_version=1、wire媒体ID、generation、http/https/rtsp；允许跨读块与尾部业务数据合并 |
| QUIC复制 | 一TCP连接一MediaStream；16KiB块透明复制；本机EOF→finish，远端FIN→Shutdown::Write；反向继续，任一错误/取消唤醒两向 |
| UDP封套 | 固定`[1, channel(3/4/5), wire_media_id:u64 BE] + 原始UDP`；零长度原始包仍是10字节封套，无自制分片/重传/加密 |
| UDP映射 | host每route/通道独立connect loopback socket；client固定首次合法loopback临时来源；拒绝代理自身完整端点及后续抢占来源；取消清映射并释放socket |
| 分发 | 每认证QUIC只有一个DATAGRAM reader；按当前适配器注册的wire ID/channel分发，TCP再校验generation/租约；wire ID终身不复用 |
| 队列 | 每方向每通道独立预算：video 64包/50ms，control 32包/100ms，audio 32包/50ms；入队清过期、满丢最旧、出队再检查年龄 |
| MTU | 取实时QUIC上限减10字节；视频扣真实overhead后16字节下调至256..1024；音频/控制不适配则构造失败；运行中超限终止route并附channel/captured_udp/envelope/max_datagram |
| 取消 | TCP shutdown、Ornova stream CancelHandle、tsnet socket/listener close与拨号Cancellation；队列通知与10ms有界读轮询；无队列满阻塞关停 |
| 生命周期 | route启动与close串行回收，关停拒绝新open；每route至多16 TCP，至多16活跃route；每adapter最多4096已用wire ID，关闭记录保留以便close重试与阻止旧包重用 |

上层发送调用的内部等待仍受53 `send_datagram`的一秒预算约束，调用中没有route级独立取消参数；代理不会为取消单一路由而关闭共享MediaSession。标准传输内部拥塞与缓存年龄由Ornova/Quinn负责，50ms统计约束的是本代理队列。

## 云端测试源与独立执行

完整说明位于`tests/media/transport/README.md`。入口只允许GITHUB_ACTIONS=true且RUNNER_ENVIRONMENT=github-hosted；Rust1.100.1；tsnet另需Go1.27.1/cgo。由主代理在真正云端检出本轮Oreach与修复后的53源码后执行：

```bash
python -B "$GITHUB_WORKSPACE/Chenova-Oreach/tests/media/transport/run_cloud.py" \
  --source "$GITHUB_WORKSPACE" --work "$RUNNER_TEMP/media57-quic" --route quic

python -B "$GITHUB_WORKSPACE/Chenova-Oreach/tests/media/transport/run_cloud.py" \
  --source "$GITHUB_WORKSPACE" --work "$RUNNER_TEMP/media57-tailnet" --route tailnet
```

入口复制独占crate、合同、tunnel与Ornova impl到临时workspace，生成锁文件并归档，然后执行真实编译和`--locked`测试。正式检出workspace与锁文件不被改动。tsnet在临时目录构建真实SO并启动官方testcontrol/DERP/STUN，两实际Node用临时测试key完成授权；Windows需传`--tsnet-library <42 DLL绝对路径>`。不使用网络mock。

`quic_routes.rs`覆盖六通道并发、TCP NUL/FIN反向响应、UDP 0/1/7/64/511/1024/最大载荷、整组端口持续保留与最后一端口冲突回滚、撤销、运行时超MTU、临时源映射防抢占、旧generation/wire ID拒绝、两个独立认证session相同wire编号隔离、回压取消及shutdown后拒绝open。`unit.rs`覆盖固定封套、拆包/合包头、长度边界、MTU对齐、视频队列64包/50ms。

`tailnet_routes.rs`的普通用例维持TCP开启，验证真实六通道字节往返与取消。完整FIN门禁默认一同运行，当前应失败。只验证现有字节路径时可显式加`--tailnet-byte-tests-only`，results.json明确记为`explicitly_skipped_incomplete`，不能据此关闭任务57。

产物`--work/evidence/`含sources-sha256.json、Cargo.lock、compile/unit/quic/tailnet日志及results.json；tsnet另记录实际库SHA256、testcontrol日志/退出码。results中media_presented/input_feedback_verified固定false，因为此入口只验证传输。

`udp_impairment.py`提供真实UDP双向1%丢包/1%乱序（默认25ms）的可调转发，保留每来源独立上游socket，队列与来源数有界。配置与命令见README。它输出实际包统计，不生成呈现/IDR证据。真实Sunshine+common-c须经媒体装配运行至少120秒，保存FramePresented连续性、真实host窗口输入反馈与IdrRequested后恢复帧时间线；当前检出未发现`run_e2e.py`，上层装配入口仍需对应owner完成。Android双AVD同样须走真实UDP转发，经10.0.2.2连接QUIC，不能以adb TCP forward代替。

## 现实未完成项与跨owner签名

1. **tunnel写方向半关闭**：请求42 owner新增如下Rust接口，并落到现有官方netstack TCP的`CloseWrite()`；保持反向read可用，UDP明确拒绝，调用可取消、可重复。补齐后仅将本crate `tailnet::finish`改为真实调用并跑完整FIN门禁。本轮没有越界改tunnel/Go桥。

   ```rust
   impl oreach_tunnel::Socket {
       pub fn shutdown_write(
           &self, timeout_ms: u32,
           cancel: Option<&oreach_tunnel::Cancellation>,
       ) -> Result<(), oreach_tunnel::Error>;
   }
   ```

2. **tsnet bind错误分类**：42 Go桥当前把原生绑定冲突归一为`io`，不能从Rust可靠还原PortInUse。loopback整组冲突已准确映射；tsnet listener当前保留Io。请求native错误增加`address_in_use`或`port_in_use`稳定code，本crate已支持这两个code映射。
3. **构建/授权集成**：主代理修53编译、更新根ornova rev并注册crate；媒体管理器传入真实media_session授权/SessionLease。49的diagnostic_echo不能升级。本轮未运行编译，后续实际类型或平台问题应以云端日志修复。
4. **媒体运行验收**：本轮未云端执行，未取得Windows/Android呈现、音频、输入或1%丢包后的IDR恢复证据。代理回文测试源与真实媒体完成分别验收。

## 本机静态证据

- Rust独占源/测试由rustfmt按edition2021解析与格式检查；Go fixture由gofmt解析；Python只做AST解析；两个新增Cargo.toml用tomllib解析。
- 新文件UTF-8、LF、无BOM、无尾随空白、SPDX检查；限定路径git diff --check。
- 初始只读依赖哈希在`C:/Users/HEI/.fastctx/world/conversations/codex-ccdef534/scratch/baseline57.json`。media-api源码、tunnel Rust源码、Ornova media*.rs均未变化。根engine/Cargo.toml在并发工作中加入host/windows；本轮只读取它，没有写入。
- 最终检查与独占文件SHA256保存在同scratch的validation57.json。

全程shell经fastctx；没有Git写、代理联系/派发、本机编译或媒体/网络测试。未把格式检查描述为编译或运行通过。
