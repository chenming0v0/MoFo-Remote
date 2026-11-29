# 云端构建状态（首轮）

- Ornova dev2 125064e / run46222072148：失败。Windows Rust测试通过但Clippy要求chunks_exact改as_chunks；Linux 4/5网络测试通过，short_accept_timeouts测试在network.rs:294 WouldBlock；AndroidClippy同上。源码编译已实际开始。
- Oreach dev2 6d79e09 / engine run46222184893：serde精确版本冲突，Ornova=1.0.219 vs engine=1.0.229。需统一版本后固定Ornova rev。
- Oreach Android run46222184880：setup-android@v3默认请求已移除tools包，需显式packages: platform-tools。
- Oreach Windows run46222184891：同setup-android默认tools包失败；早期失败时没有证据文件导致上传步骤也失败。UniFFI旧CLI参数另待修复。

失败日志在忽略目录.local/control2-ci。独立审查21/23/24正在运行，遵循用户要求，审查完成前不改它们所审实现。后端CF16和Rust17并行继续。首轮失败必须修复后再构建，不能标记完成。

## Onexus a8ac7a2 第二轮
- CF control2 run46225377563成功：类型检查、OpenAPI编译、14个真实workerd/D1测试、Worker构建及交付包上传通过。下载包后发现upload-artifact默认忽略隐藏文件webui/.gitkeep，原始SHA256SUMS仍包含它，故当前下载包不满足完整性验收，后续云端外层归档修复。证据.local/control2-ci/cf-46225377563。
- Rust control2 run46225377572失败：Axum serde_core与Ornova固定serde1.0.219的serde_derive版本冲突，尚未开始编译；日志已保存。标准传输迁移后统一三仓serde1.0.229/serde_json1.0.154再生成锁。

## 共享UI与原型首次云端
- Oreach Shared UI run46229827292在androidApp/build.gradle.kts配置失败：SourceSet不允许Provider实例；已改为前置CI生成目录的实际File。
- 根Prototype run46230661163在collect-dependencies脚本编译失败：旧LenientConfiguration.files已删除；已用Gradle官方ArtifactView lenient API替换。两次日志保存在.local/control2-ci，修复后继续云端验证。

## 共享界面云端验证
- Oreach49e95586013ffde0bc03d06806c2e59d8c362ff7，PR run46233147628成功。下载8份JUnit XML，实际34测试、0失败、0错误、0跳过。报告在.local/control2-ci/shared-ui-46233147628。
- 同提交push run46233143807失败于Gradle下载serialization插件，已重新执行失败job。此前f9044e7的侧栏作用域编译问题已修正。
- 发布校验必需workflow扩展至12项，Python实际50回归通过；完整媒体workflow尚待实现，发布门禁保持关闭。
