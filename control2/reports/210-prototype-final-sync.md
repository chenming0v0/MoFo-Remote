# Task 210：根仓双视口原型最终同步报告

日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。根仓分支：`dev2`。

## 结论

根仓预览已与当前 Oreach `commonMain` 工作树逐文件同步；严格 GitHub-hosted 门禁已经具备，不需要降低门槛或改动 workflow。正式 UI 和交互逻辑由预览直接编译同一套 Compose `commonMain`，Windows 与 Android 只注入不同的演示设备/平台参数。

本任务没有再改写已有 `design-preview/**` 或 `.github/workflows/prototype-control2.yml`：复核未发现需要补丁修复的现实缺陷。已新增 task210 计划与本报告。预览的 Wasm 构建、Playwright 实际交互、两视口截图及成功 artifact，须等 Oreach 最终提交、根仓 gitlink 更新并进入新的根仓 SHA 后由 GitHub Actions 验收；本地静态通过不等于 hosted 通过。

## 共源 UI 与行为

- `design-preview/build.gradle.kts` 将 `../Chenova-Oreach/app/src/commonMain/kotlin` 整体作为 `commonMain` 源目录，没有复制 UI、排除源码或重写页面；`Main.kt` 直接调用正式 `OreachApp`，仅注入 `DemoEnginePort`、内存演示 `SecretStore` 和演示 `LocalDevice`。
- 当前 Oreach `commonMain` 45/45 个合同路径与 `shared-ui-contract.json` 的逐文件 SHA-256 一致，缺失0、额外0、哈希差异0。`verify_contract.py` 重算的聚合 SHA-256 为 `1bf791b4de873a2ca276e765ce127888b0a026a18b3dfdbd1fefe26496fcf980`。源码提交产生前，这个结论针对当前 Oreach 工作树字节。
- 正式 `App.kt` 初始主题为 Dark；主题与组件使用 Miuix。共源界面有“我的设备 / 远程协助 / 服务器 / 我的”四项导航，宽视口切导航栏，窄视口用底部导航。预览固定 Windows `1440×900` 和 Android `390×844`，显式注入各自设备名称与 `windows`/`android` 平台值。
- `FeatureCard` 使用 Miuix Card、渐变与独立模糊背景层。服务器页与远程协助页复用同一 `RouteCard`；可选性依据线路有效期和可用状态，登录/线路选择及 RTT 状态由正式共享代码负责。服务器 HTTPS 请求延迟与设备加密 RTT 分开显示。
- “我的”页依共享身份 store 自动选择有效的官方、自建、Tailscale 身份，用户置顶可覆盖；同来源按最近登录。服务器密码默认隐藏并按 profile 读取，Tailscale 只显示身份名；切换身份或隐藏会清理页面内密码状态。
- 预览的连接、登录、线路和媒体响应由演示端口在内存生成，固定显示演示标记。协议/DTO 可以验证正式 UI 的状态路径，但不声称真实登录、网络连接或媒体播放；媒体帧、音频帧和事件序列保持0。

## 严格 hosted 门禁

现有 `.github/workflows/prototype-control2.yml` 静态复核通过，保持原样。它在 `dev2`/`main2` push、目标为 `main2` 的 PR 和手动 dispatch 时运行；PR 分支策略要求同仓 `dev2` 合并到 `main2`。hosted checkout 使用递归子模块，先执行 `preflight.py --require-clean-source`，再执行 Wasm/依赖构建、源码与许可证打包、双视口 Playwright、QA 检查和最终产物打包。

验收门槛维持：几何回归8项；Playwright 至少41组、其中至少40组 Canvas 应用交互；unexpected/skipped/flaky 为0；Windows 和 Android 各58张指定截图；QA 递归扫描交互记录、trace、报告和嵌套 ZIP 中的凭据；演示媒体数据不产生真实媒体证据。`package_preview.py` 的截图清单有58个唯一条目。成功 artifact 名称为 `oreach-prototype-control2-<root SHA>`，其中带站点 ZIP、源码 ZIP、QA ZIP、构建信息与 SHA256SUMS。

## 核验记录

