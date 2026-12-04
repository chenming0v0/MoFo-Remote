# 406：共享 Kotlin 流切换 C0 合同

## 实施前方案、owner 与写集

- owner：`codex-453d33c1`；独立执行，不派生或联系其他代理。
- 已全文读取任务406、CLOUD-ONLY、572行设计和394报告，并核对当前S0 owner/store/port、平台启动options与全部StreamChangeResult调用点。
- 固定基线：`bfc165aef412a4c944ae2927c1ba3b72996ec860`。独占树：`R/.temp/agent-worktrees/oreach-406-stream-kotlin`，分支：`codex/current-stream-kotlin-contract`。`R=C:/Users/HEI/Desktop/MoFo-Remote(2)`。
- 父集成独占Rust合同。源码写集仅共享domain中的`StreamConfiguration.kt`、`StreamConfigurationOwner.kt`及新增职责分离的`CurrentStream*.kt`，对应commonTest新增`CurrentStreamConfigurationContractTest.kt`和必要同前缀测试/fixture文件。父仓仅本报告，不提交父仓。
- 旧源码index/worktree均LF，`core.autocrlf=false`，两仓初始`git diff --check`通过。新增及修改保持UTF-8/LF。
- 本机只用Git、Python文件/静态/mock。临时脚本和证据放本会话fastctx scratch。不运行任何编译、Java/Kotlin/Gradle/Node/应用/媒体；不push/dispatch/cancel。

实施顺序：

1. 固定§4.5的key、submission、transport、input token/barrier和controller签名；port的inputBarrier默认null，controller共享owner原StateFlow，changeCurrent默认Unsupported且零请求。
2. 提供独立v2完整类型、严格JSON字段/类型/null/身份/revision校验及请求序列化；Applied需完整host实际参数、decoder输出与新呈现帧，目标帧率/码率与实测吞吐分开。
3. 保持StreamChangeResult原三分支。实际扫描发现生产UiActions及commonTest fixture有穷举when，因此按任务允许方案新增独立CurrentStreamChangeResult表达Pending/Applied及业务拒绝，不越界改UI。
4. owner用同一StateFlow CAS维护currentChange及生命周期。attach/begin/observe/retire绑定原attempt、target/session、独立stream revision；保存next和初次submitted/confirmed保持隔离，停止留下墓碑，迟到状态不能重挂。
5. 平台音频选项在初次启动才明确，现有StreamPreference不含audio。增加一次性bindCurrentOptions接缝保存完整启动options；未绑定时beginChange返回null，禁止猜测音频/包长。父集成I1按实际启动payload绑定。
6. 编写真正commonTest回归与scratch Python静态/时序复现，覆盖文档完整例子及非法字段、旧revision、跨会话、重复请求、S0冻结、终止后拒绝、默认Unsupported和strictApplied。Kotlin测试留云端。
7. 复核写集、diff、LF及源兼容，精确git add/commit --only；报告完整SHA、公开API、证据、根合同测试名单delta和云端待验项。

## 执行结果

C0共享Kotlin合同及默认不可用实现已完成。源码位于独占树，父集成合并本提交与Rust合同后再固定共同CONTRACT_SHA。当前controller始终返回Unsupported，inputBarrier=null，不调用transport、owner.beginChange或ReleaseAll；S1运行功能仍等待I1装配。

提交SHA在本文末尾记录。12个源码/测试文件均为UTF-8/LF，初始S0保存逻辑与原StreamChangeResult三分支逐字保持。单个生产文件最多114行；测试与完整JSON样例各自分文件。

## 精确交付写集

以下路径相对于独占树`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-406-stream-kotlin`：

