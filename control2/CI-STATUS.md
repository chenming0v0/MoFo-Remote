# 云端构建状态（首轮）

- Ornova dev2 125064e / run46222072148：失败。Windows Rust测试通过但Clippy要求chunks_exact改as_chunks；Linux 4/5网络测试通过，short_accept_timeouts测试在network.rs:294 WouldBlock；AndroidClippy同上。源码编译已实际开始。
- Oreach dev2 6d79e09 / engine run46222184893：serde精确版本冲突，Ornova=1.0.219 vs engine=1.0.229。需统一版本后固定Ornova rev。
- Oreach Android run46222184880：setup-android@v3默认请求已移除tools包，需显式packages: platform-tools。
- Oreach Windows run46222184891：同setup-android默认tools包失败；早期失败时没有证据文件导致上传步骤也失败。UniFFI旧CLI参数另待修复。

失败日志在忽略目录.local/control2-ci。独立审查21/23/24正在运行，遵循用户要求，审查完成前不改它们所审实现。后端CF16和Rust17并行继续。首轮失败必须修复后再构建，不能标记完成。
