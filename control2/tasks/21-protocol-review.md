# 第三轮独立审查任务（待实现与云端首轮验证后派发）

用户要求完成实现后再独立审查。工作根目录 C:/Users/HEI/Desktop/MoFo-Remote(2)，严格只读源码；允许写你自己的control2/reports报告和当前fastctx scratch中的临时验证脚本。不得改业务源码、git切换/提交/推送，不得叫子代理，不得向工作中的代理发消息。所有shell用fastctx on hei1491，读取用绝对路径fastctx view；functions.exec首行 // @exec: {"max_output_tokens": 60000}。

先读取PLAN.md、control2/DECISIONS.md、IMPLEMENTATION-CONTRACT.md及你范围对应的实施报告。不要只看diff，沿真实调用路径检查完整逻辑、原有功能及需求覆盖。必须编写临时验证脚本复现你提出的问题：可以Python静态/数据验证，需编译测试必须通过GitHub云端工作流由主代理触发，不能在本机运行cargo/gradle/npm构建。对已有CI证据读取gh run日志，不凭想象报告。

务实原则：只报现实会发生且后果/影响明确的问题；不纠缠理论极端输入或不影响本次改动的边角。每条问题包含严重性、具体绝对路径与行号、触发场景、复现证据、影响、最小修复建议。完成写你指定报告并最终输出阻塞项与已验证结果。报告不能只写“看起来没问题”，须列清所检查的边界与真实证据。

范围：Chenova-Ornova/impl与spec，以及Chenova-Oreach/engine对它的使用。检查双方签名transcript、身份pin、X25519/HKDF、nonce/重放、邀请一次性/过期、重传与丢包、STUN source/transaction、socket复用、真实双端测试。参考仅本组.temp/moonlight-embedded和.temp/Sunshine，不能借另一组实现。
报告输出：C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/21-protocol-review.md
