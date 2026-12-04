# 381：连接前配置的云端实际界面验收入口

用户授权继续、独立temp工作树、子代理。父仓R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，原型P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先全文读CLOUD-ONLY、370任务/最终报告、359报告、design-preview现有脚本/fixture/QA约定；先在R/control2/reports/381-preconnect-cloud-userpath.md写方案/基线/owner/写集/LF。370已交付并关闭，Oreach提交d36ef91081e3d9287435a6bf4194645047824bd1，父代理正复审整合；不要改其正式UI。

从根仓781b489d39410e4680f85d90c1e55626cb18534d建R/.temp/agent-worktrees/root-381-preconnect-cloud，分支codex/preconnect-cloud-userpath。Oreach只读使用R/.temp/agent-worktrees/oreach-370-preconnect的精确d36源码（无需本机构建/子模块构建）。375独占现有qa和参考adapter故障修复，因此你的源码写集仅：新增design-preview/qa/preconnect.spec.mjs及新独立preconnect辅助文件；如实现真实S0 demo fixture必需，可小改design-preview/src下相关现有demo媒体适配/增加独立配置fixture和对应preview测试。不得写现有其他qa文件、reference adapter、workflow、shared-ui-contract、正式Oreach UI/domain、媒体或其他代理文件；如接线需要这些路径，报告精确小patch建议交主代理整合，不越权。

目标：为370两端连接确认/失败页补真正可云端执行的用户路径，使用现有Compose正式根和UI action→S0状态，不能DOM伪造选中状态或在浏览器脚本直接篡改业务结果。现有playwright.config.mjs自动发现*.spec.mjs，复用evidence/interactions/flows与scope语义定位。需要的演示配置端口明确prototype_demo、real_media_evidence=false，与真实媒体验收分开。

优先覆盖两端：展开画质设置；保存120FPS或14000kbps后界面实际快照变动；明确能力拒绝后用户点击恢复720p30/8000，submitted不被伪造confirmed，只有再次显式连接才走原动作；保存期间连接禁用；换目标不沿用旧能力；冲突报错/重读且不自动重试；2–20Mbps和原画禁用；手机390x844与横屏844x390、桌面960x640下按钮可达。按真实现有fixture能表达的场景落测试，不造缺失的真实硬件能力。不把demo当120FPS。

测试必须写临时Python文件/内存/mock验证脚本检查实际action/状态合同、源码计划发现、截图清单和负例，源码用已有Python静态parser即可。禁止本机Node/npm/浏览器/应用/Java/Gradle/cargo/rustfmt/FFmpeg/媒体；Playwright/Kotlin全部交云端。新测试数量/截图应给主集成更新计划合同所需精确清单，不修改/降低旧148交互、111业务图、64三联门槛。务实只报告现实问题，保留旧功能。

不得派生或联系代理，不push/dispatch/cancel，不clean/reset--hard/rm-rf。只在自己根工作树精确路径commit --only，专业英文前缀中文标题与详细正文/中文注释。最终报告完整SHA/文件、具体用户路径、静态验证、所需主集成接线、真实云端待验。父仓只写指定报告。
