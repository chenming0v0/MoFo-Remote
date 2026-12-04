# 76：标准 TURN、自建部署和未校验注册表

## 实施前方案与源码核对

已完整读取任务76、PLAN、CLOUD-ONLY、DECISIONS、FEATURE-ACCEPTANCE、任务/报告69、3271行正式OpenAPI、Rust配置/CLI/STUN/API/续租/存储/TLS、TUI/WebUI、CF路由/元数据/部署配置、两套CI与现有测试。基线为Onexus dev2 `b5cf51f`，工作区干净，`git diff --check`通过，跟踪文本全部LF。文件摘要基线保存在本轮scratch/baseline76.json。

现状：Rust `dataplane.rs`只有STUN；`tui/src/main.rs`仅转发CLI；两套capability relay=false。69媒体租约由双方每30秒独立确认，120秒共同有效期、8小时固定上限，候选窗口与准入不随续租延长。本任务保持这些逻辑及diagnostic_echo隔离。

实施方案：

1. 精确采用webrtc-rs `turn = 0.17.3`、`stun = 0.17.3`、`webrtc-util = 0.17.3`，复用发布源码的Server、AuthHandler、RelayAddressGenerator、Conn。Allocate/Refresh/Permission/ChannelData、nonce、消息完整性、长期凭据派生均交上游库。项目只做业务授权和UDP资源策略。
2. 自建HTTPS进程同时启动默认TURN/STUN UDP监听；新部署填写真实公网IPv4和转发端口范围。旧配置缺relay时保持原部署行为。公益CF不启动或代理媒体。凭据绑定明确批准的media_session及设备，保持双方69续租；诊断不可领媒体中继凭据。
3. 公开HTTP配置、未校验注册表；设备HTTP获取/撤销本会话TURN凭据。注册表只分发声明，不建立设备或服务器信任。OpenAPI为唯一合同，同步CF投影、WebUI副本与路由。
4. 实现交互部署引导、私有目录与已有配置检测、证书/指纹、隐藏密码输入、首次账号、启动检查；CF输出真实资源参数及可审查wrangler命令，无账号环境不执行部署。
5. 增加真实GitHub托管runner上的标准客户端TURN分配/权限/UDP双向转发/过期/撤销/配额与部署用例，保留两套原测试。许可、对应源码和资产清单一起交付。

本机严格限文件处理和静态解析；不执行cargo/npm/服务/运行测试。无Git写操作，不联系/派遣代理，不修改其他仓库、任务状态或决定文件。Cargo.lock仍保留基线，由整合者在真正GitHub云端生成并验收。

## 选型原始资料

- crates.io发布源码：https://crates.io/api/v1/crates/turn/0.17.3/download
- 官方源码仓：https://github.com/webrtc-rs/webrtc/tree/master/turn
- 精确版本API：https://docs.rs/turn/0.17.3/turn/
- Conn接口：https://docs.rs/webrtc-util/0.17.3/webrtc_util/conn/trait.Conn.html

已下载发布源码到scratch并逐项读取鉴权、请求处理、分配生命周期、关闭API与Conn接口；没有运行依赖。turn/webrtc-util许可MIT OR Apache-2.0，dialoguer 0.12.0许可MIT。上游Allocate最少600秒，且已有allocation缓存认证key；因此HTTP撤销必须同时关闭实际allocation并在每个UDP数据包检查业务授权，不能仅删除用户名。


## 交付状态

已在独占的 Chenova-Onexus/dev2 工作区完成标准TURN集成、HTTP合同/两后端路由、未校验注册表、交互部署向导、WebUI及云端验收/打包代码。没有提交、推送、Git索引/分支写入，没有联系或派遣代理；未修改其他仓库、根工作流、tasks、STATE或DECISIONS。仓外唯一项目文件改动是本报告。

本机只进行文件处理、官方发布源码下载和静态解析，没有运行cargo、npm、服务、项目测试或媒体组件。没有与本次未提交工作区对应的GitHub运行记录；现有workflow读取Git提交，不能将旧提交的运行冒充本次结果。当前状态为**实现及静态核对完成，编译、类型检查、真实TURN/PTY/浏览器和部署运行待真正GitHub云端验收**。

Cargo.lock保留基线，SHA-256：`b1686c69741c22ca162759712c4d6d3c446877aae84d8a8e67930329cf1768d0`。新增精确manifest会使现有`cargo metadata --locked`门禁拒绝旧锁文件；整合者须先在云端生成并回填锁文件，再走原门禁。未降低或绕过锁文件检查。

