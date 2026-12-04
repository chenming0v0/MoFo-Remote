# 378：修复真实 HTTPS 双 Engine 云端失败

用户授权继续、temp工作树、子代理；本任务是实际失败修复。父仓 R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，参考原型 C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先读 CLOUD-ONLY、372/356/337报告与实际 engine/ci/control_plane_e2e.py、engine/core/tests/control_plane_e2e* 和调用生产链。源码修改前在 R/control2/reports/378-engine-https-cloud-failure.md 写方案/来源/写集/CRLF。

从 O 的470f56317c82d790f476f22bc39d4c91a5740a08 建 R/.temp/agent-worktrees/oreach-378-engine-https，分支codex/engine-https-cloud-failure。独占engine/ci/control_plane_e2e相关编排/证据及engine/core/tests/control_plane_e2e相关测试，若确认生产真实问题可最小修改对应control_plane模块并写证据；不得改ticketed通过合同、Android、Windows媒体、共享UI、workflow或其他代理范围。不要改后端Onexus固定SHA。

明确失败：Engine control2 push 46743573371（Oreach835d2dca3b2854508043f9711eb36f6aee3704eb），linux/Real HTTPS registration and approved peer connection步骤。cargo test --locked -p oreach-core --test control_plane_e2e real_https_two_engines_register_approve_mtls_probe_revoke_and_isolate -- --exact --ignored --nocapture --test-threads=1 退出101，run_scenario第196行CalledProcessError；真实详情要下载精确artifact/log核验run/head/attempt/digest后定位。PR46743591612及后续run可补证据。835携票独立job已完整通过，不能把本故障归为整条直连未实现。

先精确取证，不凭外层退出码猜根因。修实际失败，保留真实HTTPS、明确批准、MTLS/会话隔离、取消/撤销、进程清理和既有超时/零skip门槛；不得降低断言以变绿。可改测试实际异步等待或受控诊断，但只能以证据说明。需要写临时Python/mock验证脚本复现根因与修后逻辑，并检查原功能和失败路径。本机禁启动服务、网络E2E、cargo/rustfmt/Java/Node/Gradle/FFmpeg/媒体，云端真实Rust运行交主集成。

不派生或联系代理，不push/dispatch/cancel，不clean/reset--hard/rm-rf；只自己的工作树精确路径commit --only，英文前缀中文专业详细正文。报告列完整SHA、路径、来源/原始失败、静态mock结果、云端还需验证项。只报现实问题，不做无关防御性改造。父仓只写指定报告。
