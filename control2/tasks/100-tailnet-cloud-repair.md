# 任务 100：Tailnet 媒体撤销云端失败接手

## 目标
接手报告 79、86、88、96，修复 `PeersRemoved` 后不等待 heartbeat 就撤销媒体租约的真实失败，并检查 11 项 Tailnet media consent/control/faults 是否仍保持真实批准、取消、busy 保留、秘密隔离和对端期限语义。

## 工作区
根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标仓库：`Chenova-Oreach`；分支 `dev2`。读取 `control2/tasks/79-*`、`control2/reports/79-tailnet-media-consent.md`、`86-platform-tailnet-media.md`、`88-transport-real-cloud-faults.md`、`96-transport-evidence-takeover.md`，审查当前 diff 和 `.local/control2-ci/transport-*/*tailnet*` 日志。

## 独占写入范围
只允许修改：
- `Chenova-Oreach/engine/core/**`
- `Chenova-Oreach/tests/media/tailnet_media*.rs`
- `Chenova-Oreach/engine/core/tests/tailnet_media*.rs`
- 本任务文件和 `control2/reports/100-tailnet-cloud-repair.md`

不得修改 media-transport、relay/control_plane、FFI、Android、Windows、UI、发布 workflow、manifest/lock 或其他代理范围；不要联系或派发代理。

## 验收要求
围绕已有真实 testcontrol/netmap 证据修复，不把 sleep、mock、固定成功 JSON 或放宽断言当修复。必须保留 `PeersRemoved` 事件、真实 snapshot 移除、后台维护撤销、40 秒心跳边界、两端独立授权、诊断隔离和明确批准。源码可静态分析，临时复现脚本可写入报告或任务目录；不在本机编译/运行 Rust、应用、媒体。列出主代理提交后的 hosted 命令和严格证据门禁。

完成后写完整报告、列出精确接缝和静态检查结果，不提交 Git，不询问用户，不派发子代理。
