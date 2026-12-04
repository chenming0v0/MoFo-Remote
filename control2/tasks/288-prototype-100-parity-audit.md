# 288：MoFo-Remote(3) 高保真原型全量对照审计

## 用户目标与授权

辰林在当前对话明确要求继续工作，并指定 `C:/Users/HEI/Desktop/MoFo-Remote(3)` 为高保真原型，要求由专门代理逐项对照，找出未完成部分并推进到完整一致。任务书先行写入仓库，再由代理读取执行；当前授权已包含只读审计与撰写报告。

## 路径与写入边界

- 原型只读：`C:/Users/HEI/Desktop/MoFo-Remote(3)`。
- 主仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。
- Oreach 当前 `dev` checkout：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。
- 已完成但尚待主代理整合的 UI 改动：`.temp/agent-worktrees/oreach-286-phone-visual`、`.temp/agent-worktrees/oreach-287-desktop-visual`。
- 既有对照材料：`control2/reports/280-prototype-image-review.md` 与 `.json`、`control2/reports/270-prototype-remaining-capabilities.md` 与 `.json`、`design-preview/shared-ui-contract.json`、`control2/CLOUD-ONLY.md`、`control2/DECISIONS.md`。
- 唯一允许写入：`control2/reports/288-prototype-100-parity-audit.md`。禁止改原型、Oreach/主仓产品代码、测试、工作流、任务书以外文件、截图和对照合同；禁止提交和推送。

## 审计要求

1. 先读本任务、`CLOUD-ONLY.md`、270与280报告/JSON、当前 `STATE.md`/`DECISIONS.md`、原型 `MoFo-Remote(3)` 的项目说明和路由/页面源码。核对286/287分支的实际差异，不能把未集成提交当作当前 `dev` 已具备。
2. 建立覆盖原型全部页面、状态、视口方向/尺寸、主题、登录/未登录、空态/有数据、错误/加载、设置、协助、设备、服务器和远程会话等可观察状态的对照矩阵。逐项记录原型路径/组件/状态、正式端实现路径/组件、对照证据、结果（通过/差异/没有足够证据）和阻断程度。
3. 复核280已逐组打开的52/64组三联图与JSON。若现有本地归档中已有新的云端制品，核对run、attempt、head SHA、Oreach来源SHA及图片哈希后补审；没有新制品时，把12组缺失明确列为待同 SHA 云端补图，不能宣称100%。不得本机浏览器、应用、Playwright或编译。
4. 不能只做外观比较：核查可见控件是否真实可用、数据是否由正式状态投影、登录/审批/密码显隐等行为是否符合D019/D025。指出“画面类似但按钮无效”以及“数据合同错误造成空列表”等真实差异。保持现有148项交互、111张业务图、64组三联图、像素/hash门槛，不得降门槛或用预览Demo冒充production。
5. 只报告现实中可复现、会影响用户的差异；每项给出精确文件路径/行号、复现状态、原型证据及建议修复路径。明确划分：已在286/287临时分支修复、当前dev仍缺、必须云端生成新证据、产品能力缺失、仅视觉细节。给出以可验证验收条件定义的“100%完成”清单和百分比计算方法；没有证据的项不得记通过。
6. 使用只读检查和 fastctx 查看文件/图片。可以写临时Python静态/JSON夹具，但仅用于审计，不得把模拟结果当作真实UI运行。遵守务实原则，不追理论上不现实或与目标无关的边角；不派生下级代理，不联系其它运行代理，不修改共享index。

## 交付

写 `control2/reports/288-prototype-100-parity-audit.md`。报告须包含审计基线SHA、审阅图片/视图计数、完整矩阵或可追踪索引、差异清单、证据缺口、100%验收定义、按该定义计算的当前完成率及下一步优先级。报告写完停止并交付，不提交、不推送。
