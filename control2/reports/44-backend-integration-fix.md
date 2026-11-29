# 44 — 后端容量、重试、公开证书契约与云端归档修复

日期：2026-11-29。源码根：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus`。基线 `a8ac7a2e0b4fa505109e585b85b9499e83432ed1` / `dev2`。

**源码与静态验证完成，交主代理集成；云端运行和真实发布产物待验。** 已完整读取任务44、报告22/19/33、任务35全文（含T6）、35执行范围及41云端归档任务。修改限定为Onexus全仓和本报告；没有Git写操作、编译、workerd运行、工作流触发、派发代理或联系运行代理。所有shell经fastctx `on hei1491`。开始时工作区干净，`git diff --check`通过，67个相关源码/配置文件无CRLF；最终39个修改/新增文件均为LF。

## 1. 22五项问题及明确的候选重试语义

| 问题 | 实现与静态证据 | 云端验收入口 |
|---|---|---|
| serde精确依赖冲突 | `Cargo.toml:28–32`统一serde `=1.0.229`、serde_json `=1.0.154`，保留原Ornova rev等待35发布 | `rust-control2.yml` lockfile及Linux/Windows矩阵；目前仍受旧Ornova依赖约束 |
| CF会话/幂等记录持续积压 | 新`cf-edge/src/session-capacity.ts`在写入batch内回收本账号已过保留期会话及过期幂等记录，各最多200条；随后检查全部保留行硬上限。每设备400会话/600幂等、每账号2000会话/6000幂等。pending仍为10。Rust同步总量上限，其原请求维护事务负责回收 | 新`cf-edge/test/capacity.spec.ts`真实D1三用例，见下文 |
| CF隐藏文件导致清单缺件 | CF复制Web UI时排除`.gitkeep`；完整目录先归档，逐成员核对清单；原目录artifact启用`include-hidden-files:true` | CF同run完整包与独立发布资产上传；下载原始artifact后复核 |
| 有效幂等记录引用清理会话返回404 | CF`session-store.ts`仅在主体/key/正文命中后将引用会话404映射410；accept/reject/close的会话读取延至幂等查询之后。Rust`decide`同样先重试再预读；创建先读归属tombstone，使目标撤销不提前遮蔽有效重试。普通GET和无关主体继续404 | 同一`shared-scenario.mjs`覆盖create/accept/reject/close清理后410、异正文409、普通GET/新key/第三设备404 |
| Rust未执行共享场景 | Rust工作流固定Node24.22.3/npm11.19.1、`npm ci`、原`contract:compile`；`verify_server.runtime → tests/shared_contract.py → cf-edge/scripts/smoke.mjs → sharedScenario`实际调用同一文件 | 独立临时HTTPS实例、部署生成证书、`NODE_EXTRA_CA_CERTS`正常信任、原AJV响应schema，无关闭TLS校验 |

候选同generation同完整正文立即重试返回原receipt，不重复写修订/通知、不消耗候选业务限频；主体60次/分钟仍保留。Rust从`auth::limits`移除候选专属限频，在`publish`已有同代比较之后调用`store::rate`；CF原原子generation条件保持。共享场景覆盖立即重试、新generation退避429、不同候选/证书409、退避后新代数+同公钥重签证书更新成功、旧代数409。原独立Python用例移除同正文重试前的`clear_rates`，未删除原workflow测试。

D1容量云端用例经现有`router.dispatch`执行鉴权、业务限频及真实D1 batch，测试Context仅注入模拟时间：7台设备、6个源每6秒创建并关闭，连续30分钟共1800会话/3600会话请求及60次租约；负载期间不清限频。每300秒执行真实`maintain`，期望5个观测点均300条会话、过期积压0。另覆盖400会话限额与600幂等限额失败后无业务残留、过期幂等回收。cron每次最多8轮、各表每轮200行，下一次继续剩余积压；请求授权仍即时检查TTL。

## 2. 标准传输公开证书契约

唯一正式契约仍为`Chenova-Onexus/openapi.yaml`，`WireVersion`、两后端meta/会话快照/请求均升为`ornova/0.2`，共享用例验证拒绝0.1。旧ObjectId的UDP头绑定及Admission的X25519/自有签名描述已移除。候选`transport`保持`udp`。

`DeviceTransportIdentity`固定四个必需字段，禁止未知字段：

| 字段 | 约束 |
|---|---|
| `profile` | 常量`quic-v1-x509/1` |
| `root_certificate_der` | 规范无padding base64url，编码2–2731字符，解码1–2048字节 |
| `root_certificate_sha256` | 64位小写hex，必须等于提交DER摘要 |
| `server_name` | ≤253 ASCII字符，严格等于`d-<token设备ID前32位>.<后32位>.devices.ornova.invalid` |

`PublishCandidatesRequest.transport_identity`与`CandidateSet.transport_identity`均必需。CF在同一个UPDATE写入generation/hash/candidates/identity/receipt；Rust在同一事务upsert对应字段、session revision及通知。完整正文hash包括证书。只有accepted且未到期的两端设备token可以发布自己的一端，缺字段/额外字段/非规范编码/过大DER/错误摘要/错误设备名拒绝。

后端保存有界公开字节，不解析ASN.1或替代端侧认证。端侧35必须核对根SPKI=已批准SessionPeer.identity_key、device_id、名称、profile，再交默认rustls验证器。双方CandidateSet齐备后直接mTLS与TLS后业务授权；HTTP重新取得admission不增加消费权。共享后端场景使用公开证书存储fixture，注册设备为运行时随机key，其SPKI绑定验收仍属于35真实端侧用例。

样例位置：正式`openapi.yaml`的`DeviceTransportIdentity`、`CandidateSet`、`PublishCandidatesRequest`及publish请求例子；机器可读公开证书为`cf-edge/scripts/transport-public.json`。主代理可直接取其中`transport_identity`组成：

```json
{
  "candidate_generation": 1,
  "transport_identity": {
    "profile": "quic-v1-x509/1",
    "root_certificate_der": "MIIBazCCAR2gAwIBAgIBLDAFBgMrZXAwSzFJMEcGA1UEAwxAY2EyYTg4MGU1MTI5YTkyMDY4MzJmOTM5MDhjNWZlZTlhZjMwZGJkMTkwODU1ODI3OTFlOTA3ZjRhNWMzNmVhOTAeFw0yNjAxMDEwMDAwMDBaFw0zNjAxMDEwMDAwMDBaMEsxSTBHBgNVBAMMQGNhMmE4ODBlNTEyOWE5MjA2ODMyZjkzOTA4YzVmZWU5YWYzMGRiZDE5MDg1NTgyNzkxZTkwN2Y0YTVjMzZlYTkwKjAFBgMrZXADIQDXWpgBgrEKt9VL_tPJZAc6DuFy89qmIyWvAhpo9wdRGqMmMCQwEgYDVR0TAQH_BAgwBgEB_wIBADAOBgNVHQ8BAf8EBAMCAQYwBQYDK2VwA0EAsxl1BcExbXV90u2wAGFGLk58T9VZ3vqM7HyfktV1IvOmbFycs1X08PQuel2pV5fX2UU7qtnIVW0rXTmkL76nAw",
    "root_certificate_sha256": "3c2c155223223416a35fd67ff8bcba7ea94c64d5d5461e451897b09e7c746c87",
    "server_name": "d-ca2a880e5129a9206832f93908c5fee9.af30dbd19085582791e907f4a5c36ea9.devices.ornova.invalid"
  },
  "candidates": []
}
```

上述JSON复用正式OpenAPI公开示例；测试时使用其对应设备，实际客户端发布自身根证书。该公开测试根DER为367字节，SPKI对应现有SessionPeer示例`ca2a880e5129a9206832f93908c5fee9af30dbd19085582791e907f4a5c36ea9`及公钥`11qYAYKxCrfVS_7TyWQHOg7hcvPapiMlrwIaaPcHURo`。另有同公钥不同序列号的重签根供generation冲突/轮换用例使用，文件不含私钥。

已用`verify_openapi.py --sync`生成`cf-edge/src/contract.json`、`webui/openapi.yaml`；`webui/operations.js`生成后字节未变。AJV独立校验器仍由CI的`contract:compile`生成。注册签名域`ornova/register/v0\0`、`device_id`域及crypto实现文件与基线逐字节相同，正式契约所有`signing_input`例子也相同。

## 3. 升级迁移

两个原`0001`均与Git基线逐字节相同。新增：

- `cf-edge/migrations/0002_transport_identity.sql`：清除旧协议短时events/sessions，保留accounts/devices/credentials/challenges/idempotency；新增两端`*_transport_identity`列、账号/终态/状态到期索引。D1事件删除触发器保留邮箱缺口水位。
- `server/migrations/0002_transport_identity.sql`：先推进设备邮箱水位，清events/candidates/sessions；为candidates加`transport_identity_json`、账号索引，`user_version=2`。`server/src/store.rs`在首次安装依次运行0001/0002，旧v1库运行0002，未来版本拒绝。

旧会话不跨协议升级；升级后客户端重新申请协调会话。原有效幂等记录保留：旧会话accept/reject/close在600秒有效期内重试返回410；旧创建正文仍带ornova/0.1，按版本校验返回422 UNSUPPORTED_PROTOCOL，客户端须使用新key与ornova/0.2重新申请。新契约下create命中有效记录且会话已清理时返回410。CF部署先暂停旧Worker写入，再应用新增D1 migration并部署新Worker；正式部署命令仍在现有`cf-edge/DEPLOYMENT.md`，本轮没有执行。Rust停止旧进程、备份状态后启动新程序自动迁移。

根`control2/contracts/openapi.planned.yaml`按独占范围未修改，请主代理同步未来契约标识；已实施正式字段以Onexus唯一OpenAPI为准。

## 4. 同run完整发布资产

CF `scripts/package.py`补`target=cloudflare-workers`与整数`run_attempt`，保留run_url。每次构建在`cf-edge/dist/release-upload/`生成：

- `onexus-cf-dist.tar.gz`：以PACKAGE目录内容为根，含完整Worker、迁移、Web UI、配置、锁、许可证、BUILD-INFO、OpenAPI、对应源码和原始内部SHA256SUMS。
- `openapi.yaml`、`corresponding-source.tar.gz`：由PACKAGE逐字节复制；外层包中对应成员必须与独立资产完全一致。
- `SHA256SUMS`：覆盖上面3个发布资产。

独立artifact名称`Chenova-Onexus-cf-release-upload`；旧`Chenova-Onexus-cf-control2`完整目录artifact保留hidden。源码包含新增迁移、公开fixture、共享测试、打包校验器和package-lock；构建生成的validator/worker配置仍由既有CI步骤重建。

Rust保持原`Chenova-Onexus-<version>-<target>`目录包和每平台独立`-source.tar.gz`，补`run_url/run_attempt`。`dist/release-upload/`包含本平台可执行归档、对应源码及覆盖二者的SHA256SUMS；独立artifact名`Chenova-Onexus-release-<target>`。原dist artifact保留hidden。对应源码继续含完整Cargo.lock、vendor、相对`.cargo/config.toml`及所有重建输入，CI继续执行`cargo metadata --offline --locked`；排除`.env*`和`.dev.vars*`。

新增`scripts/archive_integrity.py`在两个打包流程中逐成员比较内部清单精确覆盖、实际SHA256、CF独立资产字节及外层发布清单。没有在本地产生正式发布产物。

## 5. 本轮真实静态证据

| 检查 | 实际结果 |
|---|---|
| `python -B scripts/verify_openapi.py` | 17路径/21操作、路由、引用、派生文件、Web UI同步通过 |
| `python -B scripts/verify_server.py --static` | 21操作、74条当前源码SQL在新迁移库上EXPLAIN通过、30个源码/验证文件通过 |
| `python -B -m openapi_spec_validator openapi.yaml` | 0.9.0工具返回`OK` |
| scratch `verify44.py` | 提取当前源码回收/容量/INSERT/close/cron SQL执行SQLite；每分钟60会话、30分钟共1800会话，300/600/900/1200/1500秒存量均300，过期积压0；幂等存量从612稳定到1200 |
| 容量临界与cron续清 | 400设备会话、2000账号会话、600设备幂等、6000账号幂等临界断言通过；2001终态积压按预算两次清为401、0；邮箱≤128 |
| 候选原子SQL | 直接提取CF动态两角色SQL执行：generation/identity同写、同代不增revision/event、后续断言失败同时回滚identity和通知均通过 |
| v1→v2迁移 | 两个旧库夹具均保留账号/设备/有效幂等，清空旧会话，foreign_key_check通过，Rust user_version=2 |
| 证书/示例/签名 | 公开根367字节，解析根约束与公钥派生ID一致；47个schema示例通过Draft202012+FormatChecker；签名输入与两个crypto文件保持基线字节 |
| CF归档函数 | 在scratch复制源码并使用明确标注的假Worker输入，真实执行Python压缩函数；19个完整包成员含清单、56个源码成员，独立资产同字节，删除成员的反例被拒绝。该样本不是可部署Worker |
| 格式/差异 | 本机已有rustfmt1.94仅用于修改文件的格式整理和`--check`，无编译；最终39文件LF，`git diff --check`通过；CI仍用1.100.1格式检查 |

复现脚本与结果：

- [verify44.py](C:/Users/HEI/.fastctx/world/conversations/codex-a68108ab/scratch/verify44.py)
- [verify44-results.json](C:/Users/HEI/.fastctx/world/conversations/codex-a68108ab/scratch/verify44-results.json)
- [verify44.log](C:/Users/HEI/.fastctx/world/conversations/codex-a68108ab/scratch/verify44.log)
- [candidate-sql44.py](C:/Users/HEI/.fastctx/world/conversations/codex-a68108ab/scratch/candidate-sql44.py)：两角色候选原子写入/幂等/回滚验证。
- [files44.json](C:/Users/HEI/.fastctx/world/conversations/codex-a68108ab/scratch/files44.json)：全部39个修改/新增文件路径、行数与SHA256。

Python校验依赖仅安装于scratch：OpenAPI validator0.9.0要求jsonschema≥4.26，临时环境使用4.26.0；仓库Rust测试的jsonschema4.23.0与CF独立Python安装流程未改动，二者不在同一CI环境合并安装。

## 6. 主代理的单一rev集成位置与云端待验

**唯一Ornova rev修改位置：`Chenova-Onexus/Cargo.toml:32`的`workspace.dependencies.ornova.rev`。** 当前仍是`125064eb18f4602e6ce8867b9b51d7ce6c87825d`，没有猜测新提交或改成浮动branch。主代理等待35完成并发布已审核提交，再把此处换成真实完整SHA；云端生成/验证Cargo.lock后审核回填。serde本仓已统一，不能据此认定旧rev的依赖冲突已经云端解决。

云端待验：

1. CF既有完整lint/types/typecheck/workerd+D1测试与新增容量三用例、同一共享场景、dry-run构建和打包；真实D1压力结果必须与本轮SQLite静态结果分别记录。
2. Rust新rev依赖解析、同一Cargo.lock的Linux/Windows fmt/test/clippy/release构建；原HTTPS/安全/证书/UDP测试全部保留，加独立HTTPS共享JS场景和AJV响应校验。
3. 下载同run的CF/Rust原始artifact，检查内部SHA256SUMS和外层发布SHA256SUMS、run_url/run_attempt/target、对应源码锁与审核rev、独立CF资产同字节；由根交付验收按33冻结计划记录真实artifact ID/原始ZIP哈希。
4. 与35的端侧真实控制面批准→双方候选证书交换→mTLS→一次业务授权→echo集成，含错误root/SPKI/SAN拒绝。该真实QUIC链路不是后端存储fixture或静态校验能够确认的结果。

本轮交付状态：修复代码、升级迁移、共享云端验收入口、完整云端归档流程和静态证据已备齐；真实云端运行与新Ornova rev集成由主代理接续。
