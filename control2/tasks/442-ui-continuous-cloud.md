# 442：UI独立验证分支持续修复直到当前云端验收

独立执行，不再派生、不联系运行代理。压缩重读。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读；WR=R/.temp/agent-worktrees/root-442-ui-cloud，分支codex/ui-continuous-cloud，基线e96a3f4（核完整SHA）；WO=R/.temp/agent-worktrees/oreach-442-ui-cloud，分支codex/ui-continuous-shared，基线448b086（核完整SHA）。父已创建树；WR子模块不初始化，起始gitlink仍b664646，需要你在独立分支精确更新到本次WO提交。先读CLOUD-ONLY、436/432完整报告、423/425/426及真实构建/验收源。

已完成：436根c701已合至父e96，拆main/test来源检查避免任务环；O448b086将CurrentStreamInputQueueTest:57改为listOf<UiAction>（实际生产源已云编译过，测试旧类型错误已修）。WO含已整合Android/Windows/FFI等代码，但你的范围仍UI。完整目标：真实Shared UI全部XML方法与根Wasm/6项accessibility、168交互、157业务图、64组三联及逐张原型审图。不能用旧SHA或源码计数代替实际执行；保持全部阈值/断言，不更新原型P，不假造DOM disabled。

本轮给你独立云端闭环授权，避免每修一次就只能停下等父：
- 仅允许推WO codex/ui-continuous-shared和WR codex/ui-continuous-cloud；不得推dev/main、合并/发布/部署/改保护/取消他人运行/付费资源。先将O独立提交推到远端，再精确更新WR gitlink并推根分支。只触发/查看这两分支各自Shared UI及prototype workflow；先查自动run避免重复。可以对本轮基础设施下载失败rerun failed。
- WR .github/workflows/prototype-control2.yml只追加精确codex/ui-continuous-cloud push分支与非PR分支guard；保持同仓dev→main PR规则和只读权限。WO .github/workflows/shared-ui-control2.yml只追加精确codex/ui-continuous-shared push分支和guard，其余门禁不弱化。别的workflow不改。
- 循环以真实原日志定位实际问题，源码/测试修复→精确commit→只推独立分支→同SHA实际跑→验原始artifact，直到完成或真实外部资源阻断；不要修一个编译错误就结束本任务。无需等待父额外授权。每次新root gitlink必须指向你已推的具体Oreach对象，不浮动dev。

独占源码写集：WR design-preview构建/来源验证与UI preview接线、accessibility专用test/fixture、Demo批准夹具/回归；WO commonMain ui/phone、desktop、theme、session及其对应test；commonTest下公共CurrentStream*测试仅在真实编译/测试失败时最小修复不改断言强度，可修实际错误的类型/调度前提并提供依据。生产domain/controller/input bridge仍父独占，只读，发现实际问题给精确delta。禁止Android/Desktop平台代码、engine/native/FFI/core、来源锁/catalog和非授权workflow。可用根git index精确更新gitlink；不要把父未推的无关提交混入新变更。

源码/像素完整性：现参考36文件、178共享文件，源61类/约392方法。必须读取新SHA实际全部XML，逐方法含420/433初次barrier/428合同/D019/D025/423，无失败/错误/额外skip；原168交互、157PNG、64组三联完整执行。成功或失败都查原始API head/checkout/gitlink/source hash/run/attempt/ZIP size+digest+CRC。PR若查看，实际merge tree单独绑定。逐张真实PNG审查425竖图玻璃、离线底色、desktop/compact列表与添加行和滚动可达性，修有截图证据的原型差异；不得以fixture/模型或“接近”冒称100%。本机不能浏览器/Node/npm/Gradle/应用/OCR，只能看已经生成云端PNG、Python文件/hash/静态/内存mock和Git/GitHub。

先报告方案/owner/基线/写集/LF并确认原逻辑；临时Python复现实质失败、来源拒绝边界，别做无意义镜像测试。精确add/commit --only，英文前缀专业中文标题正文、注释简中、UTF8LF、小模块，不clean/reset--hard/rm-rf。父正在处理Rust云端与媒体，不打扰其它owner。

最终交付R/control2/reports/442-ui-continuous-cloud.md与JSON（父只新增不提交）：WR/WO完整提交序列与路径、两树干净、最终两个精确SHA/rootgitlink、实际XML通过计数、全部交互截图矩阵实际结果与逐图差异、每轮原日志/zip/API来源收据。如生产domain真实缺陷需父改而确实阻断，交最小复现与delta；否则持续完成你有权限的修复与复验。
