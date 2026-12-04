# 343：保留引擎和原型的运行中验收

主代理执行。既有media-native已cancel-in-progress:false并确认能保留完整运行；Engine与root prototype仍true，持续整合会取消已经跑到真实协议/截图的长任务，造成同来源终态证据缺失。当前8d37981 engine和root7dfa21a prototype必须完成。

只将Chenova-Oreach/.github/workflows/engine-control2.yml及主仓.github/workflows/prototype-control2.yml的concurrency.cancel-in-progress改false，保留原group/ref隔离与所有job、门禁、超时。新候选排队，只有pending可被较新pending替换，正在执行的run保留。337已完成退出，339仅独占新的root-state-regression workflow，不与本改动重叠。

修改前读取当前LF与逻辑，YAML前后去除该字段后逐结构比对，精确提交。无需新增镜像配置的测试；推后查询原run仍in_progress、新候选pending。所有构建和实际协议/浏览器仍云端。
