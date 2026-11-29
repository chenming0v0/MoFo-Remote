# CF 首轮云端修复

当前目录C:/Users/HEI/Desktop/MoFo-Remote(2)，只准改Chenova-Onexus/cf-edge和.github/workflows/cf-control2.yml，报告control2/reports/34-cf-ci-fix.md。16实现代理已完成，不在运行。17Rust代理仍工作，不要碰其文件或联系它。先读16-cf-implementation.md以及.local/control2-ci/Chenova-Onexus-46223817744-failed.log。所有shell fastctx on hei1491，functions.exec首行 // @exec: {"max_output_tokens": 60000}；不本地npm编译/运行测试、不git写操作、不叫子代理。

真实云端失败：validation.ts TextDecoderOptions缺ignoreBOM；helpers.ts exportKey推断ArrayBuffer|JsonWebKey；test/setup.ts cloudflare:test模块不存在。核对已锁Cloudflare Vitest插件1.10.0发布源码的真实测试API和类型入口，正确修复而非any/ts-ignore/关闭typecheck。上传test-results在类型检查失败时为空又失败，安排真实阶段摘要或条件表达式，仍保留正常预期产物缺失失败。不要削弱测试或修改安全规则。可读官方npm元数据/下载源码但不安装编译。

CI已生成package-lock artifact onexus-cf-package-lock，主代理会下载并提交，不在本地重生成。必要的临时纯Python静态复现可以运行。完成报告修复依据和后续CI步骤。
