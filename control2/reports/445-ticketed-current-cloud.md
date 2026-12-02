# 445：当前候选 ticketed-punch 实际云验

Oreach `91f382479f1686ee037034e2a64adbc6d8a19af3` 的 Engine Control2 run [46782029867 / attempt 1](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46782029867) 中，ticketed-punch job 143122450445 实际通过。它核对了旧Ornova来源pin修复后的固定清单、真实GitHub-hosted loopback STUN票据认证与同socket QUIC握手/回传、重放和身份拒绝，以及进程组清理。

父下载原artifact 15557647208，18,815 bytes，SHA-256 `fad758b5fe587e3e669b105aef1792660612cf056a1a7253101abd708a39d679`；与API digest/size一致，所有ZIP成员CRC通过。入口报告绑定实际run/attempt/source SHA与最终 backend `012538b12decc6b16ce09b2f1e9fbf7b61c7edfe`、Ornova `73d5bd3d1b03d756addfb58aeb238d81abfdf8dd`。父将Oreach 79个、Onexus 70个原始源码blob逐SHA256复核；engine退出0、panic 0、遗留进程组0。

证据含2个授权正向session，每个双向真实loopback同socket QUIC；外来响应拒绝2次，完整回放session亦经同socket QUIC。旧Ornova pin来源门禁不再阻断。

此项范围为该云端loopback protocol链。报告明确`public_nat_verified=false`、`hardware_media_verified=false`、`production_feature_enabled=false`，因此不将其描述为公网NAT穿透、生产启用或真实视频媒体成功。完整源/run/attempt与原始ZIP复核摘要见同名JSON；可复验脚本及原artifact位于父scratch `445-ticketed-current/`。
