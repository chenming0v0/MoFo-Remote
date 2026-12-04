# 436：修复当前实际编译阻断并继续UI云端验收

父阶段：已全文读取432报告/两个修复补丁，核2706b05/015d5da上的实际云端错误。先合根7c96c0f、Oreach公共输入兼容f85a5f8（新增2协程测试），在RemoteOperationPanel.kt把旧私有CurrentStreamControls及其唯一fallback调用改为LegacyStreamControls，保留全部旧函数体；确认diff/LF与preflight/static，再依序推Oreach与根gitlink的新固定SHA。旧261/265报告WIP不纳入提交。

子阶段将在父固定新SHA和独占工作树后补全；不能据旧失败或源码计数宣告通过。CLOUD-ONLY仍有效，本机仅Git/Python源码文件静态/hash/归档与已有云端PNG查看；不编译/浏览器/应用/媒体/OCR。保持原168交互、157业务图、64组三联与全部阈值；实际XML计数必须含新增首流输入回归。

## 子阶段最终任务

父已完成并推送：根dcc2a3901e8f44a65fd2a65dbdfeb6b52f7d3b11，Oreach b6646467d70076b002da774a97a99b7ef2e5a03d。根gitlink精确为该Oreach。前置源码检查preflight/static_qa通过；当前源61类/新增2项，共享源码统计不是实际XML通过。

R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。WR=R/.temp/agent-worktrees/root-436-ui-cloud，分支codex/ui-followup-cloud，基线上述根SHA；WO=R/.temp/agent-worktrees/oreach-436-ui-cloud，分支codex/ui-followup-compile，基线上述OreachSHA。父已创建两树，根子模块保持未初始化。先读432完整报告、423/425/426和436本文件及CLOUD-ONLY、实际根构建与验收入口；上下文压缩后重读。

立即追踪上述新SHA自动触发的Design preview和Shared UI运行，不重复dispatch。核head/run/attempt、实际checkout（PR merge tree须独立匹配）、gitlink、日志和artifact/API size/digest/CRC/source hash。实际失败全文相关日志定位，再在允许写集修复。外部依赖下载失败如同候选其他run已成功下载可据源判断重试；只允许对自己精确候选的基础设施失败rerun failed，不能取消他人运行/降低版本/改阈值/伪造CI。不push/dispatch/合并/发布，父统一整合新提交并推固定候选。

独占写集：WR design-preview的build.gradle.kts、compose-web-verification.gradle.kts及实际UI build/测试接线小文件、accessibility专用测试/fixture、Demo批准相关夹具和回归；WO app/src/commonMain下ui/phone、ui/desktop、ui/theme、ui/session中真实编译/原型布局相关组件及其对应测试。ui/session本轮父已关闭同名修复，无其他owner。只修真实错误或有截图依据的原型差异，不调整QA定位器/行为断言/像素阈值；不要改公共domain/currentstream/UiInputSender/UiRemoteInputBridge、平台/engine/来源锁/workflow。原型P完全只读。

成功则必须读取全部XML含420当前流/433两项初次barrier/428合同/D019隔离/D025双批准/423两类6项无障碍回归，逐类方法真实计数零失败/错误/额外skip。正式168项交互、157业务PNG、64组三联完整执行及逐张看图，保留原pixel门槛；425的竖图玻璃、离线底色、desktop/compact列表逐场景核实际云端图。不运行本机浏览器/Node/npm/Gradle/应用/OCR，仅可看已生成云端PNG。对原型差异按可独立范围做必要源修复，禁止用改基准隐藏差异。

动代码前报告写方案/owner/基线/LF，先读实际逻辑；临时Python复现失败与源码/日志拒绝条件，区分静态模型和真实执行。不派生代理、不联系其他运行代理。精确add/commit --only、英文前缀专业中文标题/正文、注释简中、UTF8/LF，不clean/reset--hard/rm-rf。

交付R/control2/reports/436-ui-followup-cloud.md与JSON（父只新增不提交）；全部提交SHA与变更路径、两树干净、固定SHA真实run/attempt/artifact原始ZIP日志PNG与实际XML计数；修复若未重跑需明确新候选待验。云端运行未结束时持续推进自身审查，不用旧成功或源码计数代替。最终报告后父关闭并整合。
