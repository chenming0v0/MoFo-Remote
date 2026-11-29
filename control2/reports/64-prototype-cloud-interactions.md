# 64：真实共源 Wasm 原型交互修复

已完成 run `46247583329` 的 14 项失败取证及对应源码修复，静态检查通过。修改后的 17 项真实交互和每平台 29 张截图仍待主代理提交后在 GitHub 验收；当前不能记为 14 项已云端通过。

## 实施前方案

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，分支 `dev2`，读取时根 HEAD `5fde4c7121925157629d7e6408d13f1be06f9801`，Oreach gitlink `40cc107617b2ce7764b11a12585174207d8a9a9f`。先将以下方案写入本报告，再修改源码。

已完整读取任务 64、`control2/CLOUD-ONLY.md`、`control2/UI-REQUIREMENTS.md`、报告 47、原型 README、全部 QA 源码、原型 workflow；读取失败日志并核对共享源码。原型范围无既有 diff，文本均 LF；官方 `gradlew.bat` 保持 CRLF；修改前 `git diff --check` 通过。

1. 下载失败 artifact `15304524125`，读取 14 项 screenshot、ARIA、trace DOM 和动作坐标。仅解析既有云端产物。
2. 对照云端已提交 Oreach `40cc107` 及固定 Compose 版本，定位滚动区域、实际 Canvas 命中与输入焦点。依据证据修改鼠标、滚轮、键盘流程。
3. 增加可审查的 bbox、Canvas/滚动区域、pointer target 和输入结果证据。保留 17 组断言、双视口每平台 29 张截图门禁与水印。
4. 本机仅编辑、静态解析、归档校验；交付修改路径、根因、检查结果及云端命令。提交、推送及下一轮触发由主代理统一执行。

## 云端证据来源

- Run：https://github.com/chenming0v0/MoFo-Remote/actions/runs/46247583329 ，attempt 1，事件 `pull_request`，head `5fde4c7`，结果 3 通过、14 失败。
- 失败 artifact：`15304524125`，大小 `165484444` 字节；GitHub 元数据摘要 `01bb9c63c7f1e20c86276649837cd386de8ad2a2fcbc6d232be3b54de525dcb2`。artifact 名为 `oreach-prototype-failure-a3510c43924f0c00ab17ed8dcbe92995d1457740`，报告保留原始 run head 与 artifact 名，不将两者混用。
- 先执行 `gh api .../actions/artifacts/15304524125/zip` 原始下载，50 秒超时时收到 `113868800` 字节，不是完整 ZIP。之后只读任务允许的 `codex-e150c4d6/scratch/artifact_slice.py`，在本会话 scratch 建立副本，用 HTTP Range 提取 108 个相关成员，由 `zipfile` 校验成员 CRC。没有声称验证完整 ZIP 摘要。
- 完整取回 14 份 trace、14 张失败截图、ARIA/error-context、既有场景图及 `results.json`；逐项查看截图，离线展开 trace 的增量 DOM 引用。
- 持久证据索引：`design-preview/qa/cloud-evidence-46247583329.json`，含 14 项失败各自的 artifact 目录、trace SHA-256、关键 bbox/动作和根因。

本机证据根：

`C:/Users/HEI/.fastctx/world/conversations/codex-1b978084/scratch/evidence/qa/test-results/`

每个表中 case 的目录包含 `test-failed-1.png`、`error-context.md`、`trace.zip`、`trace/resolved-dom.json`。重建脚本与摘要：

- `C:/Users/HEI/.fastctx/world/conversations/codex-1b978084/scratch/analyze_trace64.py`
- 同目录 `trace-summary.json`、`audit_dom64.py`、`dom-audit64.json`、`static-validation64.json`。

## 14 项失败与根因

| case 目录名（均在上述证据根） | 失败现场 | 根因及修复 |
| --- | --- | --- |
| accounts-windows：四导航、在线离线设备、分页与收藏 | 加载更多按钮 bbox 全零，页面仍在顶部 | 离屏裁剪被当作位于顶部；改用可见邻居顺序向下滚动 |
| accounts-android：四导航、在线离线设备、分页与收藏 | 已进入协助页，收藏设备按钮 bbox 全零 | 同上 |
| accounts-windows：双身份自动优先级、置顶与注销隔离 | 验证账号会话 bbox 全零 | 同上 |
| accounts-android：双身份自动优先级、置顶与注销隔离 | 验证账号会话 bbox 全零 | 同上 |
| accounts-windows：线路弹层和不可用线路拒选 | Tailscale bbox 全零，弹层仍在首屏 | 同上，滚轮定位到实际弹层区域 |
| accounts-android：线路弹层和不可用线路拒选 | Tailscale bbox 全零，弹层仍在首屏 | 同上 |
| accounts-windows：未登录、登录与刷新重置 | 用户名 textbox bbox 全零 | 同上；只有标题露出的卡片继续向上寻找有多个可见语义项的祖先 |
| accounts-android：未登录、登录与刷新重置 | 用户名 textbox bbox 全零 | 同上 |
| preview-windows：邀请、显式直连、诊断和目标变更 | 开启监听并创建邀请 bbox 全零 | 同上 |
| preview-android：邀请、显式直连、诊断和目标变更 | 开启监听并创建邀请 bbox 全零 | 同上 |
| preview-windows：超时与取消 | 邀请已输入；连接按钮已经上移，点击仍用旧坐标 | 等输入语义与布局同步后重新量取 bbox；后续可选公钥误判一并修正 |
| preview-windows：邀请过期、身份错误和账号失败 | 同上，尚未执行后面的账号错误流程 | 同上 |
| preview-android：超时与取消 | 已点击提交，ARIA 实际诊断为 identity_changed | DemoEngine 把缺省公钥误读为空串；仅在字段存在时校验 |
| preview-android：邀请过期、身份错误和账号失败 | expired 场景实际诊断为 identity_changed | 同上 |

