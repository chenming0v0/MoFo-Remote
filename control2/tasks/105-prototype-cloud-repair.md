# 任务 105：Web/Wasm 高保真原型云端验收接手

## 目标
接手报告 90、97，完成 design-preview 的 8 项几何回归、41 组交互/56 张截图门禁和 Tailnet 媒体状态同步；保证深色 Miuix/UU 布局、可点击线路选择、官方/自建/TS 身份优先级、延迟显示、服务器管理与默认未登录状态继续满足原型合同。

## 工作区
根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；分支 `dev2`。读取 `control2/reports/90-prototype-tailnet-sync.md`、`97-prototype-takeover.md`、`design-preview/shared-ui-contract.json`、QA 日志和当前 root diff。

## 独占写入范围
只允许修改：
- `design-preview/**`
- 本任务文件和 `control2/reports/105-prototype-cloud-repair.md`

不得修改 Oreach/Onexus/Ornova、root release/audio/transport scripts 或其他代理范围；不要联系或派发代理。

## 验收要求
按真实 Playwright/Wasm hosted 日志修复 geometry 或 fixture，不能删除第 8 项或放宽断言；保留原 31 组交互、新增 Tailnet 10 组、两视口截图、共享合同哈希和演示水印。真实媒体证据必须继续标记为 false，等待真实客户端/host 授权状态，不得把演示状态冒充媒体首帧。不能在本机运行 Node、浏览器、Wasm 或应用，只做静态 JSON/Kotlin/JS 解析和行尾检查；报告写 hosted 命令和完整证据需求。不提交 Git、不询问用户。
