# 上游媒体集成执行规划

用户要求按PLAN全部可正常使用才算完成；M1诊断仅中间步骤。工作根 C:/Users/HEI/Desktop/MoFo-Remote(2)，其他组目录绝不访问。先读PLAN.md、control2/DECISIONS.md D007/D008、reports/01/02/04探索、engine现有API、.temp/Sunshine和moonlight-embedded的实际源码。只读现有源码，允许写 control2/reports/36-media-integration-plan.md 和 control2/tasks/37-media-*.md。不得改源码/git写操作/本地编译/再派子代理。全部shell fastctx on hei1491；exec第一行 // @exec: {"max_output_tokens": 60000}。

任务不是重复罗列缺口，而是拿出能立刻分派实现的文件级方案。复用Sunshine/Moonlight已有协议与密码逻辑，不另造媒体协议；对现有KMP+Rust架构保留。核实上游固定revision和构建许可，媒体端优先moonlight-common-c及moonlight-android/qt实际平台实现。可在本组.temp独立下载阅读缺失上游（不能编译），查询网络只用官方源。评估Windows host从Sunshine标准可执行封装或C ABI库裁剪的最短正确路径，单应用启动受控子进程若必要要明确告知主代理决策；不能要求用户另装Moonlight/Sunshine再宣称集成完成。Android host需要真正MediaProjection/MediaCodec与系统授权、Accessibility受限输入；不要假装现成Sunshine能编Android。

交付：1）明确共享Rust接口、两平台壳接口、媒体通道与Ornova QUIC/tsnet传输的衔接（多端口、本地代理或socket注入）及第一帧/输入真实验收；2）Windows host+client、Android client+host按互不交叠文件范围拆成具体实现任务书，标出公共接口归属；3）固定上游源码获取、源码归档/SPDX、GitHub构建矩阵和可在runner实际运行的回归（例如虚拟显示、软件编解码、emulator双端）；4）tsnet与副屏也给可执行后续任务和真正阻碍，不凭空宣称可完成；5）选择一个最快实现真实Windows画面和输入闭环的顺序，明确主代理下一步。只报现实问题并提供源位置依据，别用占位成功或把任务缩成诊断版。不要联系运行中代理。
