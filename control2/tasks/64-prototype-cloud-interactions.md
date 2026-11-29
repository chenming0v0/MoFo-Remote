# 64：真实共源Wasm原型的交互云端修复

根C:/Users/HEI/Desktop/MoFo-Remote(2)，仅dev2。先读CLOUD-ONLY.md、UI-REQUIREMENTS.md、reports/47*、design-preview/README和qa源码、.local/control2-ci/prototype-46247583329.log。规划写control2/reports/64-prototype-cloud-interactions.md，核对源码及CRLF。

独占：design-preview/**、.github/workflows/prototype-control2.yml（实际文件名先rg），指定报告。不可改Chenova-Oreach共享UI（61活跃）。61正在接真实控制面，后续共源原型DemoEngine也必须兼容新接口，但先修现有已提交40cc107共享UI交互。

当前根5fde4c7已在GitHub编译Wasm成功，run46247583329交互17项仅3通过14失败。主要为reveal滚动不到控件、语义与Canvas坐标、输入后未触发状态。主代理上一轮改banner fixed不占布局、height无+32、center判可见、排除嵌套button，未改善多数失败。不要继续猜测位移；记录真实DOM bbox、Canvas坐标、scroll node、pointer target和截图，依据证据修实际原因。UI语义DOM透明，实际输入走Canvas；保留真实交互不改成调用内部状态/测试捷径。

失败artifact15304524125 size165484444，先使用gh原始ZIP下载；网络慢可只读本组scratch工具 C:/Users/HEI/.fastctx/world/conversations/codex-e150c4d6/scratch/artifact_slice.py，HTTP Range按ZIP member取图/ARIA/results。旧局部图已在.local/control2-ci/prototype-slice-46239434257。fastctx view可看PNG。不得运行原型本机：只编辑/静态分析/检查下载证据，Playwright、Kotlin/JS编译及浏览器测试都GitHub。

保留17组完整逻辑断言及双视口每平台29截图门禁（随着功能可增加），不能删除失败case、无限等待、伪造通过、屏蔽水印。默认深色，Win1440x900/手机390x844，共用实际commonMain。修locator与键盘/滚动时明确对应真实用户动作；演示数据常驻可见标识。报告具体源路径、根因、已验证/需云端命令。可读gh，不Git提交/推送（主代理统一触发下一轮）；不得联系活动代理或再派代理。
