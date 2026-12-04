# 98：后端消费87标准TURN接缝与开放合同

先读共同要求、task89/report76/87/89、Onexus已提交c8eb733测试、Oreach `engine/core/tests/relay/Chenova-Onexus-integration.patch`。独占`Chenova-Onexus/server/**`、`openapi.yaml`、`scripts/verify_openapi.py`及实际合同生成脚本、`cf-edge/src/contract.json`、`webui/openapi.yaml`和operations.js、`tests/relay*`与相关合同测试；不改其他仓、Cargo.lock/manifest、workflow/来源锁。93独立复核TURN客户端，不能联系或等它。

审查并落实87补丁到当前Onexus：公开候选kind支持relay且原host/srflx兼容，OpenAPI及CF/WebUI生成副本一致；真实QUIC UDP上限1452加TURN封装，所有相关socket正确DF；标准空DATA不能被stride0错误丢掉。已有89 aioice DATA注册和600s自然allocation过期测试保留，负载边界从1400审慎同步1452/1453，别仅改文档。保留27操作/登录鉴权/批准/120s双边租约/60s新allocation准入/撤销和非媒体禁止。

本机可Python纯文件合同生成/AST，不启动服务/运行网络测试。生成脚本先读确认只文件操作再运行。以报告解释每个实际修正，提供必要云端network/合同验证入口，检查main2前全部现有接口不回退。报告`98-onexus-relay-integration.md`列文件、生成副本、依赖/模块公共接线与真实云端待验。不得直接git apply盲套补丁，按当前源码逐段审查。
