**229：punch 修复实施与交付记录**

基线：Chenova-Onexus `dev` / `17ec396`。任务 224 的 8 项结论及任务 229 指定的真实 CF/Rust 失败日志已复核。修改前工作树干净，相关 96 个文本文件无 CR，`git diff --check` 通过。

实施计划（编辑产品文件前记录）：

1. 同步 28 条静态/运行操作集合，保留原 27 条测试并新增 Rust HTTP 503 占位验证；按公开测试密钥生成完整 OpenAPI 示例，统一脚本同步派生与内嵌契约。
2. CF 签发要求仍有效的准入及有效密钥/非空端点，以真实 USERNAME、padding、FINGERPRINT 计算 576 字节预算并选择端点子集。普通 STUN 配置与验票端点分离，完整客户端接入前能力保持 false。
3. Rust 增加公开端点配置，验票比较公开身份；校验与 TURN 的监听冲突，先绑定再启动，部署检查同时持有各 socket。
4. 补 CF/Rust 定向测试及临时 Python 字节/内存夹具，核对静态检查、LF、diff 和修改范围，提交本地 dev 后报告 SHA、全路径及具体云端待验项。

任务要求不推送，由主代理统一推送；修复后的 CF/Rust 云端执行须在主代理推送新 SHA 后进行。本任务准备完整测试及执行清单，不重跑旧 SHA 冒充本次验证。

**交付结果**

提交：`8f1cb78c46748d3965828a045768a4da7a60121a`（本地 `dev`），标题 `fix: 修复打洞票据交接与验证门禁`。本次 23 个 Onexus 文件已提交，工作树干净，未推送。报告保留在主仓任务指定路径，由主代理统一收录。

报告 224 的 1/2/3/5/6/7/8 已实施修复；第 4 项完成本任务指定的向后兼容部分，现有普通 STUN 发现继续读取 `PUBLIC_CONFIG` 的 `public.stun_endpoints`，不混入验票服务。Oreach/Ornova 携票客户端接入仍属于后续任务，`features.punch=false` 保持关闭。

**修复与定向验证对应**

| 项目 | 实施结果 | 对应验证 |
|---|---|---|
| Rust 27/28 门禁 | 静态及运行集合改为 28，保留既有 56 行 HTTP 请求，增加 punch 503 请求 | `verify_server.py --static` 通过；原控制面 runtime 中新增覆盖 |
| CF 示例 lint | 使用公开 `bytes(range(32))` 测试密钥与真实字段生成 495 字符票据示例 | `verify_openapi.py` 校验完整 payload/HMAC 生成结果、派生文件及内嵌 OpenAPI |
| 576 字节预算 | 计算 USERNAME、padding、FINGERPRINT，按配置顺序跳过放不下的端点；票与响应子集一致 | CF 实际签发和 Rust 验票共用 8 组完整报文向量，包含恰好 576 字节 |
| 过期准入 | admission 必须非空且仍有效，禁止退回会话租约期限 | CF 过期→maintenance→重签负例；Python 执行原维护 SQL 后验证持续 410 |
| 空端点/密钥 | 无可用端点、格式非法/过短密钥返回 503，能力不虚报 | CF 响应 Schema 校验、空列表、KV 只有普通 STUN、4 类无效密钥用例 |
| 普通 STUN 兼容 | 保留原普通端点；独立 `public.punch_endpoints` 作为验票 KV 来源 | CF 双配置隔离及损坏 punch 配置不影响 capabilities 的用例 |
| 公开身份 | Rust 新增 `punch_public_endpoints` / `PUNCH_PUBLIC_ENDPOINTS`；完整端点相等比较 | DNS、私网监听、映射端口、错误公开身份和旧禁用配置测试 |
| 启动与端口 | 校验 TURN 监听/分配范围冲突；启动前 bind 并传播错误；check 同时持有 socket | Rust 配置与占用 bind 测试；新增云端进程退出、环境变量覆盖及真实 UDP 测试 |

新增测试已纳入现有入口：CF `test/**/*.spec.ts` 自动包含两份 punch 测试；Rust `cargo test --locked --workspace` 包含模块测试；`verify_server.py --runtime` 显式调用 `tests/punch_runtime.py`，后者要求 `GITHUB_ACTIONS=true` 且 `RUNNER_ENVIRONMENT=github-hosted`。测试使用合成密钥和临时配置，未读取真实 secret。

**本地执行证据**

| 检查 | 结果 |
|---|---|
| `python -B scripts/verify_openapi.py` | 通过：22 路径 / 28 操作，正式契约、派生文件、内嵌 OpenAPI、共享夹具一致 |
| `python -B scripts/verify_server.py --static` | 通过：28 操作、82 条 SQL、58 个源码/脚本；Unix mode 夹具按原逻辑留给 POSIX runner |
| 临时 Python `reproduce.py` | 9 组检查通过，包含 8 组字节向量及配置/SQL/保留调用校验 |
| Python 语法检查 | 修改及相关测试脚本 AST 解析通过 |
| LF 与 diff | 23 个改动文件无 CR；`git diff --check` 与暂存检查通过 |
| 提交状态 | 只提交指定 Onexus 23 文件，未修改 Oreach/Ornova、CI 工作流、锁文件或其他任务源码 |

临时证据：

- [reproduce.py](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/punch-229/reproduce.py>)
- [results.json](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/punch-229/results.json>)
- [output.txt](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/punch-229/output.txt>)
- [final-files.json](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/punch-229/final-files.json>)（提交文件 SHA-256）

