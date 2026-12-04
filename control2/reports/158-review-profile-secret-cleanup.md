# 任务158：Oreach profile 身份与 SecretStore 清理独立复审

复审日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标仓：`Chenova-Oreach` 的 `dev2`。

## 结论

静态复审确认身份自动优先级、有效 pin 覆盖、profile 密码隔离、按用户请求显示、Android/Windows 加密 SecretStore 接线，以及 `removeSelected()` 在撤销失败、pending 和取消后的尽力本地清理均与目标一致。发现 **1 项 P2：`logout()` 的本地 SecretStore 删除若中途失败，会跳过剩余密钥清理与身份失效，残留密码仍可从“我的”显式读取；若同时发生远端撤销失败，远端诊断也会被本地异常覆盖。**

此次只读审查没有运行 Gradle、Kotlin 或 commonTest。Python 静态核验及状态模型 23 项断言通过；这表示静态检查通过，包含下列发现，不代表 Kotlin/commonTest 执行通过。

## P2：logout 的本地删除失败会保留可展示密码

位置：

- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt:238-268`
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ServerProfiles.kt:91-96`
- `Chenova-Oreach/desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/DpapiSecretStore.kt:77-80`

`logout()` 在 `NonCancellable` 中调用 `repository.clearToken(profile)`，其实现按 token、password、expiry、login-time 顺序直接删除，未逐项捕获失败。Windows `DpapiSecretStore.delete()` 的 `Files.deleteIfExists()` 会把文件系统 I/O/访问异常向上抛出。若 token 删除成功、password 删除失败，后续 expiry/login-time 删除、`invalidate()` 和 `passwordDisplayRevision` 增加都会被跳过。外层 `act()` 只把最终异常映射为新 Notice，因此 `AccountState` 中原有效身份、pin 和 `storedProfileIds` 仍在；用户回到“我的”后仍可主动读取残留密码。若 Engine 撤销也失败，原 `remoteFailure` 没有进入结构化 `remoteCode`，本地删除异常会遮住远端诊断。

现有 `AccountLogoutTest` 覆盖 token 读取前取消、注销请求期间取消、远端晚到成功等路径，但其 `SecretStore.delete()` 只执行 map 删除，没有故障注入。删除失败注入目前只覆盖 `removeSelected()` 的测试。这个缺口由真实 Windows DPAPI 文件删除异常触发，不依赖 Kotlin 并发竞态。

建议让 logout 对 token、password、expiry、login-time 分别尽力删除；无论单键是否失败，都完成内存身份失效并递增显示 revision。若远端也失败，Notice 应同时保留本地和远端稳定诊断码；本地键未能删除时，消息应明确标注清理未完成。增加一条 `AccountLogoutTest` 单键删除失败回归，检查后续键仍被尝试、状态不再显示为有效登录、错误诊断未丢失，并确认失败键没有被报告为已清除。

## 身份状态矩阵

| 当前有效身份 | 自动显示 | 有效手动 pin | 密码读取来源 |
|---|---|---|---|
| 无身份，或只有已失效/未验证身份 | 未登录 | 失效 pin 被忽略 | 不读取 |
| 官方、自建、Tailscale 同时有效 | 官方 | 有效 pin 优先 | 只按最终展示身份读取 |
| 自建与 Tailscale 有效 | 自建 | 有效 pin 优先 | 自建 profile 的密码 key |
| 只有 Tailscale 有效 | 实际 Tailscale 身份名 | 有效 pin 优先 | 不读取服务器密码，返回 `NoPassword` |
| pin 指向已过期或失效身份 | 回退至当前最高优先级有效身份 | 不保留失效 pin | 只读取回退后的当前身份 |

`IdentitySource` 枚举顺序为 Official、SelfHosted、Tailscale；`IdentitySelection.displayed()` 先选有效 pin，否则按来源顺序和最近登录时间排序。`MineScreen` 在没有有效身份时显示“未登录”。对应 commonTest 包括 `IdentitySelectionTest.priorityIsOfficialThenSelfHostedThenTailscale`、`mostRecentLoginWinsWithinSource`、`manualPinExpiresAndDoesNotReturnAfterReauthentication`、`signedOutOrUnverifiedIdentityNeverAppearsAsLoggedIn` 和 `accountStateUsesPriorityAndValidManualOverrideForMineDisplay`。

