# 62：主流程CI集成记录

## 方案（修改前）
2026-11-29：核对真实云端日志后，更新旧Tailscale测试：空输入应invalid_input，合法snapshot在尚未配置时unsupported；未知方法仍保留unsupported检查。Windows host crate整体限定Windows目标，跨平台工作区不编译Windows专属实现，Windows job仍编译与执行该crate测试。引擎更新固定Ornova f1ba4df（媒体版三平台已绿），锁后续以本次云端生成物回填。

Windows安装器失败是jpackage内部light.exe103，失败后工作目录已被插件删除，重放因缺JAR无法诊断。采用官方插件AbstractJPackageTask.verbose属性让首次实际执行输出完整日志，移除无效重放。先保留实际配置，依据新日志修根因。

根原型保留演示水印，banner改覆盖定位使Canvas原点一致，修滚动定位可见中心和嵌套button选择；不减少既定17组验收。工作区diff --check通过，源LF。所有编译/应用运行在GitHub，不本机执行。

## 云端跟进
- run46247520464双HTTPS/双Engine真实集成通过（53秒），生命周期单测通过；Clippy仅发现core/tunnel路径比较多余分配。已修为Path引用比较。取回262包lock并核对标准传输版本/registry checksum，提交45d5441。
- run46247520434开启插件verbose触发getStandardOutput must not be null，jpackage尚未执行；改为官方compose.preserve.working.dir=true保留输入后直接重放jpackage --verbose，继续取得原始WiX错误。

## Windows许可证路径与workspace装配修复方案

run46251475581通过详细重放定位LGHT0103：jpackage临时根加完整JAR名、META-INF模块目录后路径超长，两份许可证无法被WiX读取。scripts/windows-audit.py改为短编号路径，索引保留原JAR相对路径、原entry、文件sha256，字节不变；使用长路径/同名许可ZIP样本核验映射和hash。源码LF、git diff检查后修改。

登记已完成的5个媒体Rust成员；新增独立云端lock-refresh只更新本地workspace图并校验固定传输版本，上传待审核锁，正式编译继续--locked。一般engine CI不具备真实Moonlight DLL，两个原生装载集成测试在media workflow执行，engine CI仍编译全部crate并跑它们的lib单测。

## 新云端结果（10:45 UTC后）
- 传输run46253245668：QUIC 7/7、Tailnet 5/5全通过，0 skipped/filtered；FIN gate passed，testcontrol正常退出0。两份原始Actions ZIP与内部全文件SHA256逐项核对通过，保存.local/control2-ci/transport-46253245668。此结果验证真实通道，不包含画面。
- Windows46253245664不再报许可长路径，进一步暴露LGHT0311：默认1252数据库代码页无法容纳中文description。等待66结束后将安装器元数据description设为专业英文（应用中文UI保持）；不在66工作时改desktopApp/build.gradle.kts。
- Engine46253245625首次登记平台模块后fmt失败，所有非代理独占目标已按edition2021格式化并随94520f7提交。
- 第二次云端lock46254091585仅给core增加media-api本地依赖，外部依赖完全不变，SHA256 67bd9666fd21ba12d064b1eaadb79bb07b0b0829400ab301699633408013ffaa。
- Windows旧backend_https fixture在请求发送阶段返回unavailable，3个负向测试通过，尚无具体TLS错误。补充测试服务端错误诊断，并按TLS发送close_notify、flush后结束；下一轮云端判断具体原因，不先断言修复。

## 传输证据发布资产方案

当前六通道CI已绿，发布策略仍只检查workflow、没有要求该证据文件，可能造成最终下载遗漏。新增QUIC/Tailnet两项固定角色，云端将原始证据目录打为独立发布ZIP；验收要求源SHA、run/attempt、完整内部哈希、真实测试日志及FIN结果一致。仍保持四个顶层组件，传输证据收在Oreach-exe版本目录。原型和原生媒体资产待其稳定合同再逐项补齐。

## 65媒体集成首轮真实运行

Engine46255132519已通过Rust类型/常规测试，真实媒体集成4例3过1败：授权到期、offer/唯一读者/stream/FIN/datagram/关闭、profile退出通过；拒绝诊断升级/设备撤销测试创建步骤遇HTTP429（support/control_media.rs:15）。日志在.local/control2-ci/control-media-46255132519/control-plane-test.log。72正独占该测试范围；等其交回再修，不能跳过后端限频或擅自降低门禁。

66已最终读取关闭；Windows原生装配需73先解决MTU上界，避免宣称首帧。ffi依赖与desktop安装器描述独立先提交云端解析；完整FFI/desktop源码等73 route文件交回共同整合，不提前混入运行代理版本。
