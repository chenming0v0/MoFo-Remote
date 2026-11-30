# 任务223：核查 Windows 虚拟显示真实云端验收路径

日期：2026-11-30。只读调查；仅在 `C:/Users/HEI/Desktop/MoFo-Remote(2)` / `dev2` 上下文中工作，不触碰主组目录、`main`、`dev`、`main2`。

## 背景与目标

当前 Oreach `dev2` 提交 `c68a6cd7553de81ab27f1aaaa659a19b7d1fae56` 的虚拟显示 run `46422074899` 因 `DEVICE=skipped` 在最终 acceptance 被正确拒绝。task155/169 报告称 GitHub-hosted Windows 2022/2025 runner 启用 TESTSIGNING，公开 runner 没有合规自托管设备；driver/helper 编译、签名审计不能冒充真实安装、扩展桌面像素、拓扑恢复证据。

本任务需要确定是否存在现实、可操作且符合驱动签名策略的云端设备运行路径，让项目在不使用用户本机的前提下完成真实虚拟显示验收。

## 只读范围

可以查看 Oreach `virtual-display/`、其 workflow 与历史任务155/169/192，以及 GitHub-hosted run `46422074899` 的日志/产物元数据。不得改产品文件或 workflow，不得安装、启动或调试任何驱动、应用、Sunshine/Moonlight、模拟器或 runner；不得读取或输出任何 secret 值。

## 调查问题

1. 当前 runner 的测试签名策略、签名链、device job 条件和 evidence contract 分别是什么？用现有源码/Actions 证据定位具体文件与行号。
2. 是否能通过 GitHub-hosted 官方 Windows runner、可取得的受信任驱动签名、已有虚拟化云服务或仓库现有配置实现真实安装/扩展/像素/恢复验收？只认可实际可取得的合规路径；不能把 build-only 或静态模拟算成完成。
3. 如存在可实施路径，给出精确所需资源、配置位置、runner 类型和最小云端任务计划；不要改动或配置外部服务。
4. 如不存在，明确具体阻断点、哪些硬件/凭据/平台能力缺失，以及在当前约束内能完成的真实验收边界。不要泛泛建议购买某种证书或自托管机器，除非仓库或当前账户已显示对应资源可用。

## 交付

新增 `control2/reports/223-review-virtual-display-cloud-runner.md`，写明调查证据、精确文件路径/行号、run URL、可行/不可行结论和下一步。不得调用其他代理；不提交、不推送、不派发 Actions。务实判断，只报现实中会阻断验收的问题。