## 密码生命周期与平台存储

- `ServerProfile` 的 token key 为 `profile-<id>`，密码 key 为 `profile-<id>-password`。登录响应先校验 access token、Bearer 类型、未来过期时间、用户名与 account ID，再写入 token、expiry、login-time 和密码。profile JSON 只序列化公开服务器配置；`AccountState`、`LoginIdentity` 和导航参数没有密码字段。
- `loadDisplayedPassword()` 只在 UI 明确请求时读取。它先校验显示 revision、身份 ID 和有效期；Tailscale 分支先返回无密码状态；服务器身份还需匹配同一 profile ID 与来源。回调前再次检查 revision 与身份。`PasswordDisplayResult.Saved.toString()` 返回脱敏文本。
- `MineScreen` 初始遮蔽密码。隐藏、身份/revision 改变及离开页面时取消读取并丢弃显示值；`PasswordVisibilityState.finishReveal()` 只接受仍在显示的同一身份。相关 commonTest 覆盖只读取当前置顶 profile、Tailscale 与 legacy token-only 状态、隐藏及身份变化后的迟到结果。测试只使用合成凭据字面量；断言失败时 JUnit 输出可能带出合成值，工作流虽会上载测试结果，但源码中未发现真实用户凭据进入测试夹具。本次没有生成 JUnit artifact。
- Android 实际注入 `KeystoreSecretStore`：使用 Android Keystore AES-GCM，存储 key 作为 GCM AAD，密文文件名由 key 的 SHA-256 派生，目录位于 no-backup 区域。Windows 桌面实际注入 `DpapiSecretStore`：使用当前用户 DPAPI，profile key 纳入 entropy，临时明文字节在使用后清零。
- 地址、指纹或证书改变时，`saveProfile()` 在有授权时先请求 Engine 撤销，再清除目标 profile 凭据并保存新配置；其他 profile 的 key 不受影响。若撤销失败，保存操作中止，旧地址/信任配置与旧凭据仍配对，没有把旧凭据转移到新端点。成功路径由 `AccountPasswordTest.changingTrustClearsOnlyThatProfilePassword` 与 `editingServerAddressClearsItsCredentialsAndPreservesOtherProfiles` 覆盖。

## 移除、撤销失败与取消路径

`removeSelected()` 使用 `CoroutineStart.UNDISPATCHED`，在 `retire(profile)` 周围分别捕获普通异常与 `CancellationException`，随后进入 `NonCancellable`。它逐项尝试 token、password、expiry、login-time、registration-paused key，继续尝试 pin、profile 配置和 selected 写入；再从内存身份、stored/paused 集合、controls 和 servers map 中只移除目标 profile。单键清理失败会保留失败键的本地 Notice；远端失败码放入 `remoteCode`，pending + 本地失败有独立提示。取消在本地清理和状态更新后重新抛出，`act()` 的 `finally` 将 `busy` 复位。清理中的 `stored()` 只用 `storageDispatcher` 替换 dispatcher 元素，不替换当前 `NonCancellable` Job，因此 dispatcher hop 不会把清理重新挂回已取消的页面作用域。

Kotlin `CoroutineStart.UNDISPATCHED` 文档说明：即使 parent 已取消，新 coroutine 仍会在当前线程开始并运行到第一个 suspension point；`withContext(NonCancellable)` 可让其从后续挂起点继续完成清理。`removeSelected()` 在 `retire()` 周围捕获首个挂起点处的取消，再进入不可取消清理，当前控制流满足该语义。任务146新增的 `cancellingImmediatelyAfterRemoveSelectedStillClearsLocalProfile` 在调用后立即取消 owner，Engine 请求已进入挂起点，断言密钥、置顶、配置、选择、内存状态均清理且 `busy=false`。该测试没有作为本机 commonTest 执行。

