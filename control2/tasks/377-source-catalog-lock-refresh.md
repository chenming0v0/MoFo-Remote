# 377：修复 Sunshine integration2 后源码清单绑定

辰林已授权继续完成项目、独立 temp 工作树和子代理。父仓 R=C:/Users/HEI/Desktop/MoFo-Remote(2)，Oreach O=R/Chenova-Oreach，只读高保真原型 P=C:/Users/HEI/Desktop/MoFo-Remote(3)。先读 R/control2/CLOUD-ONLY.md、376任务、360报告，再读实际源码锁、licenses/media/catalog.json、相关生成器及 tests/media/build/test_integration.py。先在 R/control2/reports/377-source-catalog-lock-refresh.md 写方案、基线、owner、写集、LF检查，再改代码。

从 O 的 470f56317c82d790f476f22bc39d4c91a5740a08 建 R/.temp/agent-worktrees/oreach-377-source-catalog，分支 codex/source-catalog-integration2。独占 licenses/media/ 生成清单、必要只与该清单有关的生成器和回归。不能改 upstream lock、补丁、生产源码、workflow、ABI、其他代理范围。主代理正整合368/371及回填云端Rust格式。

实际失败：Media Source Control2 push 46747375799、PR46747391000。test_source_catalog_matches_current_lock 等4项失败，catalog lock_sha256=995beb85718def57e00c4470661a41dce79e596988580513337387caf18e0f09，当前锁=dcad7478ea3a4b297338b2728e8d9efa3ce83a9bbdcb36a98ebcad6a7ee754c4。360刚更新Sunshine受控17文件补丁/integration2，但catalog未同步。核实真正差异，使用既有生成逻辑更新完整内容/patch哈希/索引，不能只改断言或放宽来源门槛；固定上游revision、归档和许可原文保持。必要小回归仅针对真实漏项，避免增加泛化框架。

本机只允许编辑/Git/GitHub读取/Python文件归档hash静态mock；禁止Cargo/rustfmt/Node/npm/Gradle/Java/FFmpeg/ADB/应用/浏览器/媒体运行。纯Python测试应跑本次source-license实际失败集合及相关catalog/归档门槛，保留全部负例，并写scratch临时脚本校验差异、生成可重复性、LF和保护路径。只修现实问题。

禁止派生或联系其他代理；禁止push/dispatch/cancel；禁止clean/reset--hard/rm-rf。只在自己的工作树精确路径git add与commit --only，英文前缀+简洁专业中文标题、详细中文正文、中文注释。最终完整报告列SHA/修改文件/实际失败原因/验证和云端待验。父仓只写指定报告。交付后由主代理复审整合。
