# 任务167：接续151的后端新SHA云端构建准备

父代理将先提交Ornova并跑其全部gate。你接续151/148，只读核对Onexus当前实际diff及旧失败，提前给后续Ornova pin/lock刷新和后端完整CI准确清单，父代理不等待你来做Ornova。读 reports148/151及Onexus rust-control2/cf-control2/lock-refresh workflows、Cargo.toml/Cargo.lock、openapi.yaml及媒体授权相关接口。

独占写仅本任务、report167、新建 .local/control2-ci/readiness167。允许gh只读api/run日志，不dispatch。确认所有新改动属于本组、无CRLF全文件污染，Rustfmt已存在修复是否对齐旧失败，列固定Ornova rev引用的全部精确路径与lock query/precise、可执行锁刷新workflow inputs/artifact下载/复核步骤；OpenAPI与Rust/CF API是否仍契合且无自制密码握手。发现确定编译/API问题先详细复现报告，勿越界改。输出精简新SHA运行矩阵、job依赖、真实旧SHA失败及不应误用的结果。不要重复task162正在写的Android临时服务文件。report `control2/reports/167-onexus-hosted-readiness.md`。

## 共同约束与交接

工作根只允许 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，四仓当前 `dev2`；禁止另一组目录以及 main/dev/main2 的写入。不提交、推送、merge、发布、dispatch，不派生或联系其他代理。父代理负责 Git 与 CI 整合。先读 `PLAN.md`、`control2/CLOUD-ONLY.md`、`control2/STATE.md`、`control2/TODO.md` 及本任务指定报告。先写实施/审查方案，确认源码逻辑、当前 staged/unstaged diff 和目标行尾，再动授权范围。保留已有改动。所有 shell 通过 fastctx run；实际 tool command 须以 on hei1491 开始，可把 exec 输出注释放入 heredoc。本机仅静态解析、纯 Python 文件/归档/hash fixture、GitHub只读编排；禁止 Cargo/Gradle/Node应用构建、程序/驱动/ADB/AVD/Sunshine/Moonlight 的运行与安装。禁止 rm -rf，不读输出签名私钥或账号秘密。

只报现实中可复现且影响这次需求的问题，编写临时 Python 验证脚本复现真实逻辑；Kotlin/Rust/系统行为必须区分静态与 hosted 待验。不要反复做没有新增信息的审查。完成时写指定 report，列准确路径、复现/回归结果、云端证据 SHA/run/attempt、明确剩余阻断。只修改独占授权文件；如需越界，写报告由父代理接续。
