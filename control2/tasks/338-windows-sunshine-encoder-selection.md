# 338：解除Windows Sunshine强制软件编码并如实发布选中编码器

辰林要求继续采用Moonlight/Sunshine并最终达到高帧率，授权实现/temp工作树/子代理。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先读CLOUD-ONLY、交接中的冻结ABI边界、engine/host/windows源与固定Sunshine738edb646494753fed1a4e4155389ae8e6e11fba相关编码器探测/配置/日志，以及327/330对真实低延迟码流合同的报告。从Oreach当前dev建立 .temp/agent-worktrees/oreach-338-windows-encoding，分支codex/windows-sunshine-encoder-selection。先在父仓control2/reports/338-windows-sunshine-encoder-selection.md写方案/HEAD/源码调用链/独占owner/LF与diff检查，再改。

已确认：engine/host/windows/src/config.rs:129固定encoder=software；process.rs:134拒绝不是[software]后缀的真实上游探测；lib.rs:44–54统一hardware=false且1280x720@30。客户端Android MediaState.kt/Windows SharedMediaBackend.kt也固定720p30，本任务不改客户端、不宣称120FPS完成。

你的独立实现范围：让正式Windows host使用固定Sunshine原有自动编码器选择，保留可用软件回退，并严格根据本次真实probe与selected encoder结果发布implementation/hardware属性。先确认固定上游自动配置方式、日志语义（“Found encoder”是否只是多个可用候选，真正选择哪个由哪条事件确认）、已有oreach-host-build integration事件和现有Ready合同，不能以候选存在或GPU名称冒充实际选中硬编。若现有公开信息无法证明硬件选择，保持hardware准确未知/false并记录具体原因，禁止随意标true。不得加自研编码器或改固定vendor/patch。

保持当前已支持720p30 H264 SDR协商边界，不能仅将max_fps改成120、将hardware改true来绕过真实探测；高帧率后续需要真实能力与双方配置/硬件验收。这里的实际目标是消除无理由强制软件选择，同时让实际软件回退、上游失败、未知编码器与端口/采集/进程生命周期检查保持准确。只有当前同进程探测/集成Ready证据满足才允许HostPrepared，不要扩大失败吞掉范围。

独占写集：engine/host/windows/src/{lib,config,process,observation,worker}.rs中必要部分及该crate内必要模块/针对性Rust单测；tests/media/windows-host下与该真实编码器选择合同相关的Python静态/内存回归与说明（先确认目录路径再在报告列精确文件）。不改Android/UI/客户端decoder/冻结ABI/vendor/upstream锁、workflow、媒体capture/input/音频、VDD与329/337网络测试。现有cloud hosted fallback应保持可运行，所有实际构建/编码运行交主代理云端执行。

务实验证：编写临时Python脚本复现固定上游真实日志样本/选择时序，至少覆盖硬件实际选择、软件实际回退、只有候选发现不能冒充选中、未知编码器、真实探测失败以及取消/清理不回归；新增有意义Rust测试但本机不运行Rust/cargo/rustfmt。只编辑/Git/Python文件/hash/归档/静态/内存mock，禁止本机运行Sunshine/Moonlight/媒体/应用或编译。无需为了纯理论输入增加防御。

不派生或联系代理，不推送/dispatch/deploy、不clean/reset--hard/rm-rf。精确路径commit --only，英文前缀中文专业标题与详细正文。交干净worktree、完整报告、SHA/文件、真实上游依据、临时验证与待云端项目。若固定集成边界真正阻断可靠自动选择，不伪造实现成功：提交可行的最小准确改动并给明确后续接缝计划。
