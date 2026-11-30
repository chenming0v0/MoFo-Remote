# 任务 101：Onexus TURN/relay 合同与云端失败接手

## 目标
接手报告 89、98 和标准 TURN 相关变更，完成 Onexus relay 候选、allocation socket、空 DATA、1452/1453 边界、DF、权限、600 秒自然到期、租约撤销以及 OpenAPI/CF/网页合同的一致性。

## 工作区
根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标仓库：`Chenova-Onexus`；分支 `dev2`。先读 `control2/reports/89-onexus-turn-cloud-fault.md`、`98-onexus-relay-integration.md`、`control2/tasks/76-*`、`control2/tasks/89-*`，审查当前 diff、锁文件状态和 `.local/control2-ci` 证据。

## 独占写入范围
只允许修改：
- `Chenova-Onexus/server/**`
- `Chenova-Onexus/cf-edge/**`
- `Chenova-Onexus/webui/**`
- `Chenova-Onexus/tests/relay*.py`
- `Chenova-Onexus/tests/relay/**`
- 本任务文件和 `control2/reports/101-onexus-turn-cloud-repair.md`

不得修改 Cargo.lock、Ornova、Oreach、根工作流、FFI、UI 原型或其他代理范围；若锁需要更新，只在报告写出精确云端命令，交给主代理处理。不要联系或派发代理。

## 验收要求
保持 21 路径、27 操作和原有 host/srflx 校验，新增 relay 只允许真实公网 IPv4 及有效会话；空 UDP DATA 必须可传输，非空 1453 必须拒绝，1452/DF/permission/refresh/revoke/600 秒自然过期要有真实 aioice/coturn/QUIC 证据。合同副本、OpenAPI、CF 类型、WebUI 操作和验证脚本同步，不能只改一份。禁止 mock 成功、删除场景或把静态结果写成云端通过。

本机只做 Python AST/JSON/OpenAPI/行尾检查，不运行后端、TURN 或应用。完成后写精确报告和 hosted 命令，不提交 Git、不询问用户。