- `python -B design-preview/scripts/preflight.py`：通过；wrapper、45项源码合同和静态结构检查通过，聚合摘要为 `1bf791b4de873a2ca276e765ce127888b0a026a18b3dfdbd1fefe26496fcf980`。
- `python -B design-preview/scripts/verify_contract.py`：通过，45项源码、Tailnet、密码显隐与演示媒体合同匹配。
- `python -B design-preview/scripts/test_verify_qa.py`：8/8 通过，包含官方线路双视口用例定义、Auth Key 登录等待、敏感录制关闭、嵌套 trace/ZIP 凭据扫描、58张截图与41/40最低门槛。
- `design-preview` 下7个 Python 文件 AST 解析通过；预检涵盖的 JSON/UTF-8/LF/BOM/CR/尾随空白检查通过。根仓本轮修改的22个文本路径及 task210 计划均为 UTF-8/LF、无 BOM/CR、无尾随空白并有末尾换行；`git diff --check -- design-preview .github/workflows/prototype-control2.yml` 通过。
- `python -B design-preview/scripts/preflight.py --require-clean-source`：按当前集成状态失败在预期的 gitlink 比较，不是 UI 合同失败。根仓 HEAD `533298ced50a94267721b7778c356dddde1c0189` 的 Oreach gitlink 为 `ac7ff0088572f54b6c7a04ffa74317a8f1e9a164`；Oreach 当前 HEAD 为 `1cbb1e1acf917f9a0896277d843d7349915b8313`，且子仓工作树仍有未提交改动。严格检查因此尚未进入子仓 clean-status 断言。
- 没有启动 Node、Gradle、Playwright、浏览器、Wasm、应用、媒体、Cargo、模拟器或驱动；没有提交、推送或触发 workflow，也没有调用其他代理。当前没有最终 gitlink SHA 对应的 hosted 交互/截图或成功 artifact。

## 交给主集成方的依赖顺序与命令

1. 等 Oreach `dev2` 的共享 UI/应用工作落到最终提交，并确认子仓干净：

   ```bash
   git -C Chenova-Oreach status --short
   git -C Chenova-Oreach rev-parse HEAD
   ```

   若 45 份共享源码在最终提交前继续变化，先重新运行 `python -B design-preview/scripts/preflight.py`；必须再次得到45/45及相同新聚合合同后，才更新根仓预览集成。

2. 在根仓暂存最终 Oreach gitlink 与授权范围内的预览文件/任务报告，并审阅暂存差异；更新 gitlink 必须发生在 Oreach commit 之后：

   ```bash
   git add Chenova-Oreach design-preview control2/tasks/210-prototype-final-sync.md control2/reports/210-prototype-final-sync.md
   git diff --cached --check
   git diff --cached --submodule=log -- Chenova-Oreach
   ```

   根仓最终提交并确认 Oreach 工作树干净后，再运行 `python -B design-preview/scripts/preflight.py --require-clean-source`。该命令需在包含新 gitlink 的根仓 HEAD 上执行；仅暂存 gitlink 时它仍会按旧 HEAD 失败。

3. 推送该根仓最终 `dev2` SHA 会自动触发 `prototype-control2.yml`。监控并核对其 `headSha` 与最终根 SHA 一致：

   ```bash
   gh run list --repo chenming0v0/MoFo-Remote --workflow prototype-control2.yml --branch dev2 --limit 10
   gh run view <run-id> --repo chenming0v0/MoFo-Remote --json headSha,status,conclusion,attempt,jobs,url
   gh run watch <run-id> --repo chenming0v0/MoFo-Remote --exit-status
   ```

   若新根 SHA 没有自动 run，或需对同一 SHA 重试，再执行：

   ```bash
   gh workflow run prototype-control2.yml --repo chenming0v0/MoFo-Remote --ref dev2
   ```

4. 只有 strict preflight、Wasm 构建、8项几何回归、双视口 Playwright 与截图、脱敏检查、finish 打包和上传全部成功，才把原型标为 hosted 通过；成功 artifact 应为 `oreach-prototype-control2-<最终根 SHA>`。失败时以该 SHA 的 failure diagnostics 修复后产生新提交重跑，不用旧 SHA 的结果代替。
