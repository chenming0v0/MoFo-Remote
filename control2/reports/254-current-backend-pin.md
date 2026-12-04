# 254：当前后端 pin 同步

Oreach 的 engine-control2 三处参数、媒体双端后端 checkout、EXPECTED_BACKEND_SHA、Android pin lock/文件夹具和说明统一到 Onexus `76209326b6fea38a13630ea4af0454fd004111ef`。实际六个文件、八处 SHA。该 SHA 官方 smoke run46639632324成功；Git差异确认与旧9c4bc8d相比仅官方smoke脚本改变，无后端实现或锁文件差异。

本机仅执行引用一致性、Git差异、Python AST及LF检查；未运行服务或编译。等待与253修复和UI分支一并推送后做云端集成。