## 最终实现与生命周期

- 自建新初始化默认开启标准TURN/UDP IPv4：3478监听、49152–49279分配范围；HTTPS域名部署必须提供真实公网IPv4。`--no-relay`显式关闭；缺少relay的旧配置保持原行为。监听启动失败使服务启动失败，不报假能力。标准Binding继续由TURN库提供，原独立STUN协调器源码保持不变。
- 固定webrtc-rs `turn/stun/webrtc-util = 0.17.3`。Server处理Allocate、Refresh、CreatePermission、ChannelBind、Send/Data Indication和ChannelData；用户名规范化、nonce、长期凭据key派生及完整性验证由库完成。业务代码不实现密码算法、加密或TURN状态机。
- 凭据只给accepted且具有69媒体租约的`media_session`参与设备；绑定session/account/device和原设备token摘要。随机用户名/密码复用现有安全随机API，HTTPS响应no-store。`diagnostic_echo`、pending及旧媒体无租约409，外人404、账号403、过期410；CF或关闭TURN的自建实例422 `RELAY_UNAVAILABLE`。
- 同端同会话PUT复用凭据并延长新分配准入窗口，截止为min(now+60,会话共同期限,两端token期限)。它不续媒体租约、不更新候选或admission窗口。已建立分配可用标准Refresh；Allocate默认600秒，Refresh可缩短/归零；每个数据包仍检查业务授权。
- 每250ms通过独立SQLite WAL只读连接一次批量查询已提交的会话、账号、双方设备及token状态；单轮数据库超时750ms，异常即撤销，本地授权快照超过2秒也禁止转发。独立读连接避免控制面密码哈希事务挤占媒体检查。HTTP事务提交后同步核对，关闭、设备撤销及69租约撤销在返回成功前关闭对应实际UDP资源。
- 撤销先标记grant并关闭它登记的真实socket，再调用`Server::delete_allocations_by_username`；generator与撤销共享socket登记锁，覆盖库插入allocation前的竞争窗口。后台与HTTP检查串行，固定本轮grant快照，避免将旧DB结果用于并发新凭据。进程重启丢弃TURN凭据/分配，媒体授权仍按原HTTP合同处理。
- 两层资源上限：每设备2、账号20、实例128份活动凭据和实际分配；分配关闭释放slot。每设备所有会话/分配共享双向令牌桶，默认4,000,000字节/秒、8000包/秒，账号共享4倍，突发容量为1秒速率，超量UDP丢包。最大媒体负载1400字节。控制请求按来源IP限频，来源桶数量上限4096，入口另有总量限速。
- 只允许公网IPv4目标；阻断loopback、私网、link-local、CGNAT、组播、文档/保留地址。对本节点公网IP只允许配置的中继分配端口，防止访问同机其他UDP服务。控制请求中的peer地址与实际socket收发均检查。当前关闭EVEN_PORT/RESERVATION_TOKEN，避免跨用户名转移预留资源。TURN/TCP、TLS、IPv6不在此次实现中。

## 合同与客户端接续

正式`openapi.yaml`新增3路径4操作、7个schema和4个成功响应，投影到`cf-edge/src/contract.json`、`webui/openapi.yaml`、`webui/operations.js`。最终21路径/27操作。按解析后的结构逐项比较，原18路径/23操作及原50个schema完全等于基线；旧`Limits.relay_allocation_ttl_seconds=60`保持，新增`RelayConfiguration/RelayCredentials.allocation_lifetime_seconds=600`说明真实标准分配默认值。

| 操作 | 消费方式 |
| --- | --- |
| GET `/v0/relay/config` | 读取enabled、TURN URI、realm、准入/分配期限、设备/账号分配上限和实际速率。修改部署配置通过本机私有状态目录向导。 |
| GET `/v0/relay/registry` | 始终`verification=unverified`，返回id/label/https_origin/turn_urls；CF读取PUBLIC_CONFIG的relay_registry键。无KV或无键返回空列表，坏配置/读取失败503。Rust与CF都检查公网地址、规范HTTPS origin及重复ID。 |
| PUT `/v0/sessions/{session_id}/relay` | 设备Bearer，正文`{"expected_grant":"media_session"}`；返回session_id/device_id/requested_grant、urls、username/password、realm、credential_expires_at/session_expires_at、refresh_after_seconds及allocation_lifetime_seconds。 |
| DELETE 同路径 | 只撤销调用设备该会话的TURN凭据及全部分配；重复成功。终止双方媒体使用原69 DELETE lease或close。 |

