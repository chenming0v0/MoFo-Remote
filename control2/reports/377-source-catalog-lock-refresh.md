# 377：Sunshine integration2 源码清单绑定刷新

## 实施前记录

- 独占 owner：本会话 `codex-9a8e6a24`。不派生或联系其他代理。
- 已全文读取任务377、`control2/CLOUD-ONLY.md`、任务376及报告360；已阅读实际来源锁、catalog、来源锁加载器、许可收集器、归档生成与验证器、相关 integration/JCodec 回归以及 source-license workflow。
- 父仓 `R = C:/Users/HEI/Desktop/MoFo-Remote(2)`；Oreach `O = R/Chenova-Oreach`；原型 `P = C:/Users/HEI/Desktop/MoFo-Remote(3)` 只读。
- 固定基线 `470f56317c82d790f476f22bc39d4c91a5740a08`；实施工作树 `W = R/.temp/agent-worktrees/oreach-377-source-catalog`，分支 `codex/source-catalog-integration2`。按此 SHA 建树，不跟随主任务后续整合。
- scratch `T = C:/Users/HEI/.fastctx/world/conversations/codex-9a8e6a24/scratch`。
- 初读 O 位于指定基线，工作区和暂存区干净；`git diff --check` 通过。catalog、来源锁、相关 Python 文件 index/worktree 均为 LF。上游许可由 `.gitattributes` 的 `-text` 保留原字节，不能全量规范化原文行尾。
- 已读取 GitHub push run `46747375799` 与 PR run `46747391000` 的状态和失败日志，两者 head 均为上述基线。source-license 在 integration 回归得到3个 failure、1个 error；后续来源抓取、完整归档和下游 job 均跳过。
- 旧 catalog 绑定 `995beb85718def57e00c4470661a41dce79e596988580513337387caf18e0f09`，当前来源锁为 `dcad7478ea3a4b297338b2728e8d9efa3ce83a9bbdcb36a98ebcad6a7ee754c4`。当前受控补丁摘要为 `92a42f21b6e83b5b552e68c6c1fe3f3c95ed2bc1e5b7a1d5305a3f94ba39c6ea`；后续用实际文件和 Git 历史复核所有差异。

## 方案

1. 建立指定独立工作树，记录干净基线、精确 LF 状态与受保护文件摘要。通过 Git 历史定位旧 catalog 对应来源锁，逐字段比较新旧锁；核对所有 package patch 与 integration 文件的实际 hash，确认上游 revision、归档摘要、许可路径与原文是否有真实变化。
2. 在 scratch 编写临时 Python 验证脚本，以显式 unittest suite 复现云端实际失败的四项纯文件测试；只运行文件/归档/hash/mock 逻辑，不伪造 GitHub runner 环境，不调用媒体、构建或完整 fetch/package 入口。
3. 复用 `provenance.collect_licenses` 与 `source_lock.dump/load_lock`，从锁定包集合和现存许可原文重生成完整 index，再按 catalog 的 source_subdir 路径规则生成完整 catalog。逐项比较36个包、78份材料及20份 NVIDIA 许可头，并校验受控17文件补丁摘要链。若实际仅锁摘要变化，则只提交该精确生成差异。
4. 在两个独立 scratch 目录重生成，核对 catalog/index 字节可重复性、许可副本原字节和 patch/integration hash；保留并执行所有相关现有负例，覆盖包、元数据、路径、文件hash、锁hash、catalog/index同步漂移与独立来源、缺失材料及 JCodec。
5. 复核最终写集、Git diff、LF 与保护路径；仅对明确授权的实际修改路径执行 `git add` 和 `git commit --only`。提交采用英文前缀、简洁专业中文标题及详细中文正文。
6. 回填本报告的完整 SHA、修改文件、真实失败原因、执行数/负例/证据路径及云端待验项目；交给主任务复审整合。

## 写集与执行边界

- 当前计划的 Oreach 精确写集：`W/licenses/media/catalog.json`。
- 只有发现真实生成缺口时，才扩展至任务授权的清单专属生成器或回归；修改前先在本报告补记依据和路径。已有回归已经命中本次错误，暂不增加重复测试或泛化框架。
- 父仓仅写本报告；临时脚本、日志和生成副本均放 T。
- upstream lock、补丁、生产源码、workflow、ABI、上游许可原文和其他任务写集保持只读。
- 本机仅编辑、Git/GitHub读取和 Python 文件/归档/hash/静态 mock；不运行 Cargo/rustfmt/Node/npm/Gradle/Java/FFmpeg/ADB/应用/浏览器/媒体。不 push、dispatch、cancel，不 clean/reset --hard/rm -rf。

