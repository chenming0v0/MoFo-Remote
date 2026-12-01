# 403：S1独立v2公共合同（主代理）

用户已授权持续实现、temp工作树、子代理。主代理当前任务，非子代理派发。前置：394最终设计/报告全文复审及关闭owner；最终设计若相对已读511行版本改变必须核对变更。已读现media-api lib/backend/types/validation/contract测试与旧generate_models脚本，旧脚本会调用rustfmt，本机不得运行。已搜索Oreach端口46981未发现占用声明。

R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。独占工作树R/.temp/agent-worktrees/oreach-403-stream-contract，分支codex/stream-change-public-contract，固定基线63238f8ff1d4d76fdcfa0412581b7ca5af6b1a70。先创建树、记录基线、Git diff/LF与冻结文件摘要。为推进关键路径，允许在该独占树按已全文读取的511行设计准备未提交的公共类型草案；394仍只写自己的设计/报告，不与本任务并写。394最终交付后全文核对差异、关闭并固定父集成技术决定，才提交/推送公共合同或派发依赖任务。

目标C0：新增独立StreamSchemaVersion=2、change/status请求与状态/回执DTO、StreamKey与四扩展trait；默认未装配，不能声称S1能力已经可用。不改v1 Snapshot/Statistics/Event/OperationKind/Options/MediaTarget/C sink及旧生成表；新增可选导出后续由对应owner实现，本任务不写native。精确写集：engine/media-api/src/lib.rs、新stream_v2.rs/stream_backend.rs以及职责清晰的必要小型v2辅助模块；schema/stream-v2.schema.json和stream-v2-examples.json；tools/generate_stream_models.py和check_stream_contract.py及相应纯Python合同回归；tests/stream_v2.rs。父仓仅403报告与批准后的设计/任务合同索引。不写运行中402正式UI、401live、375原型、400HTTPS各范围。

方案：复用现Serde必填nullable规则、NonZeroU64身份与既有StreamOptions值；新schema单独定义完整类型且只按v2入口使用。所有观察数据与request分离；proof/ticket不Deserialize，RouteQuiescent绑定具体route且一次性消费；四trait保持object-safe与当前MediaFuture约定。请求验证明确真实模式范围/版本/身份，不自建通用RPC框架。只生成独立Rust/schema，不在本机调用rustfmt或其它编译器。Rust格式实际差异由云端提供结果再精确回填，不伪造编译成功。

验证：真实JSON Schema样例/负例及生成漂移纯文件检查；旧v1和C ABI逐字节不变；Python AST及现有tree-sitter Rust解析；有意义的Rust回归覆盖v1/v2隔离、缺显式null、非法revision/request ID、unknown字段、请求/回执字段不能互换、proof不能从JSON构造。真正cargo/format/cloud执行由已授权主GitHub流程完成。主集成另在.github/workflows/engine-control2.yml现有合同检查步骤紧接v1检查追加两条v2生成漂移/Schema检查，复用现有jsonschema依赖；其余jobs和门槛保持。本机只有Git/GitHub/Python文件/hash/静态/mock，禁所有编译/应用/浏览器/媒体/服务；临时放fastctx scratch。

先主合同C0固定完整CONTRACT_SHA，再由明确文件任务推进Ornova默认Legacy的ALPN profile、395管理器/route/restart、396/397平台；公共装配/共享UI/锁与workflow归主集成。新协商不能在实际reader/adapter未装好时开启。提交使用精确路径和commit --only、英文前缀专业中文正文/注释，保留WIP，不clean/reset--hard/rm-rf。
