# 310：跟进当前原型云端结果并直接修复真实失败

辰林已授权继续工作/子代理/temp工作树。先读本任务、CLOUD-ONLY、295/306/309报告与最新源码，再写方案/HEAD/LF/owner到父仓control2/reports/310-preview-cloud-followthrough.md。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。从根仓当前dev建立 .temp/agent-worktrees/root-310-preview，分支codex/preview-cloud-followthrough。根仓gitlink只读；正式共享源码可读父仓Chenova-Oreach。

目前root远端fa463810cbedd6a6fc7552cbfb4d2bf3f75eb4f0，Oreach gitlink cafb4086ef2068ace0aeb4a100658f2136922ef2。最新prototype push46717068765、PR46717078287正在执行。前轮46715850306/attempt1编译成功，259个浏览器测试258过，multi-profile新测试被Mocha默认2000ms截断；309新增karma.config.d/mocha-timeout.js改外层25秒，内部每平台10秒未改。前轮精确artifact和日志在主代理scratch的309-prototype-46715850306.zip/309-prototype-compile.log；报告含hash。共享正式Oreach96e7760的41类252项云端已全过（307报告），不等于prototype通过。

独占新工作树design-preview/src/**、qa/**、scripts/**，以及karma.config.d仅为核对已新增片段是否加载所需必要修正。其它scope（shared-ui-contract.json、historical、原型、资源manifest、gitlinks、workflow、Oreach）只读。跟进上面当前run，读取具体失败、下载精确artifact并校验run/SHA/digest/CRC，检查必要XML/状态JSON，直接修复可证实的preview adapter/异步状态/选择器缺陷。若新的内部10秒超时，不再增加业务预算，要找真实原因；若实际产品共同源码缺陷，交准确文件/复现给主代理，不越界。

目标是在既有正式根运行链上完成259共享测试、148交互、111业务图、64组三联。不能降数量、跳过失败、伪造设备、把状态成功冒充视觉成功，不能回退D019/D025。若新run已成功，核对artifact来源与完整性，并复核64组三联的设备/无线路等关键页面，逐组列真实差异/原图路径。仅view云端下载图片，不本机浏览器。代码改动须有针对性临时Python文件/内存复现和静态审查，避免理论问题。所有构建/Node/浏览器/媒体都禁止本机运行。

无须替主代理推送或dispatch；完成必要patch后精确路径commit --only，报告父仓control2/reports/310-preview-cloud-followthrough.md并交SHA。不要派生/联系其他代理、不修改其他工作树、不clean/reset/rm-rf。不要反复轮询未变化结果；等待期间先读相关真实源码，60秒内给合理进度，交付后主代理统一推云端。