## 实际失败原因

已读取并保存 [push 46747375799](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46747375799) 与 [PR 46747391000](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46747391000) 的原始失败日志。两次均在 `470f56317c82d790f476f22bc39d4c91a5740a08` 的 source-license 静态回归中得到3个 failure、1个 error；本次在修改前精确复现这四项。

Git 历史确认 catalog 最后更新于 `293a4b5d2aacd1b344ce406af4d0f73a53dcd483`，其中锁原字节 SHA 正是旧值 `995beb85718def57e00c4470661a41dce79e596988580513337387caf18e0f09`。360 实现经 `44f805e709044862946a5b9961a83d9729e3c729` 整合后，来源锁有且只有以下五处摘要变化：

| 来源锁位置 | 当前摘要 |
|---|---|
| Sunshine `patch_series[1].sha256` | `92a42f21b6e83b5b552e68c6c1fe3f3c95ed2bc1e5b7a1d5305a3f94ba39c6ea` |
| `integration_files` 的 `apply_patch.py` | `1e63783b6d309fab17b89de7089f8062bb6bfd0d32b9502092a30a0014374a76` |
| `integration_files` 的 `patch-hashes.json` | `521004996cf661ae3a9ecaaf0bebfd41a93d49b782e26868ab9be4862e0a979c` |
| `integration_files` 的 `stage.py` | `608787233220df496b8edcf121037c32045f864a9f8a25a06a3318e2c319fea9` |
| `integration_files` 的受控 host 补丁 | `92a42f21b6e83b5b552e68c6c1fe3f3c95ed2bc1e5b7a1d5305a3f94ba39c6ea` |

全部上游 revision、归档 URL/摘要、许可元数据和许可文件集合保持一致。新来源锁 SHA 已变为 `dcad7478ea3a4b297338b2728e8d9efa3ce83a9bbdcb36a98ebcad6a7ee754c4`，catalog 未随之刷新，故正例在锁绑定处失败；两项带错误文本断言的负例也被旧锁提前拦截，没有走到原本应验证的许可 SHA/独立来源分支。

四项实际失败均来自 `tests/media/build/test_integration.py::IntegrationTests`：

- `test_source_archive_contains_locked_patches_and_gpl_text`：归档正例报 catalog 未绑定当前来源锁。
- `test_source_archive_rejects_catalog_and_index_drift_from_verified_source`：预期“已验证来源”，实际提前报锁绑定错误。
- `test_source_archive_rejects_catalog_bytes_drift_with_recomputed_sha`：预期“SHA-256”，实际提前报锁绑定错误。
- `test_source_catalog_matches_current_lock`：新旧锁摘要不同。

## 生成结果与精确修改

在 T 的两个独立目录执行现有 `provenance.collect_licenses`，以当前 `load_lock()` 和现存上游许可原字节生成完整 `licenses/index.json`；再将 index 的 package ID 路径映射为 catalog 的 `source_subdir` 路径，使用现有 `source_lock.dump` 序列化完整 catalog。目录为 `377-generation-1/` 与 `377-generation-2/`，未修改生成器或断言。

- 两次 catalog 与 index 分别逐字节一致；36个包、78份许可材料（含20份 NVIDIA 原始许可头）的包元数据、路径、摘要与基线 catalog 完全一致。
- 每份 collector 输出许可副本与输入原文字节一致。最终 catalog 的唯一语义及文本差异为 `lock_sha256`，Git 为1行新增、1行删除。
- catalog 文件 SHA：`c1336e73cac361f473e161889785cf578580552cb93060a991c311efdfd85a92`。
- 生成的 index 文件 SHA：`628ca5ccf6ee7b2f26fc7001f74275db1a7bbc7d3225f9003514a8ec4bcd4ffd`。index 属于打包时产物，副本保留于 T；仓库不新增重复索引。
- 全部3条 package patch 与16条 integration file 的实际字节摘要均匹配当前锁。受控补丁的17个路径与 `patch-hashes.json` 精确一致。
- 只读核验既有 Sunshine 原归档 SHA 为 `c87d9ef6bf52c0948b510beed3db379d2dad7f3fcea1a4218b4b40079dfd66bb`；原归档两份许可字节与 catalog 材料一致，17条 before 摘要全部对应原包字节或新增文件的空内容。补丁应用已由360验证，本次聚焦清单绑定，不重复执行构建或媒体。