### 1. 完全离屏节点的 bbox 为零，旧 reveal 滚反方向

十项滚动失败的目标均为 `(x=0,y=0,width=0,height=0)`。旧 `center = y + height/2` 得到 0，满足 `center < 165`，所以重复发送 `deltaY=-180`。截图显示控件在内容下方，trace 的可见兄弟顺序也证明应向下滚动。

实际 DOM 区域（CSS px）：

| 区域 | x | y | width | height |
| --- | ---: | ---: | ---: | ---: |
| Windows 正文 | 241 | 126 | 1199 | 774 |
| Android 正文 | 0 | 126 | 390 | 653 |
| Windows 线路弹层列表 | 534 | 223 | 372 | 480 |
| Android 线路弹层列表 | 36 | 328 | 318 | 480 |

Canvas 的实际 bbox 分别为 `(0,0,1440,900)`、`(0,0,390,844)`；语义树位于开放 Shadow DOM 内，`#cmp_a11y_root` 为 `opacity:0; pointer-events:none`。这些数值仅作证据，未写成点击偏移常量。

固定版 Compose 官方发布源码 `ComposeWebSemanticsListener.kt:277–282` 使用 `SemanticsNode.boundsInRoot` 写入 DOM；`SemanticsNode.kt:155–160` 明确此边界经过裁剪。源码 JAR：

https://repo.maven.apache.org/maven2/org/jetbrains/compose/ui/ui-wasm-js/1.12.2/ui-wasm-js-1.12.2-sources.jar

下载 SHA-256 `edc73421631aef501cb27e492e7010492465655d045e8bcfc909047b1a27cea1`，与仓库 `dependency-evidence.json` 相同。

修复后，零面积目标依据同一可见祖先内前/后可见语义项判断上下方向；鼠标移动到实际区域中心后发滚轮。Compose 当前不导出 scroll role，诊断中明确记录的是 DOM 祖先/滚轮区域及 `scrollTop/scrollHeight/clientHeight/overflowY`，滚动由 Canvas 的真实事件分派进入共享 `verticalScroll`。不写 DOM scrollTop，也不触发语义 DOM click 回调。边界是实际可见交集；仅有少量边缘像素时继续滚动。

### 2. 输入引发重排，旧语义坐标比画布慢

Windows 两条 trace：输入前「验证邀请并连接」为 `(289,750,517,51)`，输入后为 `(289,709,517,51)`。旧测试点击 `(547.5,775.5)`，位于新按钮下方。截图里邀请仍以圆点显示，按钮蓝色可用，页面没有诊断，说明输入成功但点击落空。

超时 case 的 trace：`call@74` 输入，`call@76` Tab，`call@88` 点击旧坐标；`after@call@90` 才出现新 bbox。官方 `ComposeWebSemanticsListener.kt:52–55,62–121` 显示 100ms debounce 与 1000ms 强制同步阈值。

修复后在定位/滚轮后等待该同步窗口，并有界轮询 DOM 连续两次稳定；输入先检查 Canvas 点击使 backing field 获得焦点，Ctrl+A 选区正确，再插入文字，检查原生值及共享语义值（密码只检查遮蔽字符），最后 Tab。没有强行调用 backing field.focus，也没有更改任何应用状态。所有点击重新取实时矩形，并穿过 Shadow DOM 检查实际命中 Canvas。

### 3. 缺省公钥被当作空字符串，错误场景提前失败

`DemoBackend.kt:103` 的 `JsonObject.text()` 返回非空 `String`，缺少字段时是 `""`。旧 `DemoEnginePort.kt` 用 `input.text("expected_peer_public_key")?.let`，因此字段缺省时仍进入比较，并在 `publishConnect` 和场景延迟之前抛 `identity_changed`。

