# 任务 127：双平台原型同步密码显隐

日期：2026-11-29。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；根仓与 Oreach 均在 `dev2`。

## 结果

根仓 `design-preview` 已同步任务123的账号密码状态和安全交互。Android、Windows 两个视口复用 Oreach `commonMain` 的正式 UI 与状态：登录身份默认隐藏密码，用户显式查看后可以隐藏并清空；官方与自建 profile 的合成凭据相互隔离；legacy token-only 显示“密码未保存，可重新登录保存”；Tailscale 只显示身份名及无密码状态。

原型只在 `password-visibility` 场景的每视口内存 `SecretStore` 放入合成凭据。登录与显隐测试的值由源码片段运行时组合，不以完整字符串留在源码。DTO 按现有边界把密码字段替换为 `[redacted]`；交互日志只记输入长度和遮蔽状态。显示密码或提交测试凭据的用例关闭 Playwright 自动 trace 与失败截图；手动截图只在隐藏态采集，截图入口先检查应用可访问文本，发现合成凭据即拒绝保存。

## 源码合同

根仓基线 HEAD 为 `533298ced50a94267721b7778c356dddde1c0189`；Oreach HEAD 为 `7e098535ca24a7b35610494f42b936c0c611a193`。这两个 SHA 是当前 checkout 的 HEAD；Oreach `commonMain` 另有本轮及其他授权工作留下的未提交变化，因此这次合同按实际工作树字节生成，不能将上述 HEAD 误作包含新 UI 的集成提交。

当前 `app/src/commonMain` 共45个文件，原预览合同有43项。先逐项与报告123的源码清单及每个实际文件 SHA 比对，7个差异恰为报告123列出的 5 个修改文件和 2 个新增文件：

- `domain/AccountState.kt`
- `domain/AccountStore.kt`
- `domain/PasswordDisplayResult.kt`（新增）
- `domain/ServerProfiles.kt`
- `ui/AccountScreen.kt`
- `ui/MineScreen.kt`
- `ui/PasswordVisibilityState.kt`（新增）

`shared-ui-contract.json` 现在完整记录45项路径及 SHA-256；`verify_contract.py` 同时要求文件集合、逐项摘要、聚合摘要和密码显隐安全锚点全部精确匹配。与根仓 `preflight.py` 相同算法的 45 份 Kotlin 聚合 SHA-256 为：

`cccec2a28e7e31aec790e7f1d2ea1899d235669a03ec3836180f5e93cc1c8a44`

Tailnet 原接口合同继续完整校验，`common_main_files` 已同步为45。README 加入 `password-visibility` 演示场景，说明默认隐藏和 profile 隔离。

## QA 与脱敏门禁

双平台现有账号场景覆盖官方和自建身份默认隐藏、显式显示后隐藏、换 profile 不显示另一账号的凭据、legacy token-only 状态及登录后显隐；Tailscale-only 场景断言无密码凭据说明且没有“显示密码”按钮。测试组与截图数量不变：41组交互、40组 Canvas 应用交互、8项几何回归、Windows 与 Android 每平台57张必需截图。

`verify_qa.py` 继续检查 DTO 的凭据字段脱敏，并递归检查 QA 结果、交互记录、运行摘要、ARIA/截图侧车、trace、Playwright 报告、BUILD-INFO、visual QA ZIP、预览 ZIP 和其中嵌套的 sources ZIP。发现旧通用测试凭据或任一合成测试凭据的完整明文时拒绝打包；trace 与 JSONL/JSON 中的敏感字段也按键名校验 `[redacted]`。`package_preview.py finish` 在构建最终交付 ZIP 后执行该递归检查。

## 静态检查

- `python -B scripts/preflight.py`：通过；检查 Gradle wrapper 校验值、合同、源码路径与45份 Kotlin 聚合摘要，没有启动 Gradle。
- `python -B scripts/verify_contract.py`：通过，45/45 文件合同、Tailnet 合同和凭据安全源码锚点一致。
- `verify_contract.py`、`verify_qa.py`、`package_preview.py` 的 Python AST：3/3 通过；合同 JSON 可解析。
- 脱敏门禁夹具：安全证据通过；7种泄漏样例（trace、嵌套交付 ZIP、截图元数据、DTO、运行摘要、BUILD-INFO 与旧测试凭据）均被拒绝。
- 必需截图 manifest：57项；交互/Canvas 门禁保持41/40；几何 fixture 4项加4项独立回归，共8项（fixture 循环对应一个测试调用点）。
- 修改范围内 `git diff --check`、UTF-8/LF、无 BOM/CR、尾随空白及末尾换行检查通过。源码检索未发现旧测试凭据或完整合成口令字面值。

按任务限制没有运行 Node、浏览器、Wasm、Gradle、Playwright、应用、媒体、Sunshine/Moonlight、模拟器或驱动。当前环境没有可用的 JavaScript AST parser，因此对改动的 JS 文件做了源码级静态复核，没有声称 JS AST 或运行时验证通过。

## Hosted 验收

当前工作树没有包含上述 Oreach 字节的已提交集成 SHA；根仓 gitlink 也仍指向先前的 Oreach 提交。任务明确禁止提交和推送，因此本报告不触发旧提交 workflow，也不把历史 run 当作这次验收。完成集成并提交新 root/Oreach SHA 后，由 GitHub-hosted `prototype-control2.yml` 验证 clean-source 合同、Wasm 编译、41/40 交互、8项几何回归、两平台各57张截图、最终 ZIP 递归脱敏检查及 SHA256SUMS。该 SHA 的真实预览编译和截图仍待 hosted workflow。

本任务只修改根仓 `design-preview/**`、`control2/tasks/127-prototype-sync-password-ui-123.md` 和本报告；没有写入 Oreach/其他子仓、workflow、根发布脚本，没有提交、推送、派生或联系代理。