最终 Oreach 写集仅 `licenses/media/catalog.json`。受控补丁、来源锁和原文材料本来已一致，无需改动。已有回归完整捕获本次漏同步，因此不添加重复测试或新的生成框架。

## 本机验证

验证入口为 `T/377-catalog-check.py`，显式导入并选择纯文件 unittest；未设置 `GITHUB_ACTIONS=true`，测试期间禁止子进程与网络连接，临时目录固定在 T。

| 项目 | 结果 |
|---|---|
| 修改前实际失败集合 | 4项执行，精确复现3个 failure、1个 error |
| 修改后 integration 来源许可相关集合 | 10/10通过，包含全部四项真实失败及相关catalog/归档/补丁门槛 |
| JCodec 来源、归档和混合许可回归 | 7/7通过 |
| 合计 | 17/17通过，0失败、0错误、0跳过 |
| 既有负例 | 36个命名 subTest 全部通过；此外的字节漂移、同步重哈希和 JCodec 负例均执行通过 |
| JCodec 静态元数据入口 | `python -B scripts/media/jcodec_sources.py --output T/377-jcodec-metadata.json`，metadata=passed |
| 完整生成可重复性 | 两份catalog及两份index分别字节相同，78份原文字节保持 |
| 写集与保护路径 | 对全部1212个Git跟踪路径比较快照，只有catalog改变，其余1211个路径保持；无新增未跟踪文件 |
| 行尾及diff | catalog为UTF-8、LF、无BOM/CR/行尾空白；`git diff --check`通过 |

保留的负例包括错误许可/revision/锁摘要、缺失/额外/重复包、漏文件/跨包/重复/非规范路径、错误文件摘要、材料缺失、补丁/来源/许可绑定漂移、catalog单独重哈希、catalog和index同步重哈希但与独立来源不符，以及JCodec许可正文与声明缺失或重哈希。

scratch 命令顺序：

```text
python -B T/377-catalog-check.py baseline
python -B T/377-catalog-check.py generate
python -B T/377-catalog-check.py verify
python -B W/scripts/media/jcodec_sources.py --output T/377-jcodec-metadata.json
```

`baseline` 要求干净的指定基线；`generate` 要求两个输出目录不存在，以防混入旧产物。T/W 的绝对路径见实施前记录。

主要证据文件：`377-cloud-push.json`、`377-cloud-pr.json`、`377-cloud-push-failed.txt`、`377-cloud-pr-failed.txt`、`377-baseline-files.json`、`377-lock-diff.json`、`377-baseline-tests.{txt,json}`、`377-generation-evidence.json`、`377-after-tests.{txt,json}`、`377-final-check.json`、`377-jcodec-metadata.json`。

## 提交与交付

- 完整提交 SHA：`fb4663204a3daba05efb795cc21d0aa60d89dbc3`。
- 标题：`fix: 同步 integration2 源码清单绑定`；提交包含详细专业中文正文。
- 分支：`codex/source-catalog-integration2`；父提交：`470f56317c82d790f476f22bc39d4c91a5740a08`。
- 工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-377-source-catalog`。
- 修改文件：`licenses/media/catalog.json:2`；共1个文件、1行新增、1行删除。
- 使用明确路径 `git add -- licenses/media/catalog.json` 与 `git commit --only -F T/377-commit-message.txt -- licenses/media/catalog.json`；提交后确认父提交、分支、精确写集及Git对象中的catalog字节，工作区和暂存区干净。
- 提交后证据：`T/377-final-commit.json`。父仓仅写本报告，由主任务收录；Oreach提交留在独立工作树供复审整合。

交付状态：授权范围修复、相关Python文件验证、限定提交及完整报告均已完成。没有派生或联系其他代理；没有推送或触发云端运行。

## 云端待验

交由主任务复审并整合本提交，在整合后的实际候选 SHA 上由现有 `media-source-control2.yml` 执行 source-license：全部静态回归、`fetch_sources.py --verify --locked`、`package_sources.py --zstd` 及源码/许可资产上传。核对 BUILD-INFO 的候选 SHA/run/attempt/锁摘要，并确认 catalog、index、上游原文和补丁仍一致。若主任务后续又改变来源锁，须再次按新锁完整生成清单。

本机17项结果是文件/归档夹具验证；新候选 SHA 的云端完整来源归档和下游 Windows/协议运行仍待主任务触发。原失败 run 的这些步骤均被跳过。本次没有 push、dispatch、cancel，也没有执行应用编译或媒体程序。
