# 16 — CF 控制面实施报告

日期：2026-11-29。版本：`0.1.0-control2.1`。工作根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

## 交付结论

在任务授权范围内完成 CF 控制面源码、D1 迁移、正式 `Chenova-Onexus/openapi.yaml`、共享静态管理页、云端测试和打包工作流。正式契约包含 17 个路径、21 个操作，operationId 和业务字段沿用锁定草案，操作标为 implemented。改密、管理员、punch-grants、relay 未纳入正式路径。

本地已通过契约结构、schema 示例、路由同步、SQL prepare、文件格式和工作流静态检查。**本轮未运行 TypeScript/Worker 编译、Vitest、Wrangler dry-run 或远程部署；云端 CI 尚待主代理触发，当前没有生成并验收的 CF 二进制包或 package-lock。** implemented 表示对应源码已落地，发布仍须取得实际云端运行记录。

已完整阅读任务书、PLAN、DECISIONS、IMPLEMENTATION-CONTRACT、03 CF 探索报告、07 OpenAPI 规划和 3,617 行草案。仅在授权目录及本报告写文件。没有修改 server/tui、根 Cargo 或其他代理文件；没有 Git 写操作、子代理调用或 CF 资源创建。所有 shell 均通过 fastctx `on hei1491`。

## 具体文件

