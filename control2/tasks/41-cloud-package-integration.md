# 云端发布包与原始证据集成（待各源码owner完成后派发）

根目录C:/Users/HEI/Desktop/MoFo-Remote(2)，先读reports/33-delivery-fix.md全文、scripts/delivery_policy.py和实际所有平台打包脚本。目标：正式云端构建run内产生符合外部冻结审核计划的四组平台发布文件。禁止本地编译/git写/再派代理/修改另一组目录。

按33报告55–73行完整实施：Windows build-info补run_attempt，Onexus Rust补run_url/run_attempt，CF补target/run_attempt；Android/Windows完整dist外层ZIP、CF外层tar.gz；Ornova三平台共享同一规范源码包（不能各平台分别tar造成不同字节），所有发布文件同run上传。Onexus Linux/Windows源码分别归档。封装不能遮掩缺失的必需产物，保留原始内部SHA256SUMS并校验。

实际发现：CF run46225377563下载后缺webui/.gitkeep，而云端SHA256SUMS仍包含；原因upload-artifact默认忽略隐藏文件。完整外层归档后上传避免丢失；如仍保留dist原始上传使用include-hidden-files:true且明确不含任何secrets。所有源/vendor等隐藏.cargo配置也要保留。

各仓workflow内容需要与owner先完成交接，不能在22后端审查/32应用修复/35协议迁移运行期间改它们。主代理会指定具体独占仓和范围；未指定则只准备方案。报告control2/reports/41-cloud-package-integration.md。测试仅纯Python检查打包函数和archive成员，真实打包测试在GitHub。根验收脚本是独立门禁，不能为了通过而降低检查。原型workflow也需最终成功并有预览ZIP/双尺寸截图；由主代理扩展根发布验收固定集合。
