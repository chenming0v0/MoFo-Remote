# 97：接手90共源原型的云端验收准备

先读共同要求、UI-REQUIREMENTS、report80/85/86/90、task90，继承当前design-preview18文件改动。独占`design-preview/**`（包括geometry.mjs/test），可以只读生产commonMain，不改它、平台或root workflow。主代理会提交90现状并推云端；允许gh只读最新prototype-control2日志/产物，实际runner和浏览器只在GitHub执行。

90已完成真实接口适配和41交互/8几何/每平台56图定义。先对继承差异做针对性源码复核：客户端申请/批准/拒绝/取消/到期、host明确listen/稳定peer审核、diagnostic transport_ready/media_ready=false、演示0帧/0音频/demo标记，保留深色miuix/UU四导航、官方>自建>TS可置顶和线路独立。不要把演示伪装真实证据，也不要机械改hash掩盖接口变化。

若当前合同或静态打包有实际断点直接修；若新云端Wasm/几何/Playwright失败用精确失败证据修，保留41组与双视口56图门槛，不删用例不改为skip。重点看新增tailnet spec是否断言实际数量与交互状态，report90列每平台5组而正文有6种流程，需以真实源码确认。必要验证脚本只留云端；本机不得Node/Gradle/浏览器。报告`97-prototype-takeover.md`列变动、准确case/scene数、合同hash和新SHA运行状态。
