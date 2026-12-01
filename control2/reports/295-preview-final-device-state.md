# 295：预览最终设备状态与未登录线路修复

日期：2026-12-02。任务授权：`control2/tasks/295-preview-final-device-state.md`。状态：预览适配器修复、正式状态观测和严格断言已提交；实际编译、浏览器与同 SHA 复拍由主代理统一在云端执行。设备空态的运行根因仍待新观测定位。

## 实施前方案、基线与 owner

- 父仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`，分支 `dev`，实施前 HEAD `506f2e6f14fdb3caaa35717a3cf4cb6cf94c0498`。
- 正式 Oreach 只读追踪基线：`Chenova-Oreach` 本地 dev `40a50b5eac2badba20b61142a71505f79f27a58a`。主代理同时推进 Rust/解码与云端锁，本任务不写该仓或其它 worktree。
- 本任务 owner：父仓 `design-preview/src/**`、`design-preview/qa/**`、`design-preview/scripts/**`、`design-preview/reference/adapter.js`、本报告。实施前这些路径 staged/unstaged diff 均为空；父仓其他已暂存/未暂存工作归其它任务，提交使用 `git commit --only -- <本任务精确文件>`。
- 已检查候选 Main.kt、DemoEnginePort.kt、BrowserBridge.kt、qa/interactions.mjs、evidence.mjs、preview.spec.mjs、visual.spec.mjs、reference/adapter.js、scripts/verify_matrix.py：CRLF=0、裸 CR=0，原有换行是 LF；修改保持 LF。没有适用的额外 preview AGENTS.md。
- 已读任务、CLOUD-ONLY、280/288/291 报告、preview README。原型文件、shared/historical 合同、gitlink、workflow、STATE、既有报告均不在写入范围。

实施步骤：

1. 在 preview 的 `Main.kt` 生命周期安装只读 Compose Snapshot 观察器，新建限定字段序列化模块，经 `BrowserBridge.kt` 输出最终状态和有界历史。正式根有 `collectAsState` 与页面模型两个 `UiSnapshot` state；保留独立槽位并检查收敛，不将任意一份流收集快照冒称为页面已应用。输出每 profile 的设备数、加载时间、控制注册、错误码、身份/时间有效性，AccountState 与正式共享/双端投影数量。只序列化白名单，不输出账号文本、密码、token、请求体或整个 UiSnapshot，不注入业务数据，不替换引导。
2. 修正 DemoEnginePort 的手动 UDP 能力声明；正式预览不提供旧手动邀请入口，目标设备的 Discover/route_id/TTL/user_confirmed 安全规则仍保持。signed-out 必须没有有效默认线路和可拨候选。
3. QA boot 等待所有正式 Compose 快照槽位结束刷新并达到场景期望；成功态必须2个有效 profile、各2台，共4台，2在线/2离线。四页面矩阵截图前再次验证最终状态；设备页读取真实语义卡片并断言，禁止将错误空态当成功截图。交互后截图只记录当前状态，避免用初始场景要求覆盖合法的退出/分页动作。
4. `qa/evidence.mjs` 在断言失败时仍保存限定状态及历史；截图 metadata 绑定最终观测与页面检查。reference adapter 增加同场景的设备/线路字段供比较，不修改原型源码。
5. `scripts/verify_matrix.py` 接入最终状态/页面证据门禁，补 Python 正负内存夹具；补 preview Kotlin/Wasm 定向测试供云端执行。保留148交互、111业务截图、64三联对照、必需测试类、资源 hash 和像素门槛。只在本机运行 Python 静态/JSON/内存验证及 Git 检查。

## 源码证据与归因

- 旧运行 `46665203259` attempt 1：root `0acf092b8616b517e8f6cdcba02e3738e7107cae`，Oreach `f3c2d59134f40d0b750d869f95ec4c6d9b497612`。280 已确认8组 success 设备图为空；291 的 DTO 证明 home/official 注册、list和sessions成功，各list两台，但缺最后状态证据。
- 正式链路为 `AccountStore.refreshServer`（ensure → devices → sessions → servers）、`AccountState.devices`（身份有效期过滤）、`UiRuntime.publish`、正式根 `collectAsState`/`SideEffect.applySnapshot`、共享投影和双端列表。现有 QA 仅等待 list DTO，不能证明 sessions、状态发布和页面更新完成；本次修正最终状态等待与截图门禁，设备丢失的运行根因仍需新云端观测。
- signed-out 线路已有直接源码证据：DemoEnginePort.info 声明 `direct_udp=true`，正式 `availableRoutes` 据此生成 available 的直连，`RouteSelection.effective` 在没有目标时也能选中它，双端 currentLine 因而有值。预览改为诚实声明没有手动直连入口；有目标的发现逻辑仍由现有 DemoRoutes 校验。

## 实施结果与验证

实现提交：`1952b14cff8a0ac23b806cce6a96023eaa6b4be7`，标题 `fix: 校验预览最终设备状态并修正直连能力`，父提交 `62a39c1afa4f1238cf76a7728de9921a828b5c4b`。主代理在实现期间推进父仓和 Oreach；提交前已确认父仓 `506f2e6..62a39c1` 对本任务 owner 路径无差异，Oreach `40a50b5..438770eaec249bf17c832ca1a68ce930d582e7b3` 对所追踪的 domain、integration、根和模型无差异。

本次17个实现/测试文件均使用 `git commit --only -- <精确路径>` 提交，提交文件集合与预先清单完全一致；提交前后其它路径的 Git index 条目逐项相同。本报告单独限定路径提交。

| 路径（相对父仓） | 实际变化 |
|---|---|
| `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoEnginePort.kt` | `direct_udp=false`，消除无目标时的默认手动直连；仍保留原有 Discover、候选期限和确认规则。 |
| 同目录 `Main.kt`、`PreviewObservation.kt`、`PreviewState.kt`、`BrowserBridge.kt` | 在正式根外安装/释放只读 Compose apply observer；按对象身份记录两份 UiSnapshot 槽位，序列化注册、身份、时间、服务器、投影及线路白名单；保存最终值与启动40条/最近80条历史。没有替换正式根、store、引导或向正式页面注入设备。 |
| `design-preview/qa/final-state.mjs`、`fixtures/final-state.json`、`interactions.mjs` | boot 从“list DTO已返回”改为等待两份最终快照满足初态合同；矩阵截图前再次核对。success 为每 profile 2台、总4台、2在线2离线；设备ID/profile、租约和身份都匹配。设备正文卡片逐张存在，至少一张具有可见几何，桌面可见卡片必须在正文区域，侧栏同名项不能冒充正文。横屏离屏项仍记录存在与几何，不要求4张同时装入屏幕。 |
| `design-preview/qa/preview.spec.mjs`、`visual.spec.mjs` | 原有四页面与64组矩阵调用严格场景门禁；服务器页必须出现“暂无可用线路”，且没有“Ornova 直连”。交互后的普通截图记录真实当时状态，不错误套用启动场景。 |
| `design-preview/qa/evidence.mjs` | 成功或失败都保存 `preview-state.json` 和 `preview-state-history.json`，沿用凭据脱敏；截图 metadata 含 `final_state`，矩阵还含 `page_state`。 |
| `design-preview/reference/adapter.js` | 从实际 MF.DEVICES 和 MF.lines 输出参考状态，设备身份/在线状态与正式场景对照；保留原先修复过的参考服务器行。原型源码和参考资源来源 manifest 未修改。 |
| `design-preview/scripts/verify_final_state.py`、`test_final_state.py`、`verify_matrix.py` | 打包必须有真实快照；初态和三联图追加状态/页面/参考一致性门禁。新增12项 Python 正负证据测试，旧像素审核结论仍须 `review-required`、`pixel_pass=false`。 |
| `design-preview/src/wasmJsTest/kotlin/io/github/chenming0v0/oreach/preview/PreviewFinalStateTest.kt`、`PreviewObservationTest.kt` | 新增两类7项云端测试：真实 DemoEnginePort/SecretStore → UiRuntime/store → 双端模型，覆盖成功、未登录、有效空设备、失效身份回退与多profile；另验证观测器区分收集/模型延迟、卸载及白名单。加入共享测试 XML 的额外必需类，原合同必需类保留。 |

本机实际验证：

- `python -B -m unittest discover -s scripts -p 'test_final_state.py' -v`：12项通过，包含两平台7种初态以及错误空投影、忙状态、服务器错误、身份过期、跨profile合并、时间单位、非法默认线路、缺卡片与参考错配的拒绝检查。这里测试的是证据门禁，不冒充 Kotlin projection 运行。
- `test_qa_contract.py`：8项通过；`test_verify_suite.py`：6项通过。相关 Python 合计26项通过。
- Python tree-sitter 静态解析17个改动文件中的 Kotlin/JavaScript，另核对 BrowserBridge 内嵌 JsFun；Python AST/JSON解析通过。所有改动及报告 LF、`git diff --check` 通过。静态语法解析不包含 Kotlin 类型检查或 Wasm 编译。
- `acceptance-manifest.json` 与基线逐字节相同：148项交互、111张业务截图；`visual-matrix.mjs`、`control-plane.spec.mjs`、`geometry.mjs`、参考 source-manifest 与 historical 合同逐字节未改。64组矩阵、资源hash、目标/route_id/TTL/用户确认断言及像素门槛保留。
- 本机没有运行 Node/npm、Java/Gradle、Kotlin/Wasm、Playwright、浏览器或媒体。没有推送、dispatch、派生/联系代理、修改 Oreach/其它 worktree、gitlink、workflow、共享合同、STATE、原型或其它既有报告。

## 下一次同 SHA 云端验收

主代理将上述实现提交与当前 Oreach gitlink/云端锁一起集成后，运行原有云端构建、共享测试、148交互及64组三联对照。新增7项 Kotlin/Wasm测试尚未执行，当前不把设备空态或视觉对齐标为云端通过。

必须读取每组 `demo-dto.json`、`preview-state.json`、`preview-state-history.json`、`*.metadata.json`、`*-comparison.json` 和 ARIA/原图。截图与 BUILD-INFO 的 root/Oreach SHA、共享摘要、run/attempt必须一致。

| 检查点 | success 期望 / 定位用途 |
|---|---|
| `states`、`sequence`、`source` | 两个独立槽位，`source=compose-snapshot-apply`；两槽位都达标。slot由首次观测顺序分配，不按0/1推测哪个是流收集或页面模型。 |
| `profiles[].server_device_count/server_loaded_at_millis/server_error_code` | `1` 与 `demo-official` 各2台，loadedAt非空且错误为空；list已有2台但这里为0/错误时，继续查sessions解析和refreshServer落盘。 |
| `profiles[].control_registered/control_usable/control_expires_at_seconds` | 两profile均注册、可用且未过期；对照DTO的register/status/sessions。 |
| `identities[].status/expires_at_seconds/valid_at_account_time/valid_at_ui_time`，`account_now_seconds/now_millis` | 两身份Valid，两处有效性均true；时钟明确秒/毫秒。服务器已有设备但account_device_count变0时，查身份/时钟过滤。 |
| `account_device_count/projected_device_count/phone_device_count/desktop_device_count` | 每个槽位均4；`online_device_count=2`，过期租约设备离线；两槽位不一致时定位流收集到applySnapshot接缝。 |
| `ordered_identity_ids/display_identity_id` | 官方、家庭有效，默认展示 `demo-official`；stale-identity则回退 `1`。 |
| `page_state.device_cards/empty_devices` | success设备页4张正文卡片、无空态；投影均为4而页面不符时，查实际页面过滤/布局/语义。原图仍需目视核对。 |
| `direct_udp/route_target/effective_route_id/available_route_count/dialable_line_count` | 未选设备初态应为false/null/null/0/0；signed-out服务器页 `empty_routes=true` 且显示“暂无可用线路”。 |
| `reference_state.devices/available_route_count` | 与正式同场景设备身份及在线状态一致，无预设可拨线路。 |

若下一次run仍失败，断言会阻止错误空态进入成功制品，并留下上述中间证据。设备丢失的精确运行根因目前尚未成立；这次已交付可执行诊断与严格断言，以及有源码证据的手动直连能力修复。
