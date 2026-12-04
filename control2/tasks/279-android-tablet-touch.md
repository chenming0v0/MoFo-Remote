# 279：平板多点触控端到端能力评估与接入

实现必须在主代理审阅并 cherry-pick 完成278之后，新建独立 Oreach worktree 到 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-279-20261202`。基于届时更新后的 `dev` HEAD，并创建 `codex/oreach-android-tablet-touch` 分支；不得在278完成前开始，不得编辑主 Oreach checkout 或其它 worktree。

依据 `control2/reports/270-prototype-remaining-capabilities.md` T3/C01及D007。必须在278之后执行。开始先读本任务、最新STATE、CLOUD-ONLY、冻结媒体合同、Android client/host输入实现和Onexus/Ornova transport；记录当前共享工作树状态，确认任务范围不与其他代理冲突。

第一步判断现有冻结输入ABI是否能表达pointer id、同时按下/移动/抬起、批次顺序和真实Android pointer生命周期，以及Windows/Android被控端实际注入能力。如果能力不足，先交精确差距和向主代理请示的新版本ABI设计任务，不在本任务修改冻结ABI、C ABI布局、锁或vendor、不以拆成多个单指事件冒充同时多点。若合同已支持，才完成Android pointerId映射、各触点稳定跟踪、host平台逐点注入/撤销及两个真实设备端到端动作；保持取消、失焦、旋转与Surface替换时全pointer释放。

所有实施先写方案和文件所有权，先审LF/diff。用Python静态/内存事件序列夹具验证id稳定、不同指不串、同时态与释放顺序；真实Android设备编译/运行只在云端。不得本机gradle/java/adb/模拟器，不缩减旧输入/媒体验收。缺ABI合同则交付明确的no-go报告及下一任务草案，不提交产品代码。

若可实现，新增定向Instrumentation证明两端两个以上独立pointer同时态与真实绘图/系统接收、延迟/重连/取消释放，云端运行后才宣称完成。结果写 `control2/reports/279-android-tablet-touch.md`，限定路径commit，主代理统一推送/运行。无需嵌套代理。
