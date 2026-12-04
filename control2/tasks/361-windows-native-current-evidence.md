# 361：核验最新Windows原生Moonlight实际成功证据

辰林授权持续完成媒体和120FPS目标，允许子代理。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先读control2/CLOUD-ONLY.md、327/330/338报告、当前STATE及本任务。此任务只取证，不改源码，不需要源码工作树；所有临时下载/脚本放你的fastctx scratch，父仓仅写control2/reports/361-windows-native-current-evidence.md和同名JSON。

实际新结果：Oreach fdd9536b97dc97475e9ff99575ced00ec7916f7a的完整media run46734165393 attempt1，windows-native job142955633852已经success，windows-sunshine job142957799674也success，interactive仍执行。请以GitHubAPI定位该run精确Windows native产物（不能用旧164），核run/head/job关联、API digest、ZIP CRC、来源/构建脚本/锁/上游patch及产物manifest。

重点完整复核327/330的修复是否在实际产物成立：真实多参考B帧生产bridge的提交、重排帧身份、呈现接点、buffer回收/最后引用与无过早释放门槛；完整Moonlight DLL使用独立no-B/ref1低延迟流的真正解码与Present、隐藏时回收、首帧恢复、stop/join两轮。依据日志/JSON与固定fdd源码核对所有计数和用例，不从jobsuccess推导没运行的内容。不把B-bridge的接点当真实窗口Present，不混用两个夹具。若失败/缺少必需证据，准确指出，不修改门槛。

附带核Sunshine产物是否来自同source且实际最终编码器自动选择信息可用；如果只有构建/打包，就只记构建成功，完整进程/默认720p30/实际编码与输入等由interactive后续验证。Windows正式客户端AUTO将在351后才接，fdd不得声明AUTO硬解已通过。120FPS没有硬件证据，不能从原生文件吞吐/解码计数推导全链120。

按用户要求写临时Python纯文件验证脚本：读取精确归档、来源Git对象、JSON/XML/日志/ELF或PE元数据/摘要，实际复现关键接受规则并给出可追溯结果。只报现实证据缺口，不扩散到无关理论问题。输出简明结论、每轮实测值、精确URL/run/attempt/SHA/artifact/hash和原始证据位置，留完整JSON便于主代理复审。

CLOUD-ONLY：只读Git/GitHub、Python文件/归档/hash/静态；不执行EXE/DLL/应用/编译/FFmpeg/Node/Java/媒体，不派生或联系代理，不推送/dispatch/取消任务，不提交、不clean/reset--hard/rm-rf。读取当前production源码必须使用固定fdd git show或只读导出，其他代理正在改工作树，不能混入未来更改。取证完成直接交最终报告，不一直等interactive。
