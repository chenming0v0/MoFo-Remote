# 323：清理真实云端lib test Clippy重复trait导入

主代理执行。daa25d5的Engine46722620010已通过生产lib Clippy阶段，lib test在candidates_tests.rs:3的Engine as _报unused import。测试通过use super::*已取得父候选模块的可用trait，上次显式导入造成重复。本次按实际编译器诊断仅移除测试中的Engine as _，保留URL_SAFE_NO_PAD、全部测试逻辑与父模块生产Engine导入；不添加allow或改依赖。先查源码与LF/diff，限定一行修改并静态检查，实际Clippy只云端。