以下路径均相对于 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/`。

| 文件 | 实现内容 |
|---|---|
| `openapi.yaml` | 唯一正式 HTTP 契约；裁剪未来操作、保留可达 schema 与原 operationId |
| `scripts/verify_openapi.py` | 重复 YAML 键、引用、21 路由、snake_case、派生投影与 Web UI 检查；`--sync` 更新生成文件 |
| `cf-edge/src/index.ts`、`router.ts` | HTTPS origin、CORS、统一错误/响应头、21 操作分派、身份 scope |
| `cf-edge/src/auth.ts`、`crypto.ts` | 注册策略、邀请码原子消费、scrypt、登录/退出、令牌摘要、Ed25519 注册签名格式 |
| `cf-edge/src/devices.ts` | 公钥派生 ID、挑战、登记/恢复、列表/详情/改名/撤销、租约与监听窗口 |
| `cf-edge/src/sessions.ts`、`session-store.ts`、`candidates.ts` | 同账号会话、CAS 批准/拒绝、幂等引用恢复、候选代数、终态与 TTL |
| `cf-edge/src/mailbox.ts`、`cursor.ts` | 有界事件、HMAC 主体绑定游标、分页、水位与缺口恢复 |
| `cf-edge/src/db.ts`、`rate.ts`、`maintenance.ts` | D1 prepared/batch、事务断言、实时限频、定时有界清理 |
| `cf-edge/src/validation.ts`、`types.ts`、`meta.ts` | 契约约束、类型、实际能力与资源上限；公开 KV 只读 |
| `cf-edge/src/contract.json` | 正式 OpenAPI 的生成投影，供 Worker 请求校验及测试引用 |
| `cf-edge/migrations/0001_initial.sql` | 账号、设备、凭据、挑战、会话、邮箱、幂等、限频、实例和事务断言；状态通知与邮箱上限触发器 |
| `cf-edge/test/*.spec.ts`、`helpers.ts`、`setup.ts`、`vitest.config.ts` | 14 项云端真实 workerd+D1 测试；每个 HTTP 响应使用 AJV 2020 schema 校验 |
| `cf-edge/scripts/compile-contract.mjs` | 云端 Node 预生成独立 AJV 校验函数，workerd 不动态编译 schema |
| `cf-edge/scripts/shared-scenario.mjs`、`smoke.mjs` | 可共用于 CF/Rust HTTPS staging 的同一组正/负向 HTTP 场景 |
| `cf-edge/package.json`、`tsconfig.json`、`wrangler.jsonc`、`redocly.yaml`、`.gitignore` | 固定工具链、独立 control2 配置、检查命令及生成物忽略 |
| `cf-edge/scripts/package.py` | Worker、迁移、Web UI、正式契约、锁文件、许可、对应源码、构建元信息及 SHA256SUMS 打包 |
| `cf-edge/DEPLOYMENT.md`、`NOTICE` | 部署配置与许可证交付说明；没有新增手写 API 对接文档 |
| `webui/index.html`、`style.css`、`app.js`、`operations.js`、`openapi.yaml`、`_headers` | 中文静态管理页、由契约生成的操作表/契约副本与 CSP |
| `.github/workflows/cf-control2.yml` | 分支策略、锁文件、lint、类型、workerd 测试、dry-run 构建和 artifacts |

## 已实现的行为

### 账号和设备

- `/v0/health` 读取 D1 就绪状态；`capabilities` 返回账号、设备和信令可用，punch/relay/admin/e2ee_handshake/media 为 false，协议协调版本为 `ornova/0.1`。
- 未设置或未知注册模式均关闭。`invite` 模式需部署负责人在 D1 预置一次性邀请码摘要与有效期；只有显式 `open` 才开放注册。邀请码消费与账号插入处于同一 batch。
- scrypt 固定 `N=32768,r=8,p=3,maxmem=64MiB`，16 字节 salt、32 字节派生值；保存在 D1。未知用户走同成本 dummy 哈希；错误用户名/密码统一 `INVALID_CREDENTIALS`。
- `a1_` 和 `d1_` 令牌分别为独立 32 字节随机数，D1 只存 SHA-256 摘要。账号 token 24 小时，设备 token 30 天；每次受保护事务重新检查当前凭据和主体状态。
- 设备 ID、公钥指纹和注册 signing_input 严格采用草案编码。挑战绑定账号、实例、HTTPS origin、公钥与 ID，60 秒一次消费；只保存公钥与签名证明。
- 恢复同账号同公钥设备返回 200，新设备返回 201。恢复在一个事务中消费挑战、替换 token、清除租约、关闭未完成会话。设备 tombstone 保留归属，不能跨账号转移。
- 账号/设备令牌均可读取同账号设备；改名/撤销只接受账号令牌，租约只接受对应设备令牌。设备列表不含候选地址。
- 90 秒租约、30 秒续租间隔；显式等待最多 120 秒，续租不延长仍有效的等待窗口。关闭监听保留原 polling_until 以接收终态通知。

### 信令、原子性和资源约束

- 源设备由 token 确定；目标必须同账号、不同设备、在线且正在监听。只支持 `diagnostic_echo`。
- pending 60 秒；仅目标设备以 expected_revision 原子批准/拒绝。批准生成唯一 context/准入凭据，协调 120 秒、准入 60 秒。真正 X25519/E2E 握手交给 Ornova。
- D1 条件断言使用 `RAISE(ABORT)` 触发器，使错误中断完整 batch。通知由实际 INSERT/修订变更的触发器产生；零行竞争失败不会写成功事件。
- 创建/批准/拒绝/关闭幂等记录按设备+方法+路径+键分域，600 秒保留引用和正文摘要；重试重新鉴权并读取当前快照，不保存含秘密的旧响应。
- 候选只在 accepted 有效期内开放，每端最多 8 个，IP 字面量校验；TTL 最多 60 秒且不越过会话。代数严格增加、同代同正文可重试，同代异正文/旧代数冲突；新更新每设备两秒最多一次。
- 邮箱最多每设备 128 条、事件 300 秒，仅保存状态提示。读游标不删除消息；游标 HMAC 绑定账号、设备、端点、水位和 300 秒有效期。过期/被截断水位返回 410。
- 过期、关闭、撤销不再返回候选和 admission。终态保留 300 秒，关闭不延长 TTL。请求内使用当前时间重新判定有效期；cron 只回收空间。
- 每账号最多 10 个有效设备、3 个有效未消费挑战、20 个账号 token；每设备最多 10 个 pending 会话。D1 限频覆盖公开入口、密码、挑战/登记、会话创建、邮箱、候选、租约和默认主体请求。
- 实际读取最多 16 KiB，UTF-8 JSON、重复键/未知字段/媒体类型/内容编码检查；display_name 最多 128 UTF-8 字节，密码原样处理。401 带 WWW-Authenticate，429 带 Retry-After，所有响应 no-store。

### 静态管理页

可选 HTTPS API origin、查看 capabilities、账号登录/退出、设备列表/改名/撤销、设备 token 查看参与会话及分页。账号 token 不扩权读取会话，因此查看会话要求设备 token。凭据只在页面内存，刷新、离开或切换服务器后清除；DOM 内容使用 textContent/createElement，未使用 innerHTML 或浏览器持久存储。

## 验证记录

本轮实际执行的是静态检查：

- `python scripts/verify_openapi.py`：17 路径 / 21 操作，引用、路由与派生文件同步通过。
- `openapi-spec-validator 0.9.0`：OpenAPI 3.1 标准结构通过。
- `jsonschema 4.26.0`：74 个 schema/响应示例校验通过。
- Python sqlite3 解析迁移并对源码中 53 条 SQL 执行 `EXPLAIN` prepare：通过。该检查不替代真实 D1 事务测试。
- Python AST、JSON/JSONC、UTF-8/LF、SPDX、工作流分支和 `if-no-files-found:error` 检查通过；Git 只读 `diff --check` 通过。
- npm registry 只读核对了 Cloudflare 插件导出、Wrangler 环境配置与 AJV 生成器结构，没有本地 npm 安装、TS 编译或 Worker 测试。

云端 14 项测试覆盖：注册登录与统一错误、单次邀请码竞争、真实 Ed25519 持钥证明、挑战/令牌 TTL、账号设备 scope、跨账号/第三设备拒绝、恢复/撤销、租约、会话批准/拒绝竞争、幂等创建重试、候选校验与过期、邮箱分页/缺口/上限、清理、共享 CF/Rust 场景。它们已编写，尚待 CI 执行。

## CI 命令与制品

工作流 push 仅 dev2/main2；PR 仅同仓 dev2→main2；提供 workflow_dispatch。Node `24.22.3`、npm `11.19.1`、TypeScript `7.0.2`、Wrangler `4.169.0`、Vitest `5.1.2`、`@cloudflare/vitest-plugin 1.10.0`、Redocly `2.84.0`、AJV `8.20.0`、ajv-formats `3.0.1`，Node 类型 `24.19.4`。

从 `Chenova-Onexus/cf-edge` 在云端依次执行：

```sh
# 仅首次缺少锁文件时执行；生成后上传供主代理回填
npm install --package-lock-only --ignore-scripts
npm ci
python ../scripts/verify_openapi.py
python -m openapi_spec_validator ../openapi.yaml
npm run contract:lint
npm run types
npm run contract:compile
npm run typecheck
npm run test:runtime
npm run build
python scripts/package.py
```

`npm run build` 为 `wrangler deploy --env control2 --dry-run --outdir dist/worker`。工作流不含远程迁移、部署或生产凭据。

上传 artifacts：`onexus-cf-package-lock`、`onexus-cf-test-results`、`Chenova-Onexus-cf-control2`。所有 upload-artifact 均设置缺文件报错。CF 包包含 worker、迁移、Web UI、正式契约、精确锁文件、部署模板、LICENSE/NOTICE、对应源码归档、BUILD-INFO.json、SHA256SUMS。

## 主代理待集成事项与明确差异

1. 触发 CF CI，处理实际编译/运行结果，回填云端 package-lock，然后再将通过的制品纳入 Release。本报告不替代 CI 通过证据。
2. Rust 后端应提供相同 21 个操作和字段，执行 `cf-edge/scripts/shared-scenario.mjs` 的共享场景。staging 入口为 `ONEXUS_BASE_URL` + `node scripts/smoke.mjs`；邀请模式提供两个独立邀请码环境变量。共享脚本会创建测试账号，执行结束撤销设备与登录会话，账号由专用测试环境管理。
3. Rust 内嵌静态页须一并伺服 `operations.js` 与 `openapi.yaml`；它们从根正式契约生成，修改契约后执行 `python scripts/verify_openapi.py --sync`。没有增加第二份手写对接文档。
4. CF 部署负责人手动配置真实 D1/KV ID、HTTPS origin/route、跨域 Pages origin、注册模式与邀请码。模板全零资源 ID 不可直接部署；鉴权状态不放 KV，不启用 D1 读副本。
5. 真实部署仍需测量 scrypt CPU/内存与套餐容量；没有降低密码哈希参数。workerd 通过也不构成 Cloudflare Free 配额验收。
6. 正式契约保留草案 Limits 中 punch/relay 的 TTL 字段以维持共享 schema，相关能力始终 false 且路径未发布。`wire_versions=[ornova/0.1]` 表示本控制面接受的协调版本，`e2ee_handshake=false` 表示本控制面没有端侧互操作验收证据。
7. 限频使用 D1 权威计数而非额外平台 limiter binding，便于独立部署并保持撤销一致性；这会增加请求的 D1 写入成本。当前是有界预览控制面，部署容量需结合真实流量验收。

参考官方实现资料：[Cloudflare Vitest 配置](https://developers.cloudflare.com/workers/testing/vitest-integration/configuration/)、[测试 API](https://developers.cloudflare.com/workers/testing/vitest-integration/test-apis/)、[AJV standalone 校验](https://ajv.js.org/standalone.html)。
