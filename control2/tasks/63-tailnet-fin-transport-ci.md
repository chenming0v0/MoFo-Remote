# 63：tsnet半关闭与六通道真实云端CI

根 C:/Users/HEI/Desktop/MoFo-Remote(2)，实现Chenova-Oreach，只dev2，不碰main/dev及另一组。先读CLOUD-ONLY.md、reports/57-media-route-proxy.md、42相关报告、53-standard-media-transport.md、tests/media/transport/README.md，再核对源码。实施前在control2/reports/63-tailnet-fin-transport-ci.md写方案和行尾检查。

独占：engine/tunnel/**（Rust）、engine/native/tsnet/**（Go桥及头）、engine/media-transport/**、tests/media/transport/**、新.github/workflows/media-transport-control2.yml。禁止修改公共ABI media-api、其他媒体模块、core/ffi、平台UI、顶层Cargo/Gradle与其余workflow；主代理负责workspace注册，60独占media-source/media-control2。

1. 实现报告57提出真实Socket::shutdown_write(timeout_ms,cancel) -> Result<()>，穿透现有C ABI/Go桥至官方netstack TCP.CloseWrite。单向EOF后反向read可继续，重复调用幂等，UDP返回明确错误，操作遵守取消和寿命。不要用close替代FIN或额外改GameStream帧。
2. 真实bind冲突返回稳定address_in_use/port_in_use，普通io不猜测成冲突。补Go/Rust调用签名、冻结已有ABI兼容（可追加函数不破坏旧布局）。复用标准协议和现有工具，不自创加密。
3. media-transport tailnet::finish接真实API，完整tailnet_fin_contract_gate真实通过，不能删除测试或skip。检查QUIC半关闭、六端口、取消/撤销/MTU等实际编译问题。
4. 新独立workflow在GitHub hosted Ubuntu实际检出Ornova f1ba4df5caabde818794a88899133957f4062f0b及同次Oreach，执行run_cloud.py quic/tailnet完整测试，用官方testcontrol/DERP真实两节点；不得模拟网络成功。branch-policy仅dev2/main2及同仓dev2→main2。只read权限，固定工具版本和所有源码，logs/锁/BUILD-INFO/sha与源sha归档。不得依赖本机runner。
5. 云端CI编译/运行主代理推送后触发；你可读gh失败，不Git写入不推送。静态验证本机可执行（AST、格式/hash），Go/Rust/网络测试必须云端。
6. 最终详细报告签名、文件、真实验证与待运行。只报现实问题，禁止联系运行代理或再叫代理。
