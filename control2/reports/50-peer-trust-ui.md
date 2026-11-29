# 50：共享界面设备配对信任持久化实施报告

日期：2026-11-29。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

## 交付状态

共享配对存储、连接与监听 pin、明确记住与重新配对界面、设备记录接线及测试源码已落盘。本机静态检查通过；Kotlin 类型检查、51 个共享测试执行及平台运行由主代理在云端完成，本报告不将静态结果当作测试通过。

执行前读取任务50、35/40报告、UI-REQUIREMENTS、实际 ConnectionStore / ConnectionState / DeviceLibrary / SecretStore、core 请求与连接响应字段；另核对 Android Application / SessionController 生命周期。改前共享源码无 diff，34 个既有测试，文本均 UTF-8/LF，`git diff --check` 通过。

实施方案：以用户选择的设备记录作为稳定信任上下文；从平台 SecretStore 读取 pin 注入真实 connect/listen；只展示已认证响应中的公钥；用户明确记住才持久化。identity_changed 后先确认重新配对，完成新握手并再次明确记住后替换旧公钥。设备记录按 profile 与手动命名空间隔离，保持平台控制器的资源所有权。

## 实现行为

- 新增 `domain/PeerTrustStore.kt`，使用现有 SecretStore 安全保存公钥，key 为 `peer-trust-v1:<trustKey>`。`trustKey` 使用明确的 `manual` / `profile:<长度>:<profileId>` 命名空间与设备 ID 长度前缀。信任记录不混入展示用 `device-library`。
- `ConnectionStore` 增加可选 SecretStore 与存储 dispatcher 注入，App 实际注入平台 SecretStore；原两参数测试调用继续可用。首次认证成功仅生成 `AuthenticatedPeer`，用户点击“记住此设备身份”才写入。
- connect/listen 在调用引擎前，按照选定记录读取 `expected_peer_public_key`。保留既有引擎允许的字段，未向其发送 route_id 等未知字段。邀请内容和新返回的 device_id 不用于替换已选记录的信任来源。
- 连接与状态轮询都要求 `status=connected`、`protocol=ornova/0.2`、`transport=quic-v1`、非空会话和设备 ID、规范的 32 字节无填充 base64url 公钥。公钥要求 43 字符且末尾填充位为零；缺失或不合法响应关闭原生会话并禁止记住。已有 pin 会再次与返回的认证公钥比对。
- 邀请上限从 16 KiB 调整为 UTF-8 编码后 24 KiB。首次空邀请显示粘贴邀请提示；说明手动邀请直连无需登录；登录设备列表沿用真实账号状态，没有加入演示数据。
- 身份变化保留旧记录，并显示旧公钥及“重新配对此设备”入口。必须打开确认弹层并确认，才关闭当前连接、放行下一次无旧 pin 的握手。确认不删除旧公钥；新身份认证后再次点击“记住新身份并替换原配对”才替换。失败、取消、普通重试均保留旧 pin；存储写入前比较原记录，拒绝未获授权的覆盖。
- 重新配对后保留原设备记录作为稳定索引；新身份可能具有新的认证 device_id。后续仍通过原记录取得更新后的公钥核验，不因设备 ID 变化改查空记录。
- 历史/收藏直接回传完整 `SavedDevice`；App 的局部接线调用 `selectDevice`。成功历史写入同一 profile 的记录。现有 DevicesScreen 的文本回调由 App 根据真实设备列表解析；同 ID 多 profile 时明确列出记录供用户选择，未选择前不能连接。
- 选择下次目标不重新绑定正在连接/监听的身份上下文。App 在同一个 SecretStore 实例下保留当前配对上下文，使 Android 页面重建后继续关联原 profile。该内存记录不持有引擎、协程、邀请或私钥，显式断开/空闲状态清除。Application controller 继续拥有原生会话生命周期。
- 仍使用原平台 `identity-pkcs8` 恢复长期私钥，本轮未修改身份生成、导出、平台存储或应用控制器。

## 文件范围

以下相对于 `Chenova-Oreach/app/src/`，共13个新增/修改 Kotlin 文件，另有本报告。