| 场景 | 当前源码行为 | commonTest 覆盖 |
|---|---|---|
| Engine `retire` 返回 timeout | 继续清理目标 profile，保留 timeout Notice | `AccountPasswordTest.failedRetireStillRemovesOnlyTheSelectedProfileAndKeepsStableNotice` |
| timeout 时 A/B controls 与 servers 均非空 | 只移除 B，保留 A 的完整快照与凭据 | `failedRetireRemovesOnlySelectedProfileFromPopulatedControlAndServerMaps` |
| password key 删除失败 | 继续尝试其他本地 key、pin、配置与选择；报告本地清理未完成 | `AccountRemovalNoticeTest` 的本地失败用例 |
| timeout + 本地删除失败 | `Notice.code=io`，`remoteCode=timeout`，两类状态都可见 | `remoteTimeoutAndPasswordDeleteFailureKeepBothStableCodes` |
| remote pending + 本地删除失败 | 同时说明本地未完整清理和远端处理中 | `pendingRemoteRevocationAndPasswordDeleteFailureRemainVisibleTogether` |
| 删除调用后立即取消 | 远端挂起被取消后进入不可取消清理，完成后传播取消 | `cancellingImmediatelyAfterRemoveSelectedStillClearsLocalProfile` |
| logout 取消与远端晚到结果 | 在不可取消区尝试 Engine 撤销及本地清理 | `AccountLogoutTest` 有三类取消 fixture；无 SecretStore 删除失败 fixture，见 P2 |

## 静态验证、工作树与 hosted 状态

- Oreach 分支 `dev2`，HEAD `7e098535ca24a7b35610494f42b936c0c611a193`；根仓分支 `dev2`，HEAD `533298ced50a94267721b7778c356dddde1c0189`。首轮状态快照记录 Oreach 95 个、根仓 184 个 dirty entries；最终快照为 Oreach 95、根仓 188。根仓快照差异包含本报告及期间出现的 `control2/reports/156-review-ornova-turn-gate.md`、`control2/reports/159-review-source-license-spdx.md`、`control2/tasks/160-media-license-catalog-crosscheck.md` 三个无关路径；本次复审没有写入这些路径。Oreach 的最终 `git status --short` 与首轮清单完全相同。完整首尾清单及差异保存在 `.local/control2-ci/review158/`；相关 commonMain/commonTest 改动均已存在于工作树，平台 SecretStore 文件未列为修改项。
- 根 `design-preview/shared-ui-contract.json` SHA-256 为 `3461d002354ef8ed366fe2acc9c2c1dbcd1a1db78a3a52074df594fe2d166c65`；`AccountStore.kt` 当前 SHA-256 为 `267c03bcbb699c7caa713eb0e9050a7391c3fb71520899e62f0d7f6b671fa979`，与合同对应项一致。`py design-preview/scripts/verify_contract.py` 返回 0：45 个 commonMain 文件、逐文件摘要、聚合摘要及 Tailnet/密码显隐合同全部一致；commonTest 不属于 preview 源合同。
- 复审 Python 检查器 23 项断言通过，包含身份矩阵、profile 密码读取、撤销失败/取消状态模型、平台存储绑定、行尾与合同 hash。输出状态为 `PASS_WITH_FINDINGS`，唯一 finding 是上文 logout P2。`git diff --check` 对限定 Oreach 源码路径返回 0；相关文件的 UTF-8、LF、无 BOM、无行尾空白检查见 `static_review.json`。
- `shared-ui-control2.yml` 的 `shared-ui` job 在 GitHub runner 执行 `:app:desktopTest` 并上传测试结果；工作流要求 `dev2` push、面向 `main2` 的 PR 或手动 dispatch。当前审查代码尚未进入新的提交 SHA，因此不能据旧 HEAD 上的 hosted run 验收这些工作树改动。commonTest/Gradle/Kotlin 均未执行；新 SHA 的 hosted job 仍待运行并确认成功。
- `CoroutineStart.UNDISPATCHED` 语义参考：[kotlinx.coroutines 官方 API 文档](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-start/-u-n-d-i-s-p-a-t-c-h-e-d/index.html)。根仓与 Oreach 范围内未找到额外 `AGENTS.md`。

## 复审边界

本次只新增本报告和 `.local/control2-ci/review158/**` 证据；没有修改 Oreach 产品源码、commonTest、任务单、preview 合同或 workflow。没有提交、推送、运行 Gradle/Kotlin/commonTest，也没有联系或派生代理。
