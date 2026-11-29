# 34 — CF 首轮 CI 类型/API 修复报告

日期：2026-11-29。工作根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

## 结果

已针对云端运行 `46223817744` 日志中的三处 TypeScript 错误和测试报告空上传错误完成修复。修改 4 个文件；本轮通过发布包源码核对、纯 Python 静态检查和 Git 只读 diff 检查，实际 TypeScript、workerd/D1、构建与打包结果待下一轮云端 CI 验收。

按任务要求，先读取了 `control2/reports/16-cf-implementation.md` 和 `.local/control2-ci/Chenova-Onexus-46223817744-failed.log`。工作流实际位于子仓库 `Chenova-Onexus/.github/workflows/cf-control2.yml`；工作根目录的 `.github/workflows/cf-control2.yml` 不存在，本次修改的是实施报告和失败日志对应的子仓库工作流。

## 修改与依据

以下路径相对于 `Chenova-Onexus/`。

| 文件 | 修复 | 依据与行为 |
|---|---|---|
| `cf-edge/src/validation.ts` | `TextDecoder` 选项补充 `ignoreBOM: false` | 日志明确报告该属性在 `TextDecoderConstructorOptions` 中必填。显式保留默认 BOM 处理行为；`fatal: true`、非法 UTF-8 返回 400、16 KiB 上限、重复键和 schema 校验均保留。 |
| `cf-edge/test/helpers.ts` | 公钥导出结果经 `instanceof ArrayBuffer` 收窄后构造 `Uint8Array` | 云端类型将 `exportKey` 返回值声明为 `ArrayBuffer \| JsonWebKey`。保留 `raw` 格式与真实 Ed25519 密钥，非二进制结果直接使测试失败；没有添加 `any`、类型强转或类型忽略来绕过错误。 |
| `cf-edge/tsconfig.json` | `compilerOptions.types` 中改用 `@cloudflare/vitest-plugin/types` | 已锁插件 1.10.0 的根类型入口是 Node 配置 API，`./types` 子路径才声明 `cloudflare:test`。`strict`、`noEmit` 和原有检查范围保持不变。 |
| `.github/workflows/cf-control2.yml` | 测试步骤增加 `id: runtime_tests`；按步骤实际结果上传精确的 `test-results/runtime.xml` | 类型检查失败时测试步骤被跳过，因此不再上传尚未产生的报告。测试执行成功或失败时均上传 JUnit；保留 `if-no-files-found: error`，其他文件不能掩盖预期 XML 缺失。 |

### 已锁插件 1.10.0 的真实 API

通过官方 npm registry 下载发布包到会话 scratch，校验 tarball 的 SHA-512 integrity 后读取声明和实现，没有安装包或执行包内代码。

- `package.json`：根入口 `.` 的类型为 `./dist/pool/index.d.mts`；`./types` 的类型为 `./types/cloudflare-test.d.ts`。
- `types/cloudflare-test.d.ts:1`：声明 `cloudflare:test` 模块。
- `types/cloudflare-test.d.ts:200–215`：导出 `D1Migration` 和 `applyD1Migrations(db, migrations, migrationsTableName?)`，并说明迁移应由 Node 侧 `readD1Migrations()` 读取。
- `dist/pool/index.d.mts:994,1024`：声明并导出 `readD1Migrations`，同时导出 `cloudflareTest`。
- `dist/worker/lib/cloudflare/test.mjs:1`：运行时真实导出 `applyD1Migrations`；`test-internal.mjs:25–43` 中实现迁移记录、prepared statements 和 D1 batch。
- `types/cloudflare-test.d.ts:3–13`：推荐通过 `cloudflare:workers` 使用 `env`、`exports.default.fetch()`，现有测试已经采用这一方式。

因此 `test/setup.ts` 从 `cloudflare:test` 导入迁移 API 和类型是正确的，无需更换模块、手写声明或删除迁移。修复类型入口即可让 TypeScript 找到正式声明；`vitest.config.ts` 的 Node 配置 API 导入保持原样。

发布包 integrity：

