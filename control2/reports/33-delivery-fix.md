# 33 — 交付校验修复报告

日期：2026-11-29。工作根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

四项审查问题已在根交付脚本中修复。纯 Python 3.12.10 回归 **48 项全部通过**；正常格式样本收集、独立验收均退出 0，原审查六个假阳性均被拒绝，原有八个拒绝场景继续被拒绝。真实发布须先完成本文列出的 CI 元信息和云端归档步骤，再填写真实审核计划。

**改动文件**

- `scripts/collect_release.py`：接收外部冻结计划，保存原始 API、日志、校验清单及 Actions ZIP，收集后立即执行独立验收。
- `scripts/verify_delivery.py`：基于同一外部审核计划，重新核对完整工作流、资产角色、原始证据、构建内容及 Actions → Release 字节关联。
- `scripts/delivery_policy.py`：共享固定发布策略、计划约束、归档检查和五种 build-info adapter，448 行。
- `scripts/test_delivery.py`：标准库回归，真实执行收集逻辑及验收 CLI，模拟 `gh` 外部边界，样本全部生成于指定 scratch。
- `control2/release-plan.schema.json`、`control2/release-plan.example.json`：固定结构及不可放行的占位示例。
- 本报告 `control2/reports/33-delivery-fix.md`。

仅修改上述范围；未修改子仓、真实 artifacts 或工作流，未执行 Git 写操作、本地编译或调用子代理。沿用原任务文件，将完成报告写入任务指定的 `control2/reports/33-delivery-fix.md`。开始修改前确认原两个根脚本均为 LF、没有既有脚本 diff，`git diff --check` 通过。

**四项问题对应修复**

| 审查问题 | 当前强制规则 |
|---|---|
| 必需 CI 集合可被调用者省略 | 代码固定四仓、七个 workflow path；计划必须精确覆盖，重复 run ID、错 path、非审核 SHA、非 main2、错误 attempt、失败/未完成 run 均拒绝。根仓 control2 同样强制保存原始 run 与日志。 |
| 源码归档冒充平台交付 | 固定四组件、18 个角色；每个角色必须有精确文件名、哈希、workflow、target、adapter。检查 APK/PE/ELF、服务 server+setup、Windows JVM/引擎/JAR、协议库/CLI、CF Worker/迁移以及各类源码必要成员。 |
| 旧产物/错误依赖被接受 | 外部计划冻结四仓审核 SHA、资产哈希、run ID/attempt、Actions artifact ID/原始 ZIP 哈希/成员路径。明确 adapter 校验 build-info；检查 Cargo.lock 和源码 Cargo.toml 的 Ornova 精确 rev。下载审核 run 的原始 artifact ZIP，并比较成员 SHA256 与 Release 上传资产。 |
| 丢失原始证据仍通过 | 强制保存并读取每个必需 run 的原始 JSON、非空日志、每仓 Release API/标签 commit API、原始 SHA256SUMS，以及每个关联 artifact 的 API JSON/ZIP。provenance 仅是计划摘要，不能替代原件。 |

计划文件本身必须与独立审核保存的 `--plan-sha256` 一致。两个 CLI 都必须传该参数；收集器不会自行批准计划或自动取当前 main2 顶端作为审核 SHA。历史发布只对冻结的审核 SHA 负责。示例 `approved=false`，SHA 为文字占位，run/artifact ID 为 0；单独把 approved 改为 true 仍会失败。

JSON Schema 供编辑器和审核工具使用。实际放行由 Python 标准库校验器执行相同固定集合及更严格的跨字段规则，不依赖 jsonschema 安装。回归核对了 schema 与代码中的仓库、工作流、角色、adapter、target 常量一致；本机未安装第三方 JSON Schema 引擎。

**固定工作流和资产角色**

