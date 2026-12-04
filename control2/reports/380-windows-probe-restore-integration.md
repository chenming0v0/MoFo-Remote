# 380：Windows 探测、隐藏恢复与连接前配置整合

主代理已全文复审368、370、371、372、377报告及源码diff，关闭交付代理后整合。当前Oreach dev与origin/dev均为 `71dbb8f0887b1a86fa5605f520028d7176070e28`，本批已推送。Android374继续独立复审，交付后另行整合验证。

## 已整合内容

| 任务 | 原交付 | dev整合 | 状态 |
|---|---|---|---|
| 360 Sunshine逐档probe/编码观察 | fdd969f | 44f805e | 已推；真实integration2云端运行待验 |
| 365 Windows输入夹具 | aed3b63 | c5ae0f3 | 已推；修WM_CHAR重复次数，真实重跑待验 |
| 376 Windows云端接线 | 主代理 | 470f56317c82d790f476f22bc39d4c91a5740a08 | 已推，lock-refresh成功 |
| 368 Moonlight AUTO样本候选 | ed1cc4bb1dfd77535b9ddf042530163b54b98fc5 | 0be3bf7 | 本地已整合；只发布默认720p30 |
| 371 同sink隐藏恢复 | 15bbf2f4b488a33460cfdd6091f51ca53d3fc762 | 86e4d61 | 本地已整合；同窗口十二阶段真实运行待验 |
| 380 CI与格式回填 | 主代理 | 8c0bd8f | 本地已整合 |
| 370 连接前配置/失败恢复默认 | d36ef91081e3d9287435a6bf4194645047824bd1 | dc0ab7a | 本地已整合；新增14项commonTest待云端 |

380在media-control2的host --lib单测后立即检查LASTEXITCODE，避免后续成功覆盖失败。WindowsStreamConfigurationTest的21项全列为必需用例，完整desktop源码发现75项；缺项、跳过、失败和未开启双机环境却冒报真实媒体均拒绝。hosted ABI日志新增decoder-auto-probe检查，要求五候选实际AUTO软件回退，仍记录fps_configure_evidence=false。原software播放、B bridge与新同sink恢复独立保留。

整合发现368基于旧host的静态检查写死max_fps:30；改为核max_fps来自SelectedEncoder及完整连续tuple前缀，默认encoder仍30，client auto-sample-v1严格默认30。同步已失效的host README及15项测试说明。

## 云端格式化来源

- run46747373881/attempt1、head470f563，lock job143000766549成功。
- artifact15542156422，164881 bytes，ZIP SHA256 `033613fa2f1e282b121f9408b45fa878ad1d2b41ea819b3e8ea4222172290d08`。
- BUILD-INFO head/run/attempt及ZIP CRC核验通过；rustfmt.diff SHA256 `66fbd8042a30c665fe7836df5eb482edab1baec7b247340f90d17b73ff0e05bf`。
- 仅回填observation.rs、process.rs、stream_modes.rs、host_harness.rs及tests/stream_modes.rs五文件格式。Cargo.lock.diff为空，未改变依赖锁。本机未运行rustfmt。

## 验证

针对性Python共69项：客户端候选9、隐藏恢复28、Windows启动配置8、host精确模式10、编码选择5、真实输入证据9。全部通过。平台JUnit门禁模型覆盖完整75项/21必需项及四类拒绝；源码/冻结ABI/vendor哈希静态、engine409文件、YAML、LF/diff通过。真实Kotlin和C++/Rust类型编译仍交云端。

370全部十文件复审后接入；根shared-ui-contract新增PreconnectStreamCapabilityTest、PreconnectStreamConfigurationTest、PreconnectStreamRuntimeTest，必需类46→49，保留旧合同。静态共源165文件、51可发现类、148旧云端交互计划通过。新实际用户路径由381独立实现，旧148/111/64门槛不下调。

## 精确新事实与未完成项

372已核835 push46743573371与PR46743591612的携票job完整成功，8检查点/4会话/3批准、同socket STUN→QUIC/TLS与撤销/清理证据见372报告。整轮push因另一linux HTTPS用例失败，378独立修复。

71a4df2的完整media/run46735646567截至本次API读取：Windows native、Sunshine、Android client及Android ABI已success；host-pair与interactive正在运行。其ABI成功取代旧fdd模拟器包损坏的环境阻塞，但精确产物还需核验，不能算当前新候选全链成功。

377的fb46632已复审并整合71dbb8f，完整生成36包/78材料后确认仅锁摘要变化；整合后的17项来源许可文件测试通过。直接完整integration CLI因cloud guard退出后，使用明确的纯文件suite并禁止子进程/网络复核，未伪造云端环境。

当前六线为378 HTTPS真实失败、379 Moonlight目标FPS配置、374 Android协商/同VD及接线、375原型逐图验收、381连接前配置实际UI用户路径、382精确Android ABI与双端系统证据。所有代理先读持久任务文件，源码任务独立temp树，不相互联系或派生。本机仅编辑/Git/Python文件静态及GitHub编排。S1同批准动态重启/回执、120FPS硬件全链和合规VDD尚未完成。
