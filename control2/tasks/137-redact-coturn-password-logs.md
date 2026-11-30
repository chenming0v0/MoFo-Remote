# 任务137：Coturn证据日志凭据脱敏门禁

## 背景与目标

独立审查131确认task126的probe与final gate静态证据路径有效，但run_cloud.py在删除临时coturn目录前把`private-turn.log`原始内容复制到上传artifact；随机TURN password没有在coturn log上执行扫描/脱敏。由于该密码是runner动态生成且artifact对有repo读取权限者可下载，先在所有Coturn日志写入artifact前做固定secret替换，并在最终gate复核日志不存在凭据。

## 工作根与只读基线

`C:/Users/HEI/Desktop/MoFo-Remote(2)`，Ornova `dev2`。先读报告/任务121/126/131，`impl/tests/relay/run_cloud.py` 当前保存coturn日志的try/finally、workflow hosted-evidence与最终日志hash gate，确认每个case的随机password scope和失败上传流程；先写方案、检查行尾。

## 独占修改范围

仅修改 `Chenova-Ornova/impl/tests/relay/run_cloud.py`、`.github/workflows/protocol-control2.yml` 中coturn日志证据验证片段（若确需）、任务与报告137。不得改turn.rs/queue.rs/Cargo/其它仓或agent的文件；不提交推送、不联系/派生代理。

## 要求

1. 临时目录原始coturn日志仅读取，不直接上传；复制到artifact前用当前case的随机password做字节级替换，如出现秘密则计数并记录脱敏状态，不打印秘密。
2. 脱敏输出保存后重新读取确认密码bytes不再出现；若脱敏/验证异常，scenario必须失败，但`if: always()`证据仍上传脱敏日志与清晰失败状态。禁止出错时fallback复制未脱敏原文件。
3. `results.json`或hosted manifest 记录每个coturn日志redacted=true、命中/替换数、redacted日志SHA；最终gate对每个case要求脱敏标记与SHA一致并确认没有密码的可用摘要。动态随机password不应出现在任何日志、JSON、console或artifact。
4. 提供标准Python临时fixture：无密文凭据日志原样可通过、命中一次/多次secret能脱敏、字节边界/UTF-8/异常写入不会泄漏、故意残留负例拒绝；不运行服务。
5. 仅Python AST/JSON/YAML/hash/行尾静态检查；禁止本机Cargo/Rustfmt/项目测试/coturn/TURN网络/应用/媒体/Sunshine/Moonlight/模拟器/驱动。
6. 报告明确新SHA hosted实测仍待运行，不把静态fixture写成coturn真实结果。

## 执行状态

- 本地实现与允许范围内的静态/临时文件验收已完成，九个既有 scenario 与边界 probe 保持不变。
- GitHub-hosted 实测尚待修改进入新的 Ornova `dev2` SHA；本任务没有提交或推送。
- 本轮没有运行 Cargo、Rustfmt、Coturn、TURN/网络、应用、媒体、Sunshine/Moonlight、模拟器或驱动。

## 务实原则

只保护task131指出的真实动态凭据泄漏面；保留有用coturn错误日志与run哈希，不删除整个诊断证据包。