| 范围 | 文件 |
|---|---|
| commonMain/domain | `PeerTrustStore.kt`（新增）、`ConnectionStore.kt`、`ConnectionState.kt`、`DeviceLibrary.kt` |
| commonMain/ui | `ConnectionScreens.kt`、`SavedDevices.kt` |
| commonMain | `App.kt`：仅 SecretStore 注入、设备选择回调、携带 profile 的历史接线 |
| commonTest/domain | `PeerTrustFixtures.kt`、`PeerTrustTest.kt`、`PeerTrustFailureTest.kt`（新增） |
| commonTest/domain | `ConnectionStoreTest.kt`、`RouteSelectionTest.kt`、`LatencyTest.kt`：保持原用例和断言意图，将成功连接夹具更新为新协议完整字段 |

实际完整目录前缀：`commonMain/kotlin/io/github/chenming0v0/oreach/` 与 `commonTest/kotlin/io/github/chenming0v0/oreach/`。

Routes、AccountStore、EnginePort、主题与基线 SHA-256 相同。平台层、后端、core、原型、构建配置未写入。所有 shell 经 fastctx；无本机编译/Kotlin测试执行、Git写操作、代理派遣或联系。

## 测试交付与静态验证

原有34个 `@Test` 方法全部保留，新增17个，共51个。新增内容：

| 测试文件 | 数量 | 覆盖 |
|---|---:|---|
| `PeerTrustTest.kt` | 7 | 首次未记住；显式记住与重建 store 后真实 connect/listen payload；伪换 device_id 仍携带已选记录 pin；跨 profile/手动隔离；监听认证与错 pin；历史 profile/同 ID 消歧；24 KiB 与空邀请边界 |
| `PeerTrustFailureTest.kt` | 10 | 确认与重新认证后显式替换；重配对失败/取消保留旧 pin；取消后迟到握手；取消排队中的记住；缺字段/旧协议/错误 transport/非法公钥拒绝；已记住会话轮询变化；页面重建保留 Application 会话与 profile；损坏存储拒绝拨号；未认证监听响应拒绝记住；切换下次目标不串写 |

本机已完成：

1. 使用既有 tree-sitter Kotlin 解析器解析全部38个共享 Kotlin 文件：0个 ERROR/缺失节点。
2. 全部38个文件 UTF-8/LF、无 BOM、无尾随空白、末尾换行；共享范围 `git diff --check` 通过。
3. 比较基线中34个测试方法名称，无丢失；当前共51个。检查两个公开测试公钥的 base64url 编解码与32字节长度。
4. 13个变更路径全部符合任务白名单；核对 App 的实际 SecretStore 注入、完整设备选择回调和 profile 历史接线；受保护共享文件哈希不变。
5. 人工沿真实源码复核 connect/listen/status/remember、代际取消、重新配对和页面重建流程。

可重放静态检查与结果：

- `C:/Users/HEI/.fastctx/world/conversations/codex-bc1e2f81/scratch/validate50.py`
- `C:/Users/HEI/.fastctx/world/conversations/codex-bc1e2f81/scratch/validation50-results.json`
- 同目录 `baseline50.json` 记录初始共享文件哈希、行尾与原测试方法名。

## 主代理云端验收

1. 在 Oreach 运行 `bash ./gradlew --no-daemon --stacktrace :app:desktopTest` 或既有 `control2SharedCheck`；检查 JUnit XML 实际执行51例，保留 AccountLogoutTest 的3例及原线路/取消/延迟/多账号用例。
2. 实际双端邀请连接：首次核对公钥后选择记住；重新启动后从历史/收藏选定设备并连接、监听；验证真实 pin 被引擎接受。换身份时应报 identity_changed，失败/取消不修改旧信任，确认重新配对后才允许保存新身份。
3. Android 页面重建期间保持 Application 会话，恢复后显示原 profile 的认证设备；显式停止仍释放会话。沿现有平台任务验收 `identity-pkcs8` 身份恢复。
4. 原型47适配连接夹具时提供完整新响应字段；共享层会拒绝缺公钥或旧协议的模拟成功响应。本任务未修改或联系原型任务。
5. 检查390×844与1440×900的公钥展示、历史/收藏选择、同 ID 多 profile 消歧和重新配对弹层。实际类型检查、测试执行及视觉结果以云端记录为准。
