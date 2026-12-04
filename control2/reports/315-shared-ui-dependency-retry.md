# 315：共享UI PR依赖获取失败的定向重跑

Oreach 16424e0的push46718540573成功；同head的PR46718554305首次在Gradle配置阶段失败，未进入源码测试。实际错误为Kotlin2.4.0与BouncyCastle1.79若干POM无法从配置仓库解析，详scratch/315-shared-ui-pr-164.log。

主代理只读HEAD请求核对日志中的Maven Central kotlin-stdlib2.4.0与bcpkix-jdk18on1.79 POM均返回HTTP200。版本、锁、仓库配置未改，2026-12-02已执行gh run rerun 46718554305 --failed，保留首次失败，后续需核对新attempt实际结果；不以push成功替代PR终态，不反复重跑刷绿。

312与314代理上一轮返回completed但final为空。主代理核对：312工作树7文件WIP完整保留，314工作树干净且已有方案。已向两个结束的代理发送读取原任务继续实现/验证/提交的接续，未在其运行期间发消息或改写文件。
