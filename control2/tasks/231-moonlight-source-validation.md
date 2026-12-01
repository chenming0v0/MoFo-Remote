# 231：让来源校验与打包支持未修改的 Moonlight vendored 源码

## 背景与范围
用户要求 Android/Windows 直接使用固定 Moonlight 原始源码，原文件逐字节不改，只写薄适配。任务225/226正在独占 .local/wt/and、win 下 engine/client/android/**、windows/** 和平台测试；不得修改这些文件，不联系代理。

你的工作树是 C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach，独占 tests/media/build/check_source_spdx.py、check_spdx_coverage.py、与这两个脚本相关的 Python 测试，以及必要的新共享来源校验模块/来源清单（放 scripts/media 下）。可以修改 scripts/media/package_sources.py 中仅涉及本任务来源装配的部分，但不可修改 native_dependencies.py、workflow、平台目录、UI。主代理正在其他构建接线处工作。

先读 control2/CLOUD-ONLY.md、HANDOFF-20261201.md第6节、225/226任务文件，读上述两个校验器、对应测试、来源锁/现有SOURCES文档。现有校验器强制每份engine文件前8行SPDX，并强制已要删除的AvcAccessUnit/CodecDecoder/CodecSelector存在，和原样vendored需求冲突。

## 方案要求
1. 在本任务文件追加具体方案后实施。对经过精确来源校验的上游vendor文件，保留上游许可文本，通过文件摘要+固定revision+对应LICENSE实体确认来源，而不是改上游头部或笼统跳过vendor目录。自有兼容层/胶水仍要求自己的SPDX，并保持原有GPL/AGPL角色。
2. 可只读参考正在编写的 .local/wt/and/engine/client/android/vendor/moonlight-android/manifest.json 和 .local/wt/win/engine/client/windows/sources.json；它们可能继续更新，不要依赖半成品造成脆弱耦合。如需独立的稳定核对清单，基于已验证上游归档和确切vendor相对路径生成清单放入你的独占脚本目录；在报告说明如何在最终集成时补齐。不修改平台代理的清单。
3. 固定上游在根 .temp/media-plan36，android b48494cb96bff23d8886c4775cc4f39a1075495d、qt a85f933ed0bcdefd47e70719a3b8d2f98b840897、common-c b618ef257573b49d779ed8bf47ff1f46deca7154，对应lock.json/tar.gz先核验。Windows额外h264bitstream来源如不在主归档，读取实际.gitmodules/gitlinks及代理sources记录核对，不编造来源。所有本机文件只通过fastctx读写。
4. 旧Android GPL文件集合应随新的真实适配源码角色调整，不能继续强制删除目标存在。原音频GPL角色保留。源码归档必须含新的vendor、兼容层、资源及真实依赖来源信息；既有package_sources已复制engine，确认无需重复大包。
5. 测试覆盖正常原始上游头可接受、文件字节变动拒绝、未登记vendor拒绝、自有代码SPDX规则仍生效、缺LICENSE拒绝。沿用现有临时Python fixture框架，不构造无意义测试。不运行应用或编译。

CLOUD-ONLY：禁止本机gradle/cmake/ninja/cargo/javac/adb/npm/任何编译、应用或媒体运行。仅Python文件/AST/hash/归档/临时夹具。不得推送或调用子代理，不改其他活动任务范围。完成后提交明确独占路径（英前缀+中文标题/详细正文），写报告 control2/reports/231-moonlight-source-validation.md，包括准确路径、SHA、检查结果、集成时需再核对的条目。用户已授权修改提交；主代理统一推送。

## 实施方案（231，2026-12-01）

1. 已读取 CLOUD-ONLY、第6节、225/226、两个校验器/fixture、package_sources、来源锁和平台来源文档。独占文件均为 UTF-8/LF，初始 `git diff --check` 通过；共享工作树已有 UI 改动，提交时只显式暂存本任务文件。
2. 在 scripts/media 新建共享 vendor 校验模块和稳定 JSON 清单。逐文件从已核验 tar.gz 读取原始字节生成 SHA-256，固定仓库/revision/归档 hash/上游路径/实际 vendor 路径和对应许可证；保留 Qt 内嵌 h264bitstream 的独立 LGPL-2.1-or-later 角色，common-c 按单独归档核对。清单不从平台代理记录中直接信任摘要。平台尚未集成时允许整个 vendor 平台树不存在，一旦出现就验证完整登记集合，拒绝变更、缺失、未登记文件及缺失/变更的许可证。
3. 两个 SPDX 校验器调用同一来源验证，仅对验证成功的精确 vendor 文件免除新增 SPDX 头要求。Android GPL 必须存在集合保留音频；新 MoonBridge 常量兼容层保持 GPL，其余独立胶水 AGPL。旧三个解码文件不再强制存在，但若仍存在仍按 GPL 检查。Windows native/compat 保持 GPL，并纳入无扩展名 Qt 兼容头。
4. 源码包沿用现有 engine、androidApp/src 和 scripts/media 复制逻辑，打包后再次校验已装配 vendor，生成来源账本并补充 SBOM 的 vendor 来源实体；避免再复制一套大归档。真实依赖信息随平台 SOURCES/manifest、既有依赖包及新来源清单收录，JCodec 完整来源实体的云端装配由主代理统一补齐并在报告列明。
5. 扩展既有临时 Python fixture，验证原始上游头通过、字节修改拒绝、未登记文件拒绝、LICENSE 缺失拒绝、胶水 SPDX 和 GPL/AGPL 角色仍严格；补充归档装配与来源元数据验证。通过 scratch 临时合并平台目录作静态检查，不改平台工作树。只运行 Python/AST/hash/归档检查及 git diff；完成后显式路径提交、写报告，不推送、不调用或联系代理。

### 方案补充：JCodec 对应源码

官方 Maven Central 可取得 0.2.5 的 sources.jar 与 POM；已核验内部 H264Utils/SeqParameterSet/VUIParameters 和 POM 版本。为完成实际依赖来源装配，在独占 scripts/media 新建依赖清单/装配模块，打包 Android vendor 时下载或复用 SHA-256 锁定的源码包、POM 和官方固定 commit 的 BSD 许可正文，并加入来源账本与 SBOM。Maven 0.2.5 未提供可确定的 Git revision，清单明确只以坐标/源码包摘要固定版本，许可正文的 Git revision 单独记录，不冒充源码 revision。该工作不改 native_dependencies.py 或来源总锁。

### JCodec 并行集成调整

共享工作树随后出现主代理维护的 `jcodec_sources.py`、来源总锁、catalog/NOTICE 及许可实体。主代理通过 Maven binary JAR 的构建记录定位 `05b2e96dc7970fff12b7226ed057d77c39b6b7ae`，记录混合许可 `BSD-2-Clause AND Apache-2.0`。因此撤下231临时新增的 JCodec 独立装配模块/清单/fixture（均仅本任务未提交文件），复用现有 fetch/package/collect_licenses 对总锁 package 的装配；不改主代理文件。前述“由主代理补齐”事项已由共享工作树中的实际变更覆盖，最终报告列出需保留并一同集成的文件及来源 SHA。