| 仓库 | 必需 workflow path |
|---|---|
| `chenming0v0/MoFo-Remote` | `.github/workflows/control2.yml` |
| `chenming0v0/Chenova-Ornova` | `.github/workflows/protocol-control2.yml` |
| `chenming0v0/Chenova-Oreach` | `.github/workflows/engine-control2.yml`、`.github/workflows/android-control2.yml`、`.github/workflows/windows-control2.yml` |
| `chenming0v0/Chenova-Onexus` | `.github/workflows/cf-control2.yml`、`.github/workflows/rust-control2.yml` |

工作流 API 必须同时满足：准确 repository/path、审核 head_sha、`head_branch=main2`、`status=completed`、`conclusion=success`、冻结 run ID/attempt；event 为 push 或 workflow_dispatch。标签 API 的解析 commit 必须等于审核 SHA；Release 必须为该版本已发布的 prerelease。

| 组件 | 角色 | 关键内部检查 |
|---|---|---|
| Oreach-app | `apk`、`build-record` | APK Manifest/classes.dex/arm64 引擎 ELF；记录包内完整 dist、原始 SHA256SUMS、build-info、Cargo.lock，以及与单独 APK 相同的字节。 |
| Oreach-exe | `setup`、`portable`、`source`、`native-source`、`build-record` | 安装器 PE；便携包 x64 启动器/JVM/唯一引擎 DLL/JAR；源码锁定 rev；记录包内四个发布文件须与单独发布资产相同。 |
| Onexus | `linux`、`windows`、`cf`、`openapi`、`linux-source`、`windows-source`、`cf-source` | Linux/Windows 的 server+setup、ELF/PE、Linux 执行位、webui/openapi；服务 build-info 绑定对应源码包名和哈希；CF 内 Worker/迁移/配置/锁及同字节 OpenAPI/CF 源码。 |
| Ornova | `linux`、`windows`、`android`、`source` | 三平台 rlib/静态库/CLI、正确 ELF/PE 架构、build-info/Cargo.lock/原始 SHA256SUMS；同字节源码归档，源码含 spec、实现、vendor、vendor 配置。 |

所有带 adapter 的目录包内部 `SHA256SUMS` 必须精确覆盖其全部普通文件（清单自身除外）。`content_root` 是明确的包内目录前缀，只负责去除包装目录；不能用于省略同一包内其他普通文件。ZIP/tar.gz 逐成员读取校验，拒绝重复成员、不安全路径和非普通 tar 成员，不解压到工作区。

**构建信息 adapter 与主代理待补 CI 步骤**

各 adapter 的 version 均为不带 v 的版本号；commit 必须是本仓审核 SHA；run_attempt 必须等于计划指定的运行次数。字段不得由收集器从 provenance 反填。

| adapter | 使用的现有字段 | CI 必须补齐/满足 |
|---|---|---|
| `oreach-android-v1` | `version/source_sha/event_sha/abi/variant/run_url/run_attempt/ornova_source` | source_sha 与 event_sha 均为审核 SHA；abi=arm64-v8a、variant=release；精确 Ornova rev；记录包保留 Cargo.lock 和正式 APK。现有 record-build 字段形状可直接使用。 |
| `oreach-windows-v1` | `version/commit/platform/runUrl/ornovaSource` | 在 windows-verify 的 build-info 加 `run_attempt=GITHUB_RUN_ATTEMPT`；platform=windows-x64；源码 ZIP 必须含最终已审核的 engine/Cargo.lock，Cargo.toml 已锁定 rev。 |
| `onexus-rust-v1` | `version/commit/target/cargo_lock_sha256/source_archive/source_archive_sha256/protocol_dependency` | 在 verify_server 的 build-info 加 `run_url`、`run_attempt`；target 为准确 Rust triple；protocol_dependency 的唯一 ornova.source 与锁文件都指向审核 rev。 |
| `onexus-cf-v1` | `version/commit/run_url` | 在 CF BUILD-INFO 加 `target=cloudflare-workers`、`run_attempt`；补字段后由 CI 生成完整原始 SHA256SUMS。 |
| `ornova-v1` | `version/commit/target/run_id/run_attempt/cargo_lock_sha256` | 现有元信息字段可用；源码归档需改为三平台共用一个规范字节版本，详见下文。 |

主代理应在各子仓云端流程完成以下集成，本任务未改子仓：

