# 59：OpenAPI 与双后端媒体授权

## 背景与目标
根目录 C:/Users/HEI/Desktop/MoFo-Remote(2)，只在本组 dev2；不要进入不带(2)目录，不碰main/dev。辰林已授权自主实现。现在 Ornova f1ba4df 实现了 Grant::DiagnosticEcho 与 Grant::MediaSession；双后端仍只允许 diagnostic_echo，必须扩展真实可撤销媒体授权，且不升级现有诊断权限。
先读 control2/CLOUD-ONLY.md、DECISIONS.md 的D008/D010/D011、reports/53-standard-media-transport.md、49-control-plane-core.md，以及 Chenova-Onexus/openapi.yaml 和实际会话源码。实施前在报告写方案，确认源码与CRLF差异。

## 独占范围
整个 Chenova-Onexus 内与本任务相关的 openapi.yaml、派生webui/openapi.yaml、CF及Rust会话/存储/迁移/合同和测试，可改相关构建验证脚本；不要改 .github/workflows、Cargo.lock、版本或协议依赖rev（主代理管CI）。唯一根文件 control2/reports/59-backend-media-grant.md。其他仓只读。

## 验收
1. 以 openapi.yaml 为唯一合同，requested_grant 显式支持 diagnostic_echo/media_session；每个会话永久绑定创建时grant，响应/游标增量/接受/拒绝/关闭/过期/撤销保持一致。兼容已有记录，安全默认diagnostic_echo，拒绝未知grant及中途变更。
2. 媒体和诊断均保留真实设备身份签名、同账号ACL、目标确认、候选和凭据审批后发放、有效期与撤销。不能仅因连接可用就授媒体权限。协议ALPN仍ornova/0.2，由业务grant区别。
3. Rust SQLite与CF D1等价，迁移可从现有数据库升级；不能破坏旧会话与21个操作。
4. 测试覆盖正确媒体批准及双方相同grant、诊断不能变媒体、非法grant、拒绝/过期/关闭/注销撤销，使用真实API/数据库，不伪造验收成功。可写测试，只在云端执行应用测试。更新机器可检验合同/fixture，禁止新写对接说明代替OpenAPI。
5. 最终报告详细文件、接口、迁移、应执行的云端命令、实际静态验证、待云端验证。指出Oreach core需要的最小接线（不要改那里）。不声称全链路已完成。

## 执行纪律
用户禁止本机安装/启动/运行/调试Sunshine/Moonlight/媒体APP，禁止本机应用编译测试；只编辑、静态解析、Python文件/合同/hash校验。所有编译和运行测试GitHub Actions。所有shell走fastctx run on hei1491。不要Git提交/推送，不叫子代理，不联系其他代理，不修改运行中的其他代理范围。注释简体中文，务实只修现实问题。主代理收到最终报告并关闭任务后才整合。
