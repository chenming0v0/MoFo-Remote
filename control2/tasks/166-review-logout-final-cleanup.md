# 任务166：独立复审161退出登录与146取消清理

接续已完成161与146，重点确认SecretStore单键删除失败后其余密钥仍尝试、内存身份失效、passwordDisplayRevision更新、密码显隐拒绝、io/remoteCode同时保留。读取 tasks/reports123/134/138/140/141/146/158/161/164。源码只读：Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt、ServerProfiles.kt、AccountState.kt，commonTest同包 AccountLogoutTest.kt/ProfileRemovalTest等实际文件，以及desktop/android SecretStore实现。

独占写范围仅本任务、report166、临时纯Python验证脚本在父仓 .local/control2-ci/review166（新建专属）。不改app/preview/source/workflow，也不运行Kotlin。用临时脚本复现删除顺序及抛错/取消后状态路径，结合真实源码逐分支确认，不把文本匹配当commonTest通过。确认密码默认隐藏、用户可主动显示、profile隔离、官方>用户>TS的既有行为未受影响。只报可复现现实问题；无发现直接报告可进入新SHA hosted。report `control2/reports/166-review-logout-final-cleanup.md`。

## 共同约束与交接

工作根只允许 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，四仓当前 `dev2`；禁止另一组目录以及 main/dev/main2 的写入。不提交、推送、merge、发布、dispatch，不派生或联系其他代理。父代理负责 Git 与 CI 整合。先读 `PLAN.md`、`control2/CLOUD-ONLY.md`、`control2/STATE.md`、`control2/TODO.md` 及本任务指定报告。先写实施/审查方案，确认源码逻辑、当前 staged/unstaged diff 和目标行尾，再动授权范围。保留已有改动。所有 shell 通过 fastctx run；实际 tool command 须以 on hei1491 开始，可把 exec 输出注释放入 heredoc。本机仅静态解析、纯 Python 文件/归档/hash fixture、GitHub只读编排；禁止 Cargo/Gradle/Node应用构建、程序/驱动/ADB/AVD/Sunshine/Moonlight 的运行与安装。禁止 rm -rf，不读输出签名私钥或账号秘密。

只报现实中可复现且影响这次需求的问题，编写临时 Python 验证脚本复现真实逻辑；Kotlin/Rust/系统行为必须区分静态与 hosted 待验。不要反复做没有新增信息的审查。完成时写指定 report，列准确路径、复现/回归结果、云端证据 SHA/run/attempt、明确剩余阻断。只修改独占授权文件；如需越界，写报告由父代理接续。
