# 任务 137：Coturn 日志凭据脱敏与上传门禁

## 结果

已完成本地实现和静态验收。每个 scenario 的 Coturn 原始日志和测试原始日志都留在场景私有临时目录；上传目录始终先创建无凭据占位日志。runner 将原始字节中的当前场景随机密码全部替换为 `[REDACTED]`，把验证后的内容原子写入 artifact，并回读确认内容与脱敏结果一致且不含原密码。Coturn 原始日志从不复制到 artifact；测试原始日志也不直接写入 artifact。

脱敏结果发生读取、写入或回读错误时，scenario 标为失败，上传目录保留安全占位内容，不会回退复制原始文件。results 与 hosted manifest 记录日志类型、脱敏状态、源日志可用状态、命中/替换数量、密码 SHA-256 指纹、回读无明文状态和脱敏日志 SHA-256。指纹仅用于验证高熵随机凭据是否残留，不保存明文密码。

最终 gate 按九个场景分别核对脱敏 schema、成功状态、命中与替换数量、manifest 与 results 的元数据一致性、日志实际 SHA 与脱敏 SHA；随后扫描整个 relay artifact，以指纹检查任何连续 64 位小写十六进制候选值是否为原随机密码。发现明文或证据缺失/不符时 gate 失败。

## 验证

- Python AST：runner 与 workflow 内 3 段 Python heredoc 均解析通过。
- YAML：`protocol-control2.yml` 解析通过。
- 临时文件夹具通过：无密码 UTF-8 日志逐字节保持不变；位于字节起止边界及重复出现的凭据共 3 处均被替换；中文与 emoji UTF-8 内容保留；模拟原子替换失败后 artifact 占位日志保持安全且临时 staging 文件被清理；故意残留明文被回读检查拒绝。
- JSON 夹具确认结果元数据不含明文密码，只包含指纹和脱敏日志摘要。
- 从实际 workflow 提取的最终 gate 脱敏检查片段：有效 fixture 通过；在 artifact JSON 中注入明文密码会被拒绝；把无明文回读标记改为 false 也会被拒绝。
- 九个现有 scenario 名称和顺序保持不变；原 TURN 边界 probe 及其证据字段未改。
- 目标文件均为 UTF-8/LF、带末尾换行；Ornova 限定路径 `git diff --check` 通过。

## 验收状态与范围

尚无包含本次改动的新 SHA 的 GitHub-hosted run；静态夹具不是 Coturn 真实运行结果。任务 137 仅修改 `impl/tests/relay/run_cloud.py`、`.github/workflows/protocol-control2.yml`、本任务文件与本报告；没有改 `queue.rs`、`turn.rs`、manifest、lock 或其他仓库文件。本轮没有提交或推送，也没有运行 Cargo、Rustfmt、Coturn、TURN/网络服务、应用、媒体、Sunshine/Moonlight、模拟器或驱动。
