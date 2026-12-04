# 313：修复云端格式产物漏掉工作区外测试源码

主代理根据新失败执行。c46af00的Engine run46717163990在cargo fmt --check失败，只有tests/media/transport/approved_udp.rs的9处格式差异。完整日志在scratch/313-engine-c46-failure.log。308的lock-review46717160277确实成功，但其git diff从engine目录执行，路径spec '*.rs'只收engine子树，漏掉cargo fmt --all已处理的../tests，所以产物空不能证明全仓格式通过。

方案和写集：.github/workflows/lock-refresh-control2.yml改为git -C .. diff -- '*.rs'，从根收完整已跟踪Rust差异；仅按真实云端fmt日志修approved_udp.rs的9处排版，不运行本机rustfmt，不改逻辑/断言/预算。检查非空白内容一致、LF/diff及静态，更新308报告准确边界，再限定commit。下次云端fmt --check才是通过依据。
