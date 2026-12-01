# 343：运行中验收排队策略

引擎和主仓prototype的concurrency.cancel-in-progress从true改false，保留原group/ref隔离和全部job/门禁/超时。与既有media排队策略一致，运行中长协议/截图任务完成后再启动最新候选；pending可被更新候选替换。

YAML前后删除唯一改变字段后结构逐项一致。主代理将查询旧8d37981 Engine与7dfa21a prototype以及新候选状态确认策略；未因缺证据标为验收成功。
