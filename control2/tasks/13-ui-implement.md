# 第二轮实现任务书

用户已授权实现与云端构建。先读取当前根目录 PLAN.md、control2/DECISIONS.md、control2/IMPLEMENTATION-CONTRACT.md（优先级最高的协作契约）和对应探索报告。根目录 C:/Users/HEI/Desktop/MoFo-Remote(2)，只在带 (2) 的目录工作。使用 fastctx shell on hei1491；fastctx view只接受绝对路径；functions.exec首行 // @exec: {"max_output_tokens": 60000}。

你负责直接创建和编辑授权范围内代码，不只是提建议。不要调用任何子代理，不要向其他代理发消息，不改main/dev，不执行git切换/提交/推送，不触碰其他owner文件。主代理负责commit/push/CI发起、Issues、发布。禁止本地cargo/gradle/npm构建和测试；可下载依赖源查API、静态检查Python脚本、git diff --check。Cloud workflows需严谨可执行，所有编译在GitHub。请先确认现有逻辑/行尾再写，代码注释简体中文、专业SPDX；不要几千行塞一个文件。仅报告现实会碰到并影响目标的问题。

本轮完成代码后把具体文件清单、实现接口/差异、需要主代理做的CI步骤、未完成能力写control2/reports/<编号>-implementation.md，并输出最终报告。不要在自己的任务未完成时等待他人实现（按固定合同编写）；交接不一致写报告让主代理协调。除你的报告外只能改所属源码文件。

对应探索报告：control2/reports/06-ui-explore.md

负责Oreach共享UI和根Gradle工程。采用IMPLEMENTATION-CONTRACT稳定版本表覆盖报告RC建议。生成/下载官方Gradle9.7.0 wrapper（校验hash，不本地运行Gradle）；根settings包含三个模块。实现明暗主题、自适应miuix共享UI、本机身份/邀请创建、导入邀请连接、真实probe与状态/断开、服务器高级配置和账号页、设置能力展示。共享EnginePort/SecretStore签名固定。用真实FFI结果驱动UI，不显示假的已连接；密码遮罩、不持久化原始密码。UI清爽中文，诊断预览说明清楚。可查miuix0.9.4 sources.jar的真实API。不得改平台壳。
