# 任务139：133–138交付/许可/凭据/预览复审波次

## 目标

对本轮实现进行独立只读审查，重点检查：根发布collector/checker闭环与20角色精确资产；四仓归档安全/递归漏验；多语言SPDX扫描是否按真实来源许可角色判定；GPL补丁和上游来源锁一致；Coturn与scenario日志脱敏、动态密码hash gate无误；Oreach profile移除失败时本地清理；双平台预览合成凭据不泄漏。

## 必读与范围

根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`、四仓均 dev2。先读 127–138 tasks/reports 和相应本轮diff、Review129/130/131报告/fixture。查看最新GitHub branch SHA和Actions run；旧SHA明确标记旧基线。

只写本任务、`control2/reports/139-review-wave-133-138.md` 和 `.local/control2-ci/review139/`。不改源码、测试、workflow、Issue、其它仓或任何代理文件；不提交/推送，不联系或派生代理。

## 复核清单

1. 根 Python：运行 `test_delivery.py`、`test_verify_artifacts.py` 全回归；独立核对完整collector输出根只四组件、原始`_delivery`落根外；每组件杂项证据副本逐字节绑定原始证据；`verify_delivery`严格20角色/Release tag/run/ZIP/hash；`verify_artifacts`递归且不把本地自洽通过误称计划完整验证。测试计划外Release asset、checksum多项、嵌套文件/空目录、junction/Symlink逃逸、collector到两个checker全通过/额外内容失败。
2. Oreach SPDX：运行10项静态 fixture；核对所有SOURCE_ROOTS/FILES和3类许可来源角色，关注路径白名单是否可能漏扫新增源码目录/文件；lock patch集合与实际 patch 集精确，GPL/AGPL身份按来源锁，不因头标记即可绕过hash/来源检查。检查已暂存被忽略文件具体只含两个预期的task136脚本；不改变staging。
3. Task135来源追溯：核对4个patch头SPDX、source revision/component/license/target/hash、source archive含原上游许可正文和patch；补丁处理器跳过注释不改变应用源码。
4. Task137 secrecy：检查所有case的Coturn与cargo stdout原文只在private TemporaryDirectory；artifact先写placeholder，再脱敏、读回、替换并哈希；失败不落原文；最终gate从artifact字节提取candidate secret并匹配指纹。检查密码/指纹是否在results/log/runner CLI可能泄漏；生成正负临时fixture。
5. Task134 account cleanup：检查retire success/pending/timeout/cancel/SecretStore失败路径下profile数据实际残留与状态消息一致；other profiles隔离；timeout测试确实触发Engine撤销异常。
6. Task127 prototype：检查D019合成密码夹具只在内存，截图始终隐藏，关闭trace/错误截图范围合理，QA递归脱敏门禁包含所有实际artifact；避免真实密码、旧demo-password或合成secret写入源/证据。
7. 本机只跑Python/文件/hash/JSON/YAML/AST/纯mock。禁止本机Cargo/Rustfmt/Kotlin/Gradle/Node/Playwright/CMake/MSYS/Android/app/media/Sunshine/Moonlight/coturn/TURN network/driver/emulator。
8. 报告必须按P级、具体文件与行号、现实触发条件、可复现证据、影响和最小修复写。清楚列当前真实Release不存在、hosted runs旧SHA，不能将本地回归当hosted通过。

## 务实原则

只报真实会导致release漏资产、误绿、凭据泄漏、许可来源不明确或profile数据残留的可触发问题。不要重复已经关闭的 review125 算术证据问题，除非发现task126新探针本身有现实缺陷。

## 独立复审结果（2026-11-29）

- 本地 Python 回归：`test_delivery.py` 70/70、`test_verify_artifacts.py` 25/25、SPDX fixture 10/10、媒体来源集成 fixture 10/10 通过；Coturn 实际网络、Kotlin/commonTest、预览 Playwright 与平台构建均未运行。
- 发现两项需处理：`tests/media/build` 因通用 `build` 跳过规则被 SPDX 扫描器整体漏扫；远端撤销与本地密钥清理同时失败时，账号状态只暴露远端错误码，遮住本地存储错误码。
- 发现一项 P3 预览证据门禁缺口：失败路径上传 Playwright trace 不经过完成阶段的脱敏检查；Auth Key 场景使用默认失败 trace，临时 fixture 证明通用 `input` 值可通过当前扫描器。该值是无效域演示用 mock，不是真实 Tailscale 凭据；实际 trace 是否序列化输入值仍需 hosted artifact 核对。
- GitHub 当前 `dev2` SHA 与四仓本地 HEAD 一致，但本轮目标改动仍是未提交工作树差异。Release `v0.1.0-control2.1` 在四仓均返回 404；私人 `artifacts/` 四个组件目录为空，校验器按预期因无版本目录失败。
- 详细发现、复现、状态矩阵、run SHA 和证据清单见 `control2/reports/139-review-wave-133-138.md`。证据只写入 `.local/control2-ci/review139/`；未改源码、workflow、测试、Issue 或其他任务文件，未提交/推送/联系代理。