未来Oreach接线顺序：选择并独立验证自建HTTPS profile → 在该实例登录/登记设备 → 原合同建立并明确批准media_session → 以该设备token领取TURN凭据 → 标准客户端对urls中的UDP服务器执行Allocate → 使用返回的relayed address作为数据面路径，执行Permission/ChannelBind/Refresh → 持续执行双方69媒体续租，按需PUT刷新新分配准入。TURN不是媒体授权或端到端加密，QUIC/TLS与Ornova身份握手继续使用现有实现。当前Oreach尚未消费本接口，也未修改任何Oreach/Ornova代码；TURN路径与现有QUIC socket的适配及实际媒体端到端验收为独立交接。

公益CF只分发信令和未校验注册表，始终relay=false，不兜底媒体。注册表不会把CF账号、设备、令牌或批准转移到第三方实例。WebUI选择条目会清除当前身份并重新连接，凭据不进入浏览器持久存储。

## 部署与WebUI

无参数`onexus-setup`进入dialoguer真实终端向导，有参数保持旧CLI。支持HTTPS URL、公开IPv4、HTTPS/TURN监听、分配端口/速率、证书导入或生成、DER指纹、隐藏且二次确认的密码、首次账号创建/已有账号核验、启动检查、前台服务。已有部署可修改中继、注册模式和注册表JSON；先检查配置/证书/端口，取得数据库独占锁后保留私有备份再替换配置。

初始化先在随机私有暂存目录完成证书、数据库和配置，成功才发布到目标目录；普通失败清理本次暂存，原路径可重试，非空已有目录拒绝覆盖。断电残留暂存目录由操作者核对后清理。首次账号重试只核验密码，不重置已有账号。

