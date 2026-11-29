# 第二轮：Onexus Rust 自建服务和部署工具

工作根目录 C:/Users/HEI/Desktop/MoFo-Remote(2)。先读 PLAN.md、control2/DECISIONS.md、IMPLEMENTATION-CONTRACT.md、reports/04-rust-explore.md、reports/07-openapi-plan.md、contracts/openapi.planned.yaml、tasks/16-cf-implement.md。用户已授权实施。只用fastctx shell on hei1491、绝对路径fastctx view，functions.exec首行 // @exec: {"max_output_tokens": 60000}。

你独占Chenova-Onexus根Cargo.toml/.gitignore/rust-toolchain.toml、server/**、tui/**、tests/**、.github/workflows/rust-control2.yml、scripts/verify_server.py、LICENSES/README.md/CHANGELOG.md。不得改cf-edge/webui/openapi.yaml（CF owner）；HTTP契约按草案+16任务固定首版路径集合，server将内嵌webui构建期include（若路径暂未出现可不阻塞先写逻辑）。不要git切换/提交/推送、不调用子代理、不向其他代理发消息、不本地编译。主代理做git和CI。

实现Rust单二进制onexus-server与部署CLI onexus-setup（tui目录），提供HTTPS-only账号/设备/信令控制面，SQLite持久化与迁移，账号/设备分离opaque token哈希，Argon2密码KDF、设备挑战Ed25519验签、owner/participant鉴权、限频/TTL/有界资源；同账号设备查找，公钥不私钥。共享路径与字段必须一致，capabilities可体现不同后端。选择Axum0.8.9等04报告已核实版本，Rust1.100.1。

部署CLI生成自签名证书、随机注册邀请码与配置（私钥权限限制），输出两项凭证URL+DER SHA256指纹；不输出任何用户私钥或后端密钥到公共日志。支持提供已有CA证书/域名，既有证书不覆盖；服务必须直接TLS绑定，不能用全局明文fallback。支持--help/--version/init/serve等具体入口，文档只写部署操作，API文档以openapi.yaml为准。

独立UDP协调模式--mode coordinator：仅STUN Binding（复用Ornova编码），严格解析、长度限制与IP限频、无账号表或明文中继，回应不能造成大倍数放大。自建relay是后续能力则capabilities明确false与说明，不能把简单任意UDP转发冒充安全中继。若时间允许实现认证有界中继必须符合草案授权与测试，不能引入未定义开放代理。

Ornova git依赖dev2仅为并行临时占位，主代理集成锁rev。云端rust-control2.yml：branch-policy、Linux/Windows构建和测试、HTTPS实际黑盒注册/登录/设备/信令、错误证书/过期/越权测试、UDP STUN测试。提供对应源归档、Linux tar.gz和Windows zip可执行服务/部署工具、openapi/webui/许可、SHA256SUMS、版本/提交元信息。Cargo.lock初次云端生成并artifact供主代理下载提交，后续--locked。只在CI编译。

代码SPDX和注释中文专业、模块化，务实只修现实问题。完成写control2/reports/17-onexus-implementation.md并最终报告具体路径与实际结果。
