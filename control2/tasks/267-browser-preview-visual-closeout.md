# 267：Chromium正式预览复验与原型逐项审图

继续264上下文。先读取此文件、control2/CLOUD-ONLY.md、264报告、design-preview/shared-ui-contract.json及design-preview/README.md。主仓C:/Users/HEI/Desktop/MoFo-Remote(2)的dev已推0acf092b8616b517e8f6cdcba02e3738e7107cae，gitlink Oreach f3c2d59134f40d0b750d869f95ec4c6d9b497612。264的f68c7bc Chromium修复已包含；正式共享JVM测试38类233项全部通过零跳过，其中260撤销9项。主代理已追加这两类到预览必需类并把f3加入必需祖先。原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。

当前云端prototype runs 46665203259和46665217540，对应同head SHA，先核实event/真实checkout/attempt，再等待终态并下载最小必要产物。你独占design-preview/**与.github/workflows/prototype-control2.yml以及本任务/报告267。可修本轮实际云端失败，但不得降低断言、用例/截图套数、必需测试类、资源hash或像素标准。若与正式共享Oreach生产代码有关，不改其代码，报告确切位置交主代理。修复后做必要Python文件/AST夹具，commit --only限定自己的路径；不push不dispatch。若仅网络故障，可同SHA重跑一次。不要重复盯已知旧失败run。

成功产出后，按真实同尺寸、深浅主题逐组审阅应用图、原型图和差异图；148用例、111业务图、64对照门槛保持。使用原始下载图片 fastctx view，禁止本机浏览器或应用/编译。报告实际差异位置、截图路径、来源SHA及是否阻断，不凭截图数量声称100%一致；若发现可修的预览渲染/测试错误在独占范围内修复，真实生产差异列出文件交主代理。务实审查真实会发生的问题，不扩需求。

不要启动子代理，不联系运行中其他代理，不动Oreach/Android/Windows，不改gitlink，不修改STATE或PR。共享index必须git commit --only -- 自己完整路径清单并核对commit文件。完成后写control2/reports/267-browser-preview-visual-closeout.md，明确云端通过/失败和实际审图数；完成报告后等待。所有shell fastctx，所有编译、测试、截图真正云端，禁止本机node/npm/gradle/cargo/java/媒体/模拟器。

## 实施方案（267）

1. 保存指定 push/PR run 的 event、attempt、job、head SHA 和真实 checkout/Oreach 来源，等到终态后下载必要日志及精确制品。
2. 按实际失败定位，只修预览独占范围的运行/测试/资源问题；共享生产差异记录完整文件位置，保持现有 148 用例、111 业务图、64 对照及必需类/hash 合同。
3. 成功产出真实图像后使用 fastctx view 审阅同尺寸深浅主题的应用、原型和差异图，按实际审阅数量记录差异和阻断项；没有图像则交付确切阶段及错误。
4. 对自有修改执行必要 Python 文件/AST/归档/hash 夹具，commit --only 显式列自己的文件并核对提交；保留开始时已有的 shared-ui-contract.json 改动，最后提交 267 报告并等待。

## 接手后复核方案（本地只读artifact）

- 原 46665203259 attempt1 artifact `15501418043`，head `0acf092b8616b517e8f6cdcba02e3738e7107cae`，已核对326张图/1484条归档项/38 XML；Playwright为93通过、55失败。失败摘要分成28项桌面导航、21项Android按钮、4项手机/横屏已登录服务器参考页初始化、2项协助对话标题。
- aria现场证明前49项选择器XPath只找显式`@role=button`，漏掉原生HTML `<button>`；实际导航/控件在可访问树中均为button。拟补原生button/链接语义，保留真实几何点击和启用检查。
- assistance的error-context显示“查找伙伴设备”拼在父级文本流中，Android没形成独立exact文本节点；拟只把“对话已打开”断言改成包含短标题的可见locator，不动后续服务器选择/真实请求/审批流。
- reference adapter对所有`MF.lines()`返回空数组，手机/横屏服务器页`page-servers.js`仍调用`MF.line('srv-'+id)`再访问`MF.latHtml(l)`；无服务器line会使ready标记前异常。拟让adapter仅返回`ok:false`的演示server row，使线路卡仍无自动可拨号route，服务器行可处理无测速。检查桌面布局、候选门禁/源用例没有被放宽。
- 修改前已确认`interactions.mjs`、`assistance.spec.mjs`、reference adapter为LF且目标diff为空；保留主仓原有`shared-ui-contract.json`并行改动。
- 扩展复核静态门禁`design-preview/scripts/static_qa.py:54`要求adapter强制空`MF.lines`，与server-row所需`MF.line()`记录矛盾；随adapter修复改成要求禁用拨号候选及行模型存在，保留候选安全断言。