CF向导第一段输出固定包内wrangler的D1/KV/Pages创建命令；第二段填写真实域名/D1 UUID/KV ID，输出可整体搬迁的cf-edge源码/迁移/package-lock、WebUI、LICENSE/OpenAPI、wrangler.json、空relay-registry.json和deploy.sh。所有路径相对脚本，Pages生产分支main2，保留_headers。命令依次npm ci、dry-run、远程D1迁移、KV发布、Worker和Pages部署；CLOUDFLARE_API_TOKEN使用云端环境，不读写到生成文件。本次没有CF实际账号部署。命令依据：[官方KV命令](https://developers.cloudflare.com/kv/reference/kv-commands)、[Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload)、[Wrangler配置](https://developers.cloudflare.com/workers/wrangler/configuration)。

WebUI新增真实注册账号/邀请码、中继配置和注册表展示、选择服务器、获取/清除/撤销本端TURN凭据以及撤销媒体租约；保持设备管理。每次profile/设备切换增加epoch，旧请求在读取响应前后核对epoch；退出立即清除账号/设备/中继秘密。表单按钮根据当前身份/能力和在途状态恢复，旧响应不会重新填入凭据。

## 固定依赖、许可和资产

| 依赖 | 版本 | 用途 | 许可 |
| --- | --- | --- | --- |
| turn / stun / webrtc-util | 各0.17.3 | 标准TURN状态机、STUN解析、UDP Conn扩展 | MIT OR Apache-2.0 |
| async-trait | 0.1.89 | 实现库定义的async trait | MIT OR Apache-2.0 |
| dialoguer | 0.12.0 | 真实TTY选择、输入及隐藏密码 | MIT |
| aioice | 0.10.2 | GitHub云端独立标准TURN客户端 | BSD-3-Clause |
| pexpect | 4.9.0 | GitHub Linux真实PTY验收 | ISC |

`LICENSES/relay-sources.json`列出7个官方发布源码URL及SHA-256；`relay-notices.json`列出11份原始许可文件及摘要。已从crates.io/PyPI下载原始发布文件，仅做文件核对，没有执行依赖。运行依赖对应源码由原cargo vendor打包流程收集；aioice/pexpect官方sdist在云端按固定摘要纳入source归档。build-info增加实际TURN相关依赖及各平台验收指向，Linux包必须带relay/setup报告，两平台包必须带WebUI报告。CF包和对应源码包含本次许可声明。没有新增外部图像、字体或生成媒体资产。

核对的精确API：`Server::new(ServerConfig)`、`delete_allocations_by_username`、`close`；`AuthHandler::{password_algorithms,auth_handle,auth_handle_algorithm}`；`generate_auth_key_algorithm`；`RelayAddressGenerator::{supports_family,allocate_conn}`；`webrtc_util::Conn`。接入只使用单个UDP listener，上游该版本顺序处理请求；这使已解析的Allocate用户名能够传到库验证完整性之后调用的generator。升级库或增加多个listener前必须重新核对这一约束。

## 验证证据与待验范围

本机已完成：

- Rust 1.100.1 rustfmt解析/格式检查；不属于编译或类型检查。
- `python -B scripts/verify_openapi.py`：21路径/27操作、refs、两后端路由及3份派生文件同步；加入69/76合同固定值断言。
- `python -B scripts/verify_server.py --static`：27操作、82条SQL EXPLAIN、44个Rust/Python源文件及manifest静态检查。
- Python AST，JSON/YAML/TOML解析；node --check检查app/operations/WebUI状态脚本/relay shared场景/smoke的语法，未执行页面或测试。
- 原18路径/23操作/50 schema结构等值；16份关键原文件hash保持（69实现/迁移/场景、会话核心、独立STUN、锁文件、CF workflow）。
- 58个新增/修改文件UTF-8、LF及`git diff --check`通过；11份许可文件SHA-256一致。

本机没有jsonschema模块，未安装；完整JSON Schema示例验证和TS类型检查保留在云端原门禁内。静态通过不能证明Rust类型/依赖解析、Worker类型或运行互通通过。

新增云端用例：

1. `tests/relay_runtime.py`：GitHub托管Linux `unshare --net`，loopback加11.76.0.1/32且不设外网路由；不放宽生产私网过滤。独立aioice验证无/错误密码、Allocate、真实permission前后Data Indication、双向ChannelData、私网/同机非中继目标阻断、每设备分配上限和归零回收、Refresh=1到期、字节/包超量丢包、HTTP撤销、62秒真实准入窗口过期后旧分配Refresh与新准入、双方69续租、单端到期无HTTP时断流、设备撤销。
2. `tests/setup_runtime.py`：真实PTY新部署、密码不回显、初始化失败重试、重复初始化保护、已有配置关闭中继/注册、备份/证书保留、CF部署文件整体搬迁和shell语法。新脚本只允许GitHub托管Linux。
3. `tests/webui_state.mjs`：两平台云端Node VM执行真实app脚本，使用DOM/API夹具复现profile晚到响应、令牌隔离和退出立即清理；不冒充真实浏览器渲染验收。
4. CF `relay.spec.ts`和共享`relay-scenario.mjs`：无中继能力、401/403/409/422隔离、KV未校验条目、坏字段/重复ID/非公网/无效端口/非规范origin503。原CF全部test仍由原workflow执行。
5. 原Rust27操作总覆盖断言包含新增4接口；原23功能用例仍在，基础HTTPS测试显式`--no-relay`，真实TURN由独立脚本启用。未删旧门禁或跳过旧测试。

必须在云端确认：Rust Linux/Windows依赖解析/编译/clippy；CF类型/Redocly/schema/workerd；Linux真实TURN全部场景及PTY；Windows实际TURN网络和交互TTY；WebUI真实浏览器HTTPS/证书信任、视觉布局及移动宽度；真实VPS防火墙/NAT同端口映射；真实CF账号资源迁移/Worker/Pages和生产密码CPU预算。账号/全局配额共享计数已实现，当前网络用例直接覆盖设备配额，账号/全局上限的规模验证仍待云端扩展验收。

## 真正GitHub云端接续命令

以下在整合者把完整工作区带入真正GitHub hosted runner后执行。不要在本机运行、不要用CI=true伪装本机，也不要用旧提交workflow代替本改动：

```bash
# 首次锁文件整合阶段（产物回填后才进入原--locked流水线）
test "$GITHUB_ACTIONS" = true
test "$RUNNER_ENVIRONMENT" = github-hosted
cargo +1.100.1 generate-lockfile
cargo +1.100.1 metadata --locked --format-version 1 > /dev/null
# 收取Cargo.lock并检查固定Ornova revision与本次精确依赖。

# 原Rust流水线的准备/验收阶段
python -m pip install -r tests/requirements.txt
npm install --global npm@11.19.1
(cd cf-edge && npm ci && npm run contract:compile)
cargo +1.100.1 fmt --all -- --check
python -B scripts/verify_server.py --static
cargo +1.100.1 test --locked --workspace
cargo +1.100.1 clippy --locked --workspace --all-targets
cargo +1.100.1 build --locked --release --workspace
CI=true python -B scripts/verify_server.py --runtime --binaries target/release
node tests/webui_state.mjs
# 以下两条限GitHub托管Linux
python -B tests/setup_runtime.py target/release
sudo --preserve-env=GITHUB_ACTIONS,RUNNER_ENVIRONMENT,CI unshare --net bash -c '
  set -euo pipefail
  ip link set lo up
  ip address add 11.76.0.1/32 dev lo
  ONEXUS_ISOLATED_NET=1 "$1" -B tests/relay_runtime.py target/release
' bash "$(command -v python)"
CI=true python -B scripts/verify_server.py --package --binaries target/release --target x86_64-unknown-linux-gnu
# Windows矩阵使用x86_64-pc-windows-msvc打包；不要求Linux独有报告。

# 原CF流水线（固定Node24.22.3/npm11.19.1）
cd cf-edge
npm ci
python ../scripts/verify_openapi.py
python -m openapi_spec_validator ../openapi.yaml
npm run contract:lint
npm run types
npm run contract:compile
npm run typecheck
npm run test:runtime
npm run build
CI=true python scripts/package.py
```

## 供主代理发布Issue的具体决策文本

> 任务76采用webrtc-rs turn/stun/webrtc-util 0.17.3嵌入单进程自建服务，标准TURN/UDP IPv4作为中继传输，所有协议鉴权与密码原语交现成库。新部署默认开启；旧配置保持原行为。HTTP短时凭据绑定明确批准的media_session及设备，数据面继续受双方69媒体租约、设备/账号状态和主动撤销约束。公益CF仅信令和未校验注册表，不兜底媒体。OpenAPI追加3路径4操作，保留旧23操作及旧Limits60秒固定值，真实标准分配默认600秒由新字段声明。此次不修改Oreach；端侧TURN/QUIC适配独立交接。锁文件由真正GitHub云端生成后回填，全部编译运行以对应工作区云端证据为准。

## 精确改动文件

以下相对`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus`；此外仅本报告。共58项：

- `.github/workflows/rust-control2.yml`
- `CHANGELOG.md`
- `Cargo.toml`
- `LICENSES/README.md`
- `LICENSES/aioice-0.10.2/LICENSE`
- `LICENSES/async-trait-0.1.89/LICENSE-APACHE`
- `LICENSES/async-trait-0.1.89/LICENSE-MIT`
- `LICENSES/dialoguer-0.12.0/LICENSE`
- `LICENSES/pexpect-4.9.0/LICENSE`
- `LICENSES/relay-notices.json`
- `LICENSES/relay-sources.json`
- `LICENSES/stun-0.17.3/LICENSE-APACHE`
- `LICENSES/stun-0.17.3/LICENSE-MIT`
- `LICENSES/turn-0.17.3/LICENSE-APACHE`
- `LICENSES/turn-0.17.3/LICENSE-MIT`
- `LICENSES/webrtc-util-0.17.3/LICENSE-APACHE`
- `LICENSES/webrtc-util-0.17.3/LICENSE-MIT`
- `README.md`
- `cf-edge/DEPLOYMENT.md`
- `cf-edge/scripts/package.py`
- `cf-edge/scripts/relay-scenario.mjs`
- `cf-edge/scripts/smoke.mjs`
- `cf-edge/src/contract.json`
- `cf-edge/src/relay.ts`
- `cf-edge/src/router.ts`
- `cf-edge/test/relay.spec.ts`
- `openapi.yaml`
- `scripts/verify_openapi.py`
- `scripts/verify_server.py`
- `server/Cargo.toml`
- `server/src/api/auth.rs`
- `server/src/api/meta.rs`
- `server/src/api/mod.rs`
- `server/src/api/relay.rs`
- `server/src/cli.rs`
- `server/src/config.rs`
- `server/src/lib.rs`
- `server/src/relay/config.rs`
- `server/src/relay/mod.rs`
- `server/src/relay/policy.rs`
- `server/src/relay/socket.rs`
- `tests/certificate_cases.py`
- `tests/control_plane.py`
- `tests/harness.py`
- `tests/relay_runtime.py`
- `tests/requirements.txt`
- `tests/security_cases.py`
- `tests/setup_runtime.py`
- `tests/webui_state.mjs`
- `tui/Cargo.toml`
- `tui/src/cloudflare.rs`
- `tui/src/main.rs`
- `tui/src/wizard.rs`
- `webui/app.js`
- `webui/index.html`
- `webui/openapi.yaml`
- `webui/operations.js`
- `webui/style.css`