Python 复现的完整数据报含 FINGERPRINT：双 IPv4 配置从 592 字节裁剪为 520，四 IPv4 从 736 裁剪为 520；过长首端点会跳过并选择后续可用端点；仅超长端点或空列表返回 503；576 字节边界保留。清理准入后旧逻辑恢复 200，新逻辑保持 410。上述是文件级模型与字节/SQL 验证，CF/Rust 产品运行结果须以下述云端新提交结果为准。

**真实云端失败基线及本提交待验**

已经全文核对提供的真实日志：

- [CF run 46620362585](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46620362585)：Redocly 在 `PunchGrant.examples[0].ticket` 报 26 字符小于 32，任务 224 的问题 2 已获得真实执行证据。
- [Rust run 46620362542](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46620362542)：Linux/Windows 均在 `verify_server.py:35` 的 27 操作断言失败。
- official smoke `46620362734` 的生产 OpenAPI 旧版本问题由主代理后续部署处理；未改动其字节一致验证门槛。

本任务明确不推送，新的 SHA 尚未在 GitHub-hosted 执行。主代理统一推送 `8f1cb78c46748d3965828a045768a4da7a60121a` 后，需要检查：

1. CF control2：契约 lint、Worker 类型检查、全部 workerd/D1 测试（含 8 组共享票据向量和 HTTP 签发负例）、构建打包。CF 对应源码包已纳入 `punch_fixture.py`、共享 JSON 及部署说明，避免重建缺文件。
2. Rust control2 的 Linux/Windows：rustfmt、静态检查、workspace tests、clippy、release build；随后原 28 操作 HTTPS/UDP 验证、新 `punch_runtime` 配置/启动/环境覆盖/真实携票 STUN 验证，及既有 WebUI/部署/TURN 回归。
3. Linux 包权限与全部源码/产物检查继续使用既有门禁。新 SHA 的云端结果通过后再更新 Oreach 后端 pin；官方部署和 smoke 由主代理统一完成。

本机未执行 cargo/rustfmt/gradle/cmake/ninja/javac/adb/npm、产品运行或 socket 监听，未调用其他代理。提交尚未获得编译、类型检查和真实运行通过的结论；这些是本交付明确保留的云端待验项。

**配置迁移和客户端后续契约**

部署说明：[server/src/punch/DEPLOYMENT.md](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/punch/DEPLOYMENT.md>)，也会随 CF 包作为 `PUNCH.md` 分发。

- CF：验票地址使用 `PUNCH_UDP_ENDPOINTS`，未设置时读取独立 KV `public.punch_endpoints`；旧 `public.stun_endpoints` 保留给普通 STUN。此处按任务 229 覆盖 D023 旧的普通 STUN 回退配置。
- Rust：`PUNCH_BIND` / `punch_bind`、`PUNCH_TICKET_SECRET` / `punch_ticket_secret`、`PUNCH_PUBLIC_ENDPOINTS` / `punch_public_endpoints` 必须一起配置；环境变量覆盖相应配置字段。已配置旧 punch 的部署需补公开身份集合，未启用 punch 的旧配置仍能加载。
- 示例：TURN 保留 `0.0.0.0:3478`，punch 使用 `0.0.0.0:3479` 或私网 IP 的 3479，外部将 `punch.example.com:443/UDP` 映射到它；CF 与 Rust 公开集合均填写 DNS 名和端口 443。
- 后续客户端在 accepted 且原 admission 有效期间申请票据，使用响应的端点子集，在同一 UDP socket 发携票 USERNAME + padding + FINGERPRINT 的 Binding Request，核验 transaction ID 和 XOR-MAPPED-ADDRESS 后进入现有 Ornova QUIC/TLS。当前接口不会自动完成客户端接入或开启能力，`relay_allowed` 始终 false。

**完整提交文件路径**

- [cf-edge/scripts/package.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/scripts/package.py>)
- [cf-edge/src/meta.ts](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/src/meta.ts>)
- [cf-edge/src/openapi.ts](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/src/openapi.ts>)
- [cf-edge/src/punch-ticket.ts](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/src/punch-ticket.ts>)
- [cf-edge/src/punch.ts](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/src/punch.ts>)
- [cf-edge/test/punch-ticket.spec.ts](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/test/punch-ticket.spec.ts>)
- [cf-edge/test/punch.spec.ts](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/test/punch.spec.ts>)
- [openapi.yaml](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/openapi.yaml>)
- [scripts/punch_fixture.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/scripts/punch_fixture.py>)
- [scripts/verify_openapi.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/scripts/verify_openapi.py>)
- [scripts/verify_server.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/scripts/verify_server.py>)
- [server/src/cli.rs](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/cli.rs>)
- [server/src/config.rs](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/config.rs>)
- [server/src/punch/DEPLOYMENT.md](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/punch/DEPLOYMENT.md>)
- [server/src/punch/config.rs](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/punch/config.rs>)
- [server/src/punch/config_tests.rs](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/punch/config_tests.rs>)
- [server/src/punch/mod.rs](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/punch/mod.rs>)
- [server/src/punch/tests.rs](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/punch/tests.rs>)
- [server/src/punch/ticket.rs](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/punch/ticket.rs>)
- [tests/control_plane.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/tests/control_plane.py>)
- [tests/fixtures/punch.json](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/tests/fixtures/punch.json>)
- [tests/punch_runtime.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/tests/punch_runtime.py>)
- [webui/openapi.yaml](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/webui/openapi.yaml>)
