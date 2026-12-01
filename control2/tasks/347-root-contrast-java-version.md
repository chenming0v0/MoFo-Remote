# 347：对齐根回归与现有云端Java版本选择

主代理执行。新root-state-regression run46735077642/sourcec8d7c68在actions/setup-java@v4失败，明确错误“Could not find satisfied version for SemVer '21.0.6+7'”；未执行Compose测试。原prototype持续使用Temurin Java21并已完成共享编译。339自加的旧patch/build限定不属于现有项目要求。

只将独立workflow java-version改为现有主workflow相同的'21'，仍要求Temurin，报告继续记录真实java --version；不改测试、两绿两红门槛、Gradle/Node/Chromium pin或其他job。改前LF/diff与现有Java配置已核对，YAML前后除该值结构相同即可；无需新增镜像断言测试。精确提交并推新root候选，同时固定已远端存在的Oreach71a4df2后端锁修复。

所有构建与浏览器仅云端，setup失败不能算负对照成功；修复后重新走完整独立入口。