1. 在发布构建前将 Oreach/Onexus 的 Ornova Cargo.toml 改为审核 `rev`，将对应云端 Cargo.lock 审核回填。确保四仓审核计划记录的是最终 main2 合并提交。
2. 完成上表元信息字段，然后运行原有平台校验与原始 SHA256SUMS 生成步骤。新增外层包时保留这些原始内部清单，不要本地重新计算后替代它们。
3. Android 将完整 arm64 release dist 压成 `oreach-android-dist.zip`；Windows 将完整 dist 压成 `oreach-windows-dist.zip`。外层文件写到 dist 之外，防止递归包含自己。示例中的 content_root 为空，表示 zip 根部直接是 dist 内容。
4. CF 将完整 `onexus-cf-control2` 目录内容压成 `onexus-cf-dist.tar.gz`；示例以目录内容为根。单独发布的 openapi.yaml、corresponding-source.tar.gz 必须与包内文件逐字节相同。
5. Ornova 对三个已有 `dist/ornova-<version>-<target>/` 分别建立 `ornova-linux-dist.tar.gz`、`ornova-windows-dist.zip`、`ornova-android-dist.tar.gz`，保留内部目标目录名和原始 SHA256SUMS。三平台构建前由共享 job 生成一次规范源码/vendor tar.gz，三个平台使用同一份文件，最终也发布这份源码包。现有各平台分别创建 gzip 源码包会因 gzip/tar 时间、权限或平台 vendor 内容不同产生不同字节；不能把其中任意一份当作另外两份的相同源码资产。
6. Onexus Rust 当前平台归档已包含完整 stage 与原始 SHA256SUMS，可沿用；Linux/Windows 对应源码文件分别作为两个强制角色发布，避免误把一个目标的来源记录用于另一个目标。
7. **所有外层包和单独发布资产必须在各自构建 run 内生成，并在同一 run 通过 upload-artifact 上传。** 推荐独立 `release-upload/` 目录保存最终发布文件，upload-artifact 上传此目录；原始 dist 证据 artifact 可以继续保留。不要只在后续 Release 发布任务生成外层包，否则审核构建 run 的 artifact 内找不到该字节文件。
8. 从上述成功 run 的 artifact 下载最终发布文件，逐仓合并生成 `release-SHA256SUMS`，上传为 Release 资产。冻结每个最终资产哈希、云端原始清单哈希、准确 artifact ID/name、原始 API ZIP 下载的 SHA256 和 ZIP 内 member 路径；该 ZIP 哈希是 `/actions/artifacts/<id>/zip` 返回的原始字节哈希，不是重新压缩下载目录的哈希。
9. 必须等七个必需工作流整体成功，审核计划再填 `approved=true`。审核者独立保存计划文件 SHA256；后续收集和离线验收使用这一固定值。

示例中的外层文件名是建议约定，可在审核计划中改为实际精确文件名。固定角色、workflow、adapter、target 不能删除或更换。相同仓库内所有资产文件名必须唯一。同一个 artifact ID 若供多个角色共用，name、archive_sha256 和所属 workflow 必须一致。不同原始 artifact 有不同 member 前缀时，在计划里填写真实 ZIP 成员路径。

**新调用方式**

要求 Python 3.11+；收集要求已授权读取仓库的 gh CLI，验收完全离线。下面命令中的 `REVIEWED_PLAN_SHA256` 是审核者保存的真实值，示例文件不能直接用于发布。

```bash
python -B 'C:/Users/HEI/Desktop/MoFo-Remote(2)/scripts/collect_release.py' \
  'C:/path/to/reviewed-release-plan.json' \
  'C:/path/to/new-empty-delivery' \
  --plan-sha256 REVIEWED_PLAN_SHA256

python -B 'C:/Users/HEI/Desktop/MoFo-Remote(2)/scripts/verify_delivery.py' \
  'C:/path/to/reviewed-release-plan.json' \
  'C:/path/to/new-empty-delivery' \
  --plan-sha256 REVIEWED_PLAN_SHA256
```

