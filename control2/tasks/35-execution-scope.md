# 任务35正式实施授权与本轮独占范围

用户已明确自主动手并纠正禁止自研密码协议。主代理已完整阅读19报告和35任务书，采纳Quinn0.11.12+rustls0.23.46标准QUIC/TLS1.3、root→leaf标准X.509、TLS后业务邀请登记和授权。现在立即实施，不需询问授权；35原文“尚未进入执行”状态已被本文取代。

你独占：Chenova-Ornova全仓；Chenova-Oreach/engine/core、mini-backend、ffi（保留32已修detail和java8配置）、engine/Cargo.toml、engine/ci、engine/tests及engine-control2.yml；control2/reports/35-standard-transport-implementation.md。当前Oreach已提交687bc52，32生命周期修复报告已确认。Ornova工作区应干净，先确认diff/LF并写简短实施步骤。

本轮不要改：Onexus任何文件（22审查运行）；Oreach app/commonMain/commonTest（40界面代理运行）；engine/tunnel、engine/native/tsnet、tunnel-control2.yml（42TS代理运行）；Android/Desktop壳或打包workflow；root文档（除你的报告）。35中T5的KMP配对存储及T6后端由后续代理执行，你在报告交接字段与必要调用，不越界。若新接口需改Android透明UDP测试邀请，先列精确变化交主代理。

实施T1/T2/T3/T4/T7在你范围内的全部代码、实际网络测试、文档、CLI和协议CI，并接通engine同步接口/取消/pin/transport metadata。保留标准STUN binding_response供Onexus使用。统一serde1.0.229/json1.0.154；删除旧H1-H4/自定义密钥派生及回放实现，不能保留回退。成熟库的密码学不重写。所有官方版本/API依据见19报告。

邀请首次登记只是TLS内业务，正式媒体/诊断只有双向TLS身份验证+授权后才可用。所有标准验证器、pin/SAN、原PKCS8兼容、同socket、取消/半帧和一次消费要求按35执行。不要增加多余新安全机制；证书解析使用库，禁止自写verifier和ASN.1。媒体集成另有人规划，你不造媒体协议。

不本机编译/测试Rust/Gradle/Go/npm，不git写、不再派代理、不得联系运行中代理。shell fastctx on hei1491；exec第一行 // @exec: {"max_output_tokens": 60000}。主代理负责提交和GitHub实测，报告应清楚区分源码/静态验证与云端待验。主要代码需完整可集成，不停在方案。
