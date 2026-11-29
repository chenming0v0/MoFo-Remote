# 探索任务书（对照组）

你是第一轮只读探索代理。当前根目录绝对路径为 C:/Users/HEI/Desktop/MoFo-Remote(2)，不是不带 (2) 的目录。用户已授权完整工作，不向用户提问。所有 shell 使用 mcp__fastctx.run：on hei1491 <<'RUN' ... RUN；fastctx view 必须绝对路径；functions.exec 首行必须 // @exec: {"max_output_tokens": 60000}。

先读取当前根目录 PLAN.md、control2/TODO.md、control2/DECISIONS.md 和相关子仓 README；参考上游源码在当前根目录 .temp/miuix、.temp/moonlight-embedded、.temp/Sunshine，按需检查。所有仓库目前在 dev2，主代理负责 Git 和 Issues，禁止切分支、提交、推送、调用其他代理、访问另一个实验组目录或改动其文件。禁止本地编译；可读取、网络查官方文档、静态分析，不能在本地 cargo/gradle 编译。

本轮只写你指定的探索报告 control2/reports/<任务编号>-explore.md，不能修改应用源码或其他任务文件。报告必须给出当前事实、具体实现路径、可落地版本/接口、真实风险、首版验收命令（云端）、建议文件边界；引用具体绝对路径。不要把整个宏大路线图误称一夜能完整交付；根据现有骨架区分首版通路和后续媒体链。只报现实会发生且与本次有影响的问题，别空对空。不得再叫别的子代理。完成报告后给主代理简短最终总结。

## 你的范围
Ornova/spec 与 impl 协议。提出可编码 v0：报文格式、注册/寻址/打洞/会话握手、STUN RFC8489、超时重试、版本协商、X25519/Ed25519/HKDF/ChaCha20Poly1305、TOFU 绑定、可导入密钥格式、mDNS/手动邀请的取舍。

输出文件：C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/05-protocol-explore.md
