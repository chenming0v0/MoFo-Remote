# 364：跟进正式配置控件云端依赖限流

主代理执行。7ac9b57 Shared UI push46742655668/job142983764504在配置Gradle阶段失败，精确日志scratch/364-shared-ui-7ac-failure.log显示MavenCentral对Kotlin multiplatform marker jar HEAD返回429；尚未编译或执行新增7项测试。不能以静态检查当通过，不修改锁或降低测试。相同UI代码已包含最新扫码候选46c3819，优先取其正在执行的Shared UI实际结果；若仍是同一临时依赖错误，再作一次有界云端重试，保留旧失败记录，不反复取消/重跑。