收集输出目录必须为空，失败留下的证据不覆盖；重试使用新目录。原接口 `verify_delivery.py ROOT VERSION` 已由以上计划入口取代。任何收集或验收失败均退出 1，关键约束使用显式异常，不受 `python -O` 关闭 assert 影响。

输出结构：

```text
DELIVERY/
  _delivery/<version>/
    release-plan.json
    root/runs/<id>/run.json + build.log
    oreach|onexus|ornova/
      runs/<id>/run.json + build.log
      release.json
      tag.json
      checksums/<原始云端清单名>
      artifacts/<id>.json + <id>.zip
  <component>/<version>/
    <审核计划中的精确资产>
    SHA256SUMS
    杂项/构建记录/provenance.json
    杂项/交付报告.md
```

移动交付时必须保留 `_delivery/<version>` 中的共享原始证据。每个版本组件的 provenance 含计划哈希和对应资产/run 绑定；验收从外部审核计划和共享原件重新核对，不信任 provenance 自报成功。

**执行过的纯 Python 回归**

```bash
python -B 'C:/Users/HEI/Desktop/MoFo-Remote(2)/scripts/test_delivery.py' \
  --scratch 'C:/Users/HEI/.fastctx/world/conversations/codex-bbeabd59/scratch'
```

最终输出：

```text
Ran 48 tests in 3.606s
OK
```

正常样本通过四组件 18 个产物，七个工作流 API 都实际经过模拟 gh 边界；随后独立 Python 子进程执行验收 CLI，普通模式和 `-O` 模式均通过。样本为 Python 构造的 ZIP/tar/PE/ELF 格式数据，测试的是脚本判定逻辑。

原审查六个假阳性另保存了可复核样本与实际输出：

| 场景 | 收集退出码 | 独立验收退出码 | 当前拒绝依据 |
|---|---:|---:|---|
| valid_format_fixture（正常对照） | 0 | 0 | 18 个产物、7 个 workflow 完整通过 |
| partial_ci_omitted_from_manifest | 1 | 1 | 必需 engine workflow 缺失 |
| required_assets_omitted_from_manifest | 1 | 1 | 必需资产角色集合不完整 |
| old_payload_new_tag_and_run | 1 | 1 | build-info commit/run 与审核计划不符 |
| cross_repo_dependency_mismatch | 1 | 1 | Ornova 依赖未锁定审核 rev |
| old_tag_and_run_consistent | 1 | 1 | 自洽旧 run 不等于审核 SHA |
| missing_original_evidence | 0 | 1 | 收集完成后删除原始证据，离线验收失败 |

原有八个拒绝场景均保留：缺组件、缺清单文件、下载后同长度篡改、错误本地 checksum、错误 GitHub digest、标签/run 不同、已列 CI 失败、原始云端 checksum 缺条目。另覆盖 18 个角色逐一遗漏、来源 ZIP 字节变化、Release/Actions 成员不一致、错误 artifact run、错误 workflow/重复 run、根仓门禁缺失、错 branch、旧版本/target/attempt、源码 branch 依赖、各类原始证据缺失、空日志、伪造 provenance、计划哈希变化、占位示例拒绝和 Schema 常量一致性。

测试完整日志：[test-delivery.log](C:/Users/HEI/.fastctx/world/conversations/codex-bbeabd59/scratch/test-delivery.log)。

保留的七场景样本和逐项输出：[results.json](C:/Users/HEI/.fastctx/world/conversations/codex-bbeabd59/scratch/delivery-regression/results.json)，各场景目录位于同级 `delivery-regression/`；含正常样本的审核计划、原始模拟 API/Actions ZIP、完整交付目录。样本 ID/SHA 仅存在测试代码和 scratch，未填入正式计划示例。

四个 Python 文件 AST 解析通过；修改文件采用 UTF-8/LF，`git diff --check` 通过。收集/验收 `--help` 与新参数一致。实际 GitHub Release 下载及云端 CI 打包尚需主代理按上文完成后验收；本次结果为根脚本修复及纯 Python 回归完成。
