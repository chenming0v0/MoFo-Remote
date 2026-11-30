# 90：共享正式Tailnet UI同步可预览原型

工作根C:/Users/HEI/Desktop/MoFo-Remote(2)，父仓dev2。先读CLOUD-ONLY、UI-REQUIREMENTS、报告80/85/86，再写方案、核对源码/diff/LF。本机禁止编译/运行应用/浏览器/测试runner；只静态源码和Python文件解析。运行统一GitHub。不得Git写入/联系代理/派生代理，禁止另一目录和main/dev。

独占design-preview/**（不含qa/geometry.test.mjs与qa/geometry.mjs，主代理刚修BR节点夹具）。可只读Chenova-Oreach/app/commonMain，不改共享、平台或root workflow。85已完成其最终报告有13项生产文件hash、真实接口及123测试说明。实际共享commonMain43文件。按报告先适配DemoEngine和共用媒体port/会话演示，再审核更新shared-ui-contract，不能只更新hash掩盖接口变动。原型永远带演示标记，假帧绝不能被真正发布证据消费。

需求：保留深色miuix卡片/下沉/渐变/磨砂，UU式四导航、官方>自建>TS身份可置顶、线路独立、未登录语义。演示真实TS媒体状态流程：登录不自动listen/accept，host明确监听、稳定peer审核、批准/拒绝、client申请/pending/active/取消/到期，首帧与网络授权分离；展示的数据明确演示。旧TS diagnostic remains transport_ready/media_ready=false。至少sessions空列表符合真实DTO。新增演示点击/键盘/滚轮测试，保留现有31组/双尺寸截图与8项几何回归，不能删除或降低门槛。

已知旧46270779519几何8项7过1败根因是测试夹具将带BR的卡片当作非叶节点未归零；主代理已改geometry.test.mjs:106为!n.querySelector('div')，保持原向上断言，添加before空断言；不重复改。原型实际交互31项尚待新SHA执行，别认领通过。

适配Demo、合同以及交互源码，可添加必要测试素材，不本机Node/Gradle或浏览器。最终control2/reports/90-prototype-tailnet-sync.md列完整修改、合同hash变更、状态示例、测试数、真正云端待验。对于真实用例失败直接修合理交互/定位，不隐藏按钮或降低内容。
