# 379：Moonlight 目标 FPS 真实配置接受接缝

用户要求真正使用Moonlight并最终达到120FPS，授权temp工作树和子代理。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先全文读CLOUD-ONLY、368/350/351报告、368任务与固定上游实际实现。先在R/control2/reports/379-moonlight-real-config-probe.md写方案/owner/基线/独占写集/LF再编辑。

从 O 已存在 ed1cc4bb1dfd77535b9ddf042530163b54b98fc5（368）建立 R/.temp/agent-worktrees/oreach-379-real-config，分支codex/moonlight-real-config-probe。主代理负责将368原提交合入dev并接云端，不会同时改你的新接缝。你独占Windows native mode_probe/capabilities私有模块、必要自有bridge/compat适配、WindowsStreamCapabilities及其配置测试与独立mode_probe验证器；不要修改Windows应用owner、生产输入、host/Sunshine、Android、共享UI、workflow、其他reorder/smoke测试。严禁改变冻结C sink布局/签名、media-api v1或engine/media-client；固定vendor算法和哈希不得擅改。

368已确认testOnly只是固定720p60样本和资源初始化、跳过Pacer/pull，当前新来源auto-sample-v1仅720p30。任务是继续做真实可执行的最小接缝，不能重复分析或仅重命名结果。首先核实本工程已存在MoonlightBridge及renderer_smoke的非testOnly路径：原版common-c连接是否真的必须存在，当前桥接的pull实现如何阻塞/唤醒/清理；优先复用现成正式初始化和桥接安全地按完整tuple启动/配置Pacer，再清理。不自研decoder、renderer、pacer，也不能在空连接/无合法bridge上冒然开线程。

若可在自有兼容层实现，使用与正式相同AUTO、真实renderer/Pacer、受控桥接和退出顺序，逐候选30/60/90/120/144提供真实目标配置成功/失败记录。样本来源、codec尺寸/位深/HDR/FPS入参和真正消费者要写清；配置接受与持续吞吐分别记录。新有版本implementation才能发布有限连续包络；缺档截断、旧auto-sample-v1仍仅30，不以改常量/INT_MAX或testOnly=true成功放行。设备输出/缓存失效和active无副作用继续保持。若固定边界确需修改vendor或ABI，交付安全的可运行私有准备接缝与精确最小变更建议，保留闸门，不能造成功。

读并复用原生正式构建和静态检查入口，新增仅必要的纯Python/mock反例、Kotlin配置测试或独立C++云端可执行场景，确保初始化失败、线程退出、资源回收、active隔离和候选洞的真实逻辑复现。临时验证脚本在scratch。不要触碰主代理的workflow/平台必需名单。云端入口交父代理执行，本机严禁cargo/rustfmt/Java/Node/Gradle/FFmpeg/EXE/DLL/窗口/媒体/浏览器。

不派生或联系代理，不push/dispatch/cancel，不clean/reset--hard/rm-rf。源码提交自己的工作树，精确路径git add+commit --only，专业英文前缀中文详细正文/中文注释。最终报告必须说明相对于368已实际完成什么、精确上游与桥接证据、SHA/路径、验证和尚缺真实云端项。务实只修现实问题；绝不能宣称已验收120FPS。父仓仅指定报告。
