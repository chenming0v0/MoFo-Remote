# 任务168：Oreach发布与全云端CI入口接手

接续148和82/83/99-116，父代理先推进Ornova；你只读准备Oreach待新SHA的关键云端矩阵，避免继续静态审查而不启动构建。读reports148、149、150、153、154、155、160、161；读取Chenova-Oreach/.github/workflows全部CI和release相关scripts。任务162仍在修改media-control2.yml中Android后端接线，不改也不以中途diff判断其实现缺陷。

独占写仅本任务、report168和新建 .local/control2-ci/readiness168。允许只读gh，禁止dispatch/提交/改workflow。列出Ornova pin所有路径与lock刷新合同、各workflow是否push自动触发、workflow_dispatch必需inputs、关键产物角色/名称、签名secret是否已配置只看名字不读值、旧SHA真实失败和当前未提交修复对应。聚焦如何按最少必要新SHA run覆盖Rust/共享UI/APK/EXE/媒体/TS/副屏及打包；列会必然因缺配置失败的job与已有可自给路径。完整媒体与产物门禁须保留，不能以静态fixture替代。report `control2/reports/168-oreach-hosted-readiness.md`。

## 共同约束与交接

工作根只允许 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，四仓当前 `dev2`；禁止另一组目录以及 main/dev/main2 的写入。不提交、推送、merge、发布、dispatch，不派生或联系其他代理。父代理负责 Git 与 CI 整合。先读 `PLAN.md`、`control2/CLOUD-ONLY.md`、`control2/STATE.md`、`control2/TODO.md` 及本任务指定报告。先写实施/审查方案，确认源码逻辑、当前 staged/unstaged diff 和目标行尾，再动授权范围。保留已有改动。所有 shell 通过 fastctx run；实际 tool command 须以 on hei1491 开始，可把 exec 输出注释放入 heredoc。本机仅静态解析、纯 Python 文件/归档/hash fixture、GitHub只读编排；禁止 Cargo/Gradle/Node应用构建、程序/驱动/ADB/AVD/Sunshine/Moonlight 的运行与安装。禁止 rm -rf，不读输出签名私钥或账号秘密。

只报现实中可复现且影响这次需求的问题，编写临时 Python 验证脚本复现真实逻辑；Kotlin/Rust/系统行为必须区分静态与 hosted 待验。不要反复做没有新增信息的审查。完成时写指定 report，列准确路径、复现/回归结果、云端证据 SHA/run/attempt、明确剩余阻断。只修改独占授权文件；如需越界，写报告由父代理接续。
