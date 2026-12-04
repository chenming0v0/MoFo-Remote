# 69：双后端媒体会话长期租约与撤销合同

根C:/Users/HEI/Desktop/MoFo-Remote(2)，Chenova-Onexus dev2。读CLOUD-ONLY、report59、OpenAPI和CF/Rust实际会话代码。用户要求正常远控；目前120秒会话窗口会终止正常长期媒体。先报告69写设计、实际当前逻辑和行尾检查。

独占写Chenova-Onexus的openapi.yaml及其规范测试、CF/Rust会话/迁移/测试相关源码、contracts里该功能规范。不动根工作流/所有其他仓库，核心/FFI在65/66手中。先核实120秒到底为协调或整个会话TTL，若仅协调窗口不会断媒体就不无故改语义；明确分析实际下游消费并写证据。若实际限制正常远控，实现标准HTTP的双方授权续租/撤销接口，保持创建media必须明确同意，不能将诊断升级媒体。

要求：保留短邀请/审批TTL；已经双方批准的media_session按有界租约续期，双方身份/参与者/设备撤销严格匹配，无凭据泄漏，无自制crypto。明确续期谁可发、何时过期、对端撤销/退出后什么时候断开；不能暗中无限延长。保持旧diagnostic语义和旧DB兼容，CF与Rust一致。OpenAPI是唯一接口契约，不写额外对接说明代替它。选择合理时间常量并给主代理一段决策理由，主代理发Issue记录重大决定。

编写有意义的共享合同场景（正常续租、非参与者拒绝、未批准拒绝、被撤销无法恢复、过期重建、诊断权限）和双backend测试；只云端执行。本机仅静态解析/SQL检查/格式/文件hash，不编译不跑app。先不给core做变更，将精确接口/字段/消费影响交到control2/reports/69-backend-media-session-renewal.md。不要Git写入/提交/推送、不要另派或联系代理。
