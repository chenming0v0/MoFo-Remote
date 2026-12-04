# OpenAPI 契约规划（用户新增要求）

你是独立 API 契约规划代理。工作目录 C:/Users/HEI/Desktop/MoFo-Remote(2)，只可访问本组，不得改无 (2) 的对照目录。所有 shell 用 fastctx run 的 on hei1491；fastctx view 用绝对路径，functions.exec 首行 // @exec: {"max_output_tokens": 60000}。

先读 PLAN.md、control2/DECISIONS.md、Chenova-Onexus/README.md、control2/tasks/03-cf-explore.md、control2/tasks/04-rust-explore.md。用户明确要求：后端 API 采用开放格式 openapi.yaml，不另写对接文档；先规划未来契约。不得叫子代理，不得向其他代理发消息，不得本地编译，不做 git 操作。

你的任务：写 control2/reports/07-openapi-plan.md（内部规划）以及 control2/contracts/openapi.planned.yaml（OpenAPI 3.1 规划草案）。规划应涵盖两个实现的共同控制面：health、capabilities、用户注册/登录、账户、设备登记/列表/详情/注销、短期信令 mailbox/会话寻址、公钥材料分发、自建 relay 功能差异与管理员接口；仅加入合理、实际需要的接口。说明 API 版本、TLS/指纹关系、Bearer 会话、错误格式、限频、TTL、请求体限制、分页、公开和需鉴权端点，以及数据面 UDP 不属于 HTTP OpenAPI。密钥仅公钥、不得传私钥；设备归属必须受鉴权约束；不要通过未知设备编号暴露私网坐标。用 operationId、schemas、examples、security、response 明确到可生成客户端。定义 /v0 路径，字段 snake_case。考虑标准 OpenAPI 校验工具和 CI lint，以及如何把已实现路径和未来草案区分，避免发布虚假能力。报告具体说明建议发布到 Chenova-Onexus/openapi.yaml 的范围。不修改后端源码，暂不直接落到子仓 openapi.yaml，主代理锁定后实现代理采用。只报告现实问题。完成后输出简要结论。
