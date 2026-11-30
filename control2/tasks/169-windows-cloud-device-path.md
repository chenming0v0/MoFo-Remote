# 任务169：寻找可执行的合规Windows云端设备验收路径

接续155，只研究未被155排除的真实云端路径，不重新dispatch已证实testsigning的win22/win25。读reports84/92/95/103/111/116/150/155及virtual-display/ci/install-test.ps1、签名策略和workflow。当前GitHub个人repo自托管runner=0，禁止把用户本机注册runner，也不能为资源开通付款或改账号组织。

独占写仅本任务、report169和新建 .local/control2-ci/cloud169。只读GitHub/web官方资料，核实是否能在现有GitHub hosted runner通过受支持的云端隔离VM/嵌套虚拟化、已存在其他在线云端资源完成正常签名模式设备安装/像素/拓扑恢复；不得放宽签名门槛、伪造current boot或通过改BCD未重启冒充通过。不得扫描账号秘密、创建付费资源、安装或运行本机程序。若无现成可执行路径，给有证据的有限结论和明确最小外部能力合同，停止无意义探索；同时核对哪些常规Windows媒体/WASAPI无需副屏设备可先跑。report `control2/reports/169-windows-cloud-device-path.md`。

## 共同约束与交接

工作根只允许 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，四仓当前 `dev2`；禁止另一组目录以及 main/dev/main2 的写入。不提交、推送、merge、发布、dispatch，不派生或联系其他代理。父代理负责 Git 与 CI 整合。先读 `PLAN.md`、`control2/CLOUD-ONLY.md`、`control2/STATE.md`、`control2/TODO.md` 及本任务指定报告。先写实施/审查方案，确认源码逻辑、当前 staged/unstaged diff 和目标行尾，再动授权范围。保留已有改动。所有 shell 通过 fastctx run；实际 tool command 须以 on hei1491 开始，可把 exec 输出注释放入 heredoc。本机仅静态解析、纯 Python 文件/归档/hash fixture、GitHub只读编排；禁止 Cargo/Gradle/Node应用构建、程序/驱动/ADB/AVD/Sunshine/Moonlight 的运行与安装。禁止 rm -rf，不读输出签名私钥或账号秘密。

只报现实中可复现且影响这次需求的问题，编写临时 Python 验证脚本复现真实逻辑；Kotlin/Rust/系统行为必须区分静态与 hosted 待验。不要反复做没有新增信息的审查。完成时写指定 report，列准确路径、复现/回归结果、云端证据 SHA/run/attempt、明确剩余阻断。只修改独占授权文件；如需越界，写报告由父代理接续。
