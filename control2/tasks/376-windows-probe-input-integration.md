# 376：整合Windows精确模式探测和真实输入修复

主代理执行。360/365报告已全文读并关闭，两批具体实现已复审：360保留原固定Sunshine选择/解码，仅受控精确probe+实际session观察，原revision/归档不改；365只修真实窗口夹具WM_CHAR重复次数及身份/焦点/释放/完整文本验证，无生产输入改动。先拣选fdd969f和aed3b63到dev，复核写集、补丁/hash锁、默认30及原真实媒体门槛。

补media-control2中oreach-host-windows crate --lib实际单测（原host_lifecycle保留）；cloud_interactive运行原lifecycle、新run_exact_modes八个真实接受/拒绝场景、原protocol OS输入、原live媒体，always白名单增加exact-modes.json。精确模式结果绑定source/run/attempt，八场景和0skip/status均必验；Python ExactProbeTests9、EncoderSelectionTests5与输入9只为前置逻辑检查，不能代替Rust或媒体运行。同步host README的integration=2并移除已失效固定30说法，保留默认30和真实吞吐边界。

本机仅Python文件/AST/mock/静态、Git/GitHub，不运行rustfmt或编译。推新dev后dispatch现有lock-refresh收集实际云端rustfmt.diff，严格核来源/digest/只回填格式，不采用无关依赖更新；新Windows C++/Rust类型及真实默认/模式/输入由完整media云端检验。不能把代码或probe当120FPS实测通过。