Android 两项的 error-context 确认了该诊断；邀请 textbox 已在提交后清空，证明真实点击进入了共享提交逻辑。修复为仅在 `expected_peer_public_key` 字段存在时校验。传入错误、空值或与演示公钥不一致的值仍拒绝；缺省时按既有 timeout/expired/identity/success 场景运行。邀请内容及允许 payload 字段的校验全部保留。

## 修改文件与行为

以下路径均相对 `C:/Users/HEI/Desktop/MoFo-Remote(2)`：

- `design-preview/qa/geometry.mjs`（新增）：DOM 只读取证、裁剪交集、可见邻居方向、滚轮区域、Canvas 像素坐标及 Shadow DOM hit-test。
- `design-preview/qa/evidence.mjs`（新增）：有界语义同步，逐动作 `interactions.jsonl`；只旁听真实 pointerdown/wheel/beforeinput/keyup，记录目标、isTrusted、坐标与输入长度。失败附 ARIA。
- `design-preview/qa/interactions.mjs`：替换固定阈值/固定滚动位置；移除强制 focus，验证真实输入已到共享 UI。20 次滚轮上限、连续 3 次无变化提前失败。
- `design-preview/qa/accounts.spec.mjs`、`preview.spec.mjs`：仅更换 test/expect 为证据 fixture 导入，原测试正文逐字保留。
- `design-preview/qa/playwright.config.mjs`：禁止非 GitHub Actions 启动验收；考虑每次滚轮/定位的语义同步等待，单组上限 90 秒改为 180 秒，断言上限仍 20 秒，retries 仍为 0。
- `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoEnginePort.kt`：修正可选公钥校验。
- `design-preview/qa/cloud-evidence-46247583329.json`（新增）：14 项旧云端失败的可追溯索引。
- `design-preview/README.md`：交互方法、证据内容及当前验收状态。
- `control2/reports/64-prototype-cloud-interactions.md`：本报告。

实际 workflow 已能上传 `qa/test-results/` 和 Playwright 报告，因此无需修改 `.github/workflows/prototype-control2.yml`。打包脚本、29 场景清单、app.html、水印和默认主题均与 HEAD 一致。

## 已执行检查

1. 14 份 trace 离线解析及失败截图审阅；10 项零面积失败逐项核对可见语义顺序，全部指向下方。没有运行 trace viewer。
2. `node --check design-preview/qa/*.mjs` 逐文件静态语法检查通过；Python 源码 AST 及 JSON 解析通过。
3. 两个 spec 的正文与 HEAD 逐字比对，只允许 fixture 导入变化；仍为双尺寸各 8 组加外框 1 组，共 17 组。每平台 29 个 `REQUIRED_SCREENSHOTS` 完整保留，禁止失败/skip/flaky 的打包断言完整保留。
4. 修改及新增文件 UTF-8、无 BOM、LF、末尾换行、无尾随空格检查通过；`git diff --check` 通过。`gradlew.bat` 的原 CRLF 未改。
5. 生成 `scratch/static-validation64.json` 记录九个原型改动文件 SHA-256，报告另在最终交付前检查。

本轮未执行本机编译、应用、Playwright 或浏览器测试；没有 Git 写入、提交、推送、workflow dispatch、联系代理或派发子代理。其他活动任务在工作区的改动均由其所属任务维护。

## 主代理下一轮 GitHub 验收

本轮针对 Oreach `40cc107`。任务 61 工作区已有注册/真实线路/控制会话/TS 新接口及按钮变化，例如「验证账号并注册 / 刷新设备」「使用手动邀请诊断直连」和新增字段；本任务保持其源码只读。若主代理先集成 61，需要先适配 DemoEngine/DemoBackend 的新接口、入口注册信息及相应表单定位，不能直接把旧接口用例跑在新版 UI 后将失败归为本轮坐标问题。

在主代理完成本轮变更提交、确认共享 gitlink 与待验接口版本后，仅在 GitHub 触发新提交：

```bash
gh workflow run prototype-control2.yml --repo chenming0v0/MoFo-Remote --ref dev2
gh run list --repo chenming0v0/MoFo-Remote --workflow prototype-control2.yml --limit 5
```

workflow 顺序保持：clean-source preflight → 字体准备 → `wasmJsBrowserDistribution collectPreviewDependencies` → stage → npm/Chromium 安装 → `npm test` → finish。

验收要求：17/17 无跳过、无 flaky；Windows 1440×900/Android 390×844 各 29 张指定场景图及常驻水印；逐项确认收藏、账号隔离、线路拒选、真实输入、监听/连接、取消、RTT 清除和错误诊断。检查新增 `interactions.jsonl` 的 click/wheel 命中 Canvas、浏览器事件 isTrusted 及滚动前后几何变化，人工审阅截图。若再次失败，保留该 run 的日志、JSONL、ARIA、截图与 trace，继续依据这些证据定位。