| 文件 | 交付内容 |
|---|---|
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/StreamConfiguration.kt` | state新增currentStream/currentChange/退休标记；port新增默认null的inputBarrier |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/StreamConfigurationOwner.kt` | 同一StateFlow上的attach/bind/begin/observe/retire CAS入口；初次streaming隔离；停止墓碑 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfiguration.kt` | key/submission/transport/input接口、controller及状态载体 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamOptions.kt` | 完整v1选项值的独立v2引用；保留绑定音频/包长等不可变项 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamObservation.kt` | accepted/actual/decoder/presented/measured分离；严格证据与新流身份检查 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamStatus.kt` | outcome/phase、完整status、strictApplied及独立业务结果 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamState.kt` | 纯状态归约、请求去重、revision单调约束和退休隔离 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamJson.kt` | 精确request序列化与严格JSON字段/类型读取器 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamStatusJson.kt` | 完整独立v2状态解析 |
| `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationContractTest.kt` | 14项合同回归源码 |
| `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationOwnerTest.kt` | 18项owner/controller回归源码 |
| `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamContractFixtures.kt` | 从572行设计§2提取的6个完整JSON样例 |

父仓只写本报告，未提交。Rust、MediaStore、UiInputSender、平台、engine、preview/QA、锁与workflow均不在提交中。

## 公开API与状态规则

§4.5的签名保持原样：

```kotlin
data class CurrentStreamKey(
    val attempt: StreamAttemptKey, val target: MediaTarget,
    val requestId: String, val fromStreamRevision: ULong, val toStreamRevision: ULong?,
)
data class CurrentStreamSubmission(val key: CurrentStreamKey, val options: CurrentStreamOptions)
interface CurrentStreamTransport {
    suspend fun request(operation: String, payload: String): String
}
data class InputPauseToken(val target: MediaTarget, val inputEpoch: Long)
interface MediaInputBarrier {
    fun capture(target: MediaTarget): InputPauseToken?
    suspend fun send(token: InputPauseToken, action: suspend () -> Unit): Boolean
    suspend fun pause(target: MediaTarget): InputPauseToken
    fun resume(token: InputPauseToken)
}
// StreamConfigurationPort: val inputBarrier: MediaInputBarrier? get() = null
// CurrentStreamConfigurationController(owner, transport) : StreamConfigurationPort
```

owner新增入口：

```kotlin
fun attachCurrent(key: StreamAttemptKey, target: MediaTarget, streamRevision: ULong): Boolean
fun bindCurrentOptions(key: StreamAttemptKey, options: CurrentStreamOptions): Boolean
fun beginChange(target: MediaTarget, value: StreamPreference, requestId: String): CurrentStreamSubmission?
fun observeChange(key: CurrentStreamKey, status: CurrentStreamStatus): Boolean
fun retireCurrent(key: StreamAttemptKey)
```

- attach只接受同attempt/session/授权代次/target的实际streaming状态；同revision可重复，不允许覆盖已有revision。停止先于attach也留下墓碑。
- bindCurrentOptions只允许在第一笔交易前一次性绑定与初次submittedPreference相符的完整options。平台需保留真实初次启动payload，特别是audio；缺绑定时beginChange返回null，不使用默认值猜测。S1可变项只为模式和网络预算，codec/位深/HDR/audio/packet_size保持原值。
- beginChange同步冻结当前target、attempt、stream revision及options。保存next不改变初次submitted或currentChange。最多保存256个请求；同ID同完整options返回原submission，同ID异内容或另一笔在途请求拒绝，不逐出旧ID。
- observe同时匹配原attempt、target/session/request/from/to及冻结options。to一旦分配就不能替换，阶段不能倒退，分配后失败的编号也不能复用；完全相同状态重复无副作用。Applied推进当前revision，初次submitted/confirmed保持独立。
- 新的Applied还须有新的host session和sink；上一轮host serial或sink不能被重新贴上新revision。关闭/失败/retire以及drain后终止状态禁止迟到Applied或attach写活。新批准在真实closed之后begin才重建状态。
- `CurrentStreamStatus.parse(raw)`严格解析；`parse(raw, expectedSubmission)`再核完整请求身份/选项。`CurrentStreamRequests.change(submission)`及`status(attempt,target,requestId=null)`生成完整JSON，查询的null显式写出。session_id为非空不透明身份，request_id才要求32位小写hex；ULong数值不经Double或有符号Long转换。
- 每层对象字段集合精确匹配；字段缺失、未显式写null、未知字段、错误JSON类型、未知outcome/phase、旧revision及Applied缺项均拒绝。支持`session_stopping`、`receipt_timeout`、`awaiting_receipts`，业务error独立保留code/stage/detail/retryable。
- strictApplied要求host actual完整、RTSP原始预算等于requested预算、实际编码码率等于RTSP归一目标×1000、fps有理数精确相等、decoder真实visible尺寸一致、首帧sink/decoder/frame/PTS一致。accepted不回填actual；measured可以null，实测呈现FPS不替代编码目标。运行侧租约、join、原生观察来源和最终ACK仍由manager负责生成合法状态。

## 源兼容与I1接线要求

已扫描全部StreamChangeResult调用点。生产`app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiActions.kt:145`与`app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamConfigurationFixture.kt:38`都有穷举when。本轮选择任务允许的独立`CurrentStreamChangeResult`，明确提供Idle/Pending/Applied/Unsupported/Rejected/Failed/Stopped，错误分支保留结构化业务错误。旧StreamChangeResult没有新增子类，因此不需要越界修改这些调用点。

父集成I1需完成以下实际接线后再开放：

1. 平台仍使用原owner；在原attempt真实streaming且读到可信engine revision后attachCurrent，再以保存的初次启动options调用bindCurrentOptions。平台文件仅委托同controller transport，不重做状态机。
2. 在controller实现同一输入闸门，依次pause、等待在途input、内部ReleaseAll、唯一change请求及绑定原key的status轮询；将同barrier接入StreamConfigurationStore→MediaStore→UiInputSender所有生产输入入口。当前inputBarrier=null，尚无运行闸门。
3. 停止入口先调用retireCurrent；实际资源释放后仍调用closed。失败cleanup_pending诊断交原Stop流程继续追踪，本C0冻结已退休的currentChange以拒绝成功复活。
4. UI可从currentChange.result取得独立Pending/Applied/业务拒绝；若I1要从原changeCurrent返回这些结果，须由父集成同时调整StreamChangeResult和上述两个穷举when，再启用controller。此处不隐式把Pending映射成旧SavedForNextStart或成功。
5. 将本提交与父集成Rust合同合并成同一完整CONTRACT_SHA后，平台任务再消费共同API。

## 验证与状态证据

| 检查 | 实际结果 |
|---|---|
| 本任务Python文件/静态/时序模型 | 24项通过，0失败、0错误、0跳过 |
| 旧Windows S0源码静态回归 | `tests/media/windows-host/test_stream_config.py`：8项通过 |
| 旧Android S0源码静态回归 | `tests/media/android-host/test_stream_config.py`：14项通过 |
| Kotlin回归源码 | ContractTest 14项、OwnerTest 18项，共32项；本机未编译或运行 |
| 文件与冻结边界 | 精确12文件；UTF-8、index/worktree LF；diff --check通过；v1序列化、Schema和旧sealed结果未改 |
| 设计样例与字段 | 6个样例与572行设计逐对象相等；全部嵌套字段集与独立模型一致 |

模型与对应Kotlin回归明确覆盖：初次8000冻结后saveNext不会改本次请求；Pending锁定to=2但当前revision仍1；Applied后推进2；第二笔推进3且旧请求回执无效；重复同ID复用冻结提交；旧host/sink不能完成第二笔；retire前后迟到成功均不能重挂；缺host/decoder/首帧或任意actual字段都不Applied；默认controller请求数为0、state不变、barrier为null。模型是值级复现，不执行Kotlin的CAS/协程或真实媒体。

临时证据均在`C:/Users/HEI/.fastctx/world/conversations/codex-453d33c1/scratch`：

- `stream_contract_model.py`：独立JSON/状态模型。
- `test_406_contract.py`：复现、字段/源码锚点、S0冻结、写集与LF检查。
- `406-python-tests.log`：最终24项原始测试输出。
- `406-evidence.json`：测试方法清单、源码行数和逐文件SHA256。

复现本机允许的检查：

```text
python -B C:/Users/HEI/.fastctx/world/conversations/codex-453d33c1/scratch/test_406_contract.py
```

云端需在合并候选上执行真实Kotlin编译/回归，并保留原S0与预连接测试，要求实际执行且0 skip。定向入口仅供真正云端：

```text
./gradlew :app:desktopTest --tests '*CurrentStreamConfigurationContractTest*' --tests '*CurrentStreamConfigurationOwnerTest*' --tests '*StreamConfigurationTest*' --tests '*PreconnectStreamRuntimeTest*'
```

Windows/Android正式编译和I1媒体/输入时序验收继续由父集成组织。C0没有真实S1切换或吞吐证据。

## 根合同精确追加片段

由父集成向`C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/shared-ui-contract.json`应用以下JSON Patch；本任务没有修改该文件：

```json
[
  {"op":"add","path":"/required_test_classes/-","value":"CurrentStreamConfigurationContractTest"},
  {"op":"add","path":"/required_test_classes/-","value":"CurrentStreamConfigurationOwnerTest"}
]
```

完整类名分别为`io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest`与`io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest`，对应14与18个@Test方法。根合同追加后按合并候选源码枚举，不以历史总数充当执行证据。

## 提交与交接

- 完整源码提交：`c44ead6f02eb826741e05858ae0ecbef4580374e`。
- 提交标题：`feat: 固定共享流切换公共合同`。
- 父提交：`bfc165aef412a4c944ae2927c1ba3b72996ec860`。
- 分支：`codex/current-stream-kotlin-contract`。
- 使用精确12文件git add与commit --only。提交后独占工作树干净；父仓本报告保持未提交。
- 父集成可取此提交与Rust合同汇合；本轮没有push、dispatch、cancel、派生或联系其他代理。