```text
sha512-iGnweIqaQxj+lz8uwnK96B1pJeGTwIyMdjx8/vw5UcnbRp1iMTllvII1EfhXzbhd7/zauXsf7LPnIT27W6Weog==
```

依据：[官方 npm 版本元数据](https://registry.npmjs.org/@cloudflare%2fvitest-plugin/1.10.0)、[1.10.0 发布源码包](https://registry.npmjs.org/@cloudflare/vitest-plugin/-/vitest-plugin-1.10.0.tgz)、[Cloudflare 官方迁移说明](https://developers.cloudflare.com/workers/testing/vitest-integration/migration-guides/migrate-to-vitest-plugin/)。官方说明同样要求使用 `@cloudflare/vitest-plugin/types`，配置辅助函数从包根入口导入。

### 测试报告上传条件

```yaml
if: ${{ always() && (steps.runtime_tests.outcome == 'success' || steps.runtime_tests.outcome == 'failure') }}
```

| `runtime_tests.outcome` | 上传行为 |
|---|---|
| `success` | 上传 `runtime.xml`；文件缺失仍报错 |
| `failure` | 上传已产生的失败报告；文件缺失仍报错，测试失败状态保留 |
| `skipped` | 跳过上传，包括类型检查先失败的情况 |
| `cancelled` | 跳过上传，不要求被取消的测试产生完整报告 |

`always()` 让已执行的测试报告在后续构建失败时仍可上传。没有创建占位报告，也没有使用目录中存在其他文件作为报告成功的条件。

## 验证记录

- 修改前检查目标 diff 和换行：目标文件无既有修改，均为 UTF-8/LF、无 BOM，没有 CRLF 混改。
- 纯 Python 临时脚本读取实际发布包，确认类型导出、迁移 API 声明、运行时导出和配置 API 相符。
- 解析实际 JSON/YAML，验证配置只改变测试类型入口；求值实际上传条件的四种状态，结果符合上表。
- 对比 Git HEAD 与当前文件，确认所有 14 个运行测试用例及断言、迁移初始化、Vitest 配置、依赖版本、其他 CF 源码和 SQL 迁移保持原样；请求校验只有显式补全 decoder 默认选项这一处变化。
- 确认 JUnit 输出位置与精确上传路径一致，所有三个 artifact 上传步骤仍设置 `if-no-files-found: error`。
- `git -C Chenova-Onexus diff --check -- cf-edge .github/workflows/cf-control2.yml` 通过；4 个修改文件均保持 UTF-8/LF、无 BOM。

临时核验脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-5d3a7422/scratch/cf-ci-fix/check_static.py`，未加入项目。

未进行本地 npm 安装、编译、TypeScript 检查、Vitest 或 Wrangler 运行；未进行 Git 写操作、调用或联系子代理。没有生成或修改 package-lock，也没有修改 Rust 代理文件。上述静态结果不构成下一轮云端 CI 已通过的记录。

## 主代理后续 CI 步骤

1. 从首轮 CI 的 `onexus-cf-package-lock` artifact 下载并回填 `Chenova-Onexus/cf-edge/package-lock.json`，连同本次 4 个修改文件由主代理集成；本轮没有重生成锁文件或改变依赖版本。
2. 在目标分支触发 `CF control2`。确认 `npm ci`、正式契约检查、`npm run types`、`npm run contract:compile` 和 `npm run typecheck` 依次通过。
3. 确认 `npm run test:runtime` 在真实 workerd/D1 中执行全部 14 项测试，迁移成功，Ed25519 和 HTTP 响应 schema 验证通过，并产生非空 `cf-edge/test-results/runtime.xml`。
4. 确认 `npm run build` 的 Wrangler dry-run 和 `python scripts/package.py` 完成；验收 `onexus-cf-package-lock`、`onexus-cf-test-results`、`Chenova-Onexus-cf-control2` 三个 artifacts。
5. 若前置阶段失败，读取实际失败阶段日志；若测试阶段失败，读取 JUnit 和 workerd 日志继续处理真实报错。只有云端全部通过后才将 CF 交付包纳入 Release 验收。
