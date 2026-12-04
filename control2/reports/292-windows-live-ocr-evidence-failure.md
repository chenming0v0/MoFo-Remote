# 292：Windows 实时 OCR 失败与证据封存修复

## 基线与执行方案（源文件编辑前记录）

- Oreach 仓库：`chenming0v0/Chenova-Oreach`，真实根目录 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`；仓库未配置 `CODEOWNERS`。父目录中的多仓工作区有辰林现存改动，本任务源文件只在独立 Oreach worktree 操作。
- 本地 `dev` 精确 HEAD：`5de3ddbfe104904f236e14eec0771c2c59b6a52d`。任务分支 `codex/oreach-windows-live-ocr-evidence` 已在 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-292-windows-live-ocr` 从该 HEAD 建立；worktree 初始干净。
- 失败云端来源：run `46690853822`、attempt `1`、source SHA `d3fcf573ca8416e44eca09e63795bf5c091f6446`；GitHub API 确认 run 最终 failure。interactive job `142822418713` 结论 failure。待下载并检查的唯一目标 artifact 是 `media-interactive-evidence-46690853822-1`、ID `15514839560`、报告 digest `sha256:8435eea9e6d70fbf5b95bd373513f81c487e94c3038e548e75dcc3b1df5d3065`。
- 当前 HEAD 与 `d3fcf57` 下 `tests/media/windows-client/run_live_cloud.py` 的 Git blob 均为 `df26bc9832d49afd2cfe0ba7b9156fb2564f6ec3`；`.github/workflows/media-control2.yml` 均为 `afd3efb9657daadade479d8c6006cd143d9b11be`。两目标路径在 Oreach worktree 中由 Git 跟踪，未发现仓库 `CODEOWNERS`。
- `.gitattributes` 对两目标声明 LF；实际字节计数为 runner `LF=213, CRLF=0, bare_CR=0`，workflow `LF=1428, CRLF=0, bare_CR=0`。编辑和提交前将复查行尾与 diff。
- 本记录是步骤 1 的方案和基线；此时尚未修改 Oreach 源码。

### 修改方案

1. 只下载上列同 run、同 attempt 的交互 artifact；核对 run SHA、artifact ID/digest、内部 SHA 清单，并查看脱敏后的 live evidence、截图和现有 OCR 日志。
2. 结合 `run_live_cloud.py` 的 Tesseract argv、`subprocess.run` 非零语义及 artifact 中的 stderr/图像，判断根因属于 harness 诊断缺失、明确参数错误还是像素识别不匹配。
3. 若证据表明确有 OCR 非零诊断丢失，则在 runner 中最小改动，持久化安全的 argv、stdout、stderr、return code 和输入图片 SHA；异常路径仍写 `status=failed` 并向上失败。保留原 OCR 匹配条件，不重试、不接受空输出。
4. 审计 upload 根目录中的凭据和 private-host 边界。只有确认包含隐藏文件安全，才在 workflow 的交互 artifact 上传步骤补齐隐藏实体；并以临时目录夹具核验 manifest 实体集合与 upload 路径。
5. 保留两轮连接、真实 OS 点击/文本输入、截图 OCR、状态与 cleanup 门禁；用纯 Python 临时夹具复现 OCR 非零返回时证据仍被写出，并运行必要静态、YAML、路径、LF 和 diff 检查。不运行本机 Tesseract、应用或媒体。

### 预计写入路径

- `Chenova-Oreach/tests/media/windows-client/run_live_cloud.py`：仅在 artifact 证实 OCR 失败上下文丢失时修改。
- `Chenova-Oreach/.github/workflows/media-control2.yml`：仅在确认隐藏文件封存缺口且上传安全时修改交互 artifact 配置。
- `control2/reports/292-windows-live-ocr-evidence-failure.md`：本报告，记录根因、验证与提交结果。

最终提交只包含上述获准路径，不推送、不 dispatch。云端 rerun 留作后续待办。

## 取证补充与兼容性修复方案

artifact ZIP 的实际 SHA-256 已核对与 GitHub digest 一致。`live-1.bmp` SHA-256 为 `a90b27aee554c2f920aad3e98f1901a17e8ca91dce84da7adbc761d71c59776e`，与 live evidence 和内部清单一致；文件头显示 784×353、32bpp、108 字节 DIB、compression=3（BI_BITFIELDS），像素数据 offset=122。图像完整，可见输入窗口与文本。

同 artifact 的版本日志明确为 Tesseract 5.5.0.20241111 / Leptonica 1.85.0；其随附 Leptonica 源码 `src/bmpio.c:160` 读取 compression，紧接着在值不为 0 时返回 `cannot read compressed BMP files`。固定 Tesseract 5.5.0 CLI 源码在 `ProcessPages` 失败后返回 EXIT_FAILURE。该图像格式与实际 OCR 图像读取库存在确定的兼容性缺陷；历史 stderr 未保留，不能把这一源码推导冒充原 run 已采集的 stderr。

Oreach 当前 readback 通过 `SDL_SaveBMP_RW` 保存 ARGB8888 surface；固定 SDL revision `5d249570393f7a37e037abf22cd6012a4cc56a71` 的 `src/video/SDL_bmp.c` 在 `SDL_BMP_SAVE_LEGACY_FORMAT=1` 时保留相同 32 位像素写入路径，只使用 40 字节 DIB / BI_RGB header。追加最小修复方案：在获准的 live runner 内、原生库加载前设置该环境选项，并把选项记录进 live evidence。截图数量、OCR argv/匹配条件、两轮连接和各交互门槛不变。以纯 Python 解析实际 BMP 与固定上游源码验证兼容性分支，不启动 SDL/Tesseract。

## 精确云端证据与根因

- [run 46690853822](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46690853822)：event `push`，attempt `1`，source SHA `d3fcf573ca8416e44eca09e63795bf5c091f6446`，最终 `failure`。本任务没有下载或引用旧 run 46660930296 的产物作为验收依据。
- [interactive job 142822418713](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46690853822/job/142822418713) 的原始日志记录 OCR 在 2026-12-01 17:06:38 UTC 返回 exit 1。该 step 配置 `continue-on-error: true`，所以 jobs API 中的 step conclusion 是 success；日志、失败证据与最终 validation 均明确失败。最终门禁错误为 `real interactive media test did not pass` 和 `full native loopback evidence is not passed`。
- artifact `media-interactive-evidence-46690853822-1` / ID `15514839560`，ZIP 大小 21,064,982 字节，实际 SHA-256 为 `8435eea9e6d70fbf5b95bd373513f81c487e94c3038e548e75dcc3b1df5d3065`，与 GitHub API digest 相符。`BUILD-INFO.json`、`live-evidence.json` 和 preparation manifest 的 source/run/attempt 均匹配；lock SHA 为 `995beb85718def57e00c4470661a41dce79e596988580513337387caf18e0f09`。
- `live-evidence.json` 为 failed、rounds 为空；已有 OS 观察是 `button_clicks=1`、`buttons_down=0`、`editor_focused=true`、`keys_down=0`、文本长度17。仅有第一轮截图，未达到第二轮连接与完整验收。
- 诊断丢失根因：旧代码以 `check=True, capture_output=True` 调用 Tesseract；非零返回在取得 `.stdout` 前抛出 `CalledProcessError`，外层只保存 `str(error)`，因此 stdout/stderr 没有进入 artifact。原 runner 的最终失败状态及 workflow 门禁本身没有伪报通过。
- 参数核验：artifact 随附的 Tesseract 5.5.0 手册与 CLI 源码确认 `stdout` 是合法输出目标，默认文本输出不需要追加 `txt`；`--tessdata-dir`、`-l eng` 及其顺序有效。未调整 OCR 语言、模式、匹配规则或重试策略。
- 图像兼容性根因：上节的实际 BMP compression=3 必然进入固定 Leptonica 的拒绝分支；当前 SDL legacy 选项直接消除该格式障碍。实际 OCR 识别内容及完整交互能否通过仍需新提交 SHA 的云端运行确认。

### 清单与隐藏文件

下载 ZIP 共315个文件，未含 `private-host` 路径。按文件集合复核：

| 清单 | 列出项 | 下载包内已匹配项 | 缺失项 | 公共项 hash 错误 |
|---|---:|---:|---|---:|
| `media-interactive-evidence/SHA256SUMS` | 248 | 246 | `tooling/source/.gitignore`、`tooling/source/docs/.readthedocs.yaml` | 0 |
| `media-interactive-evidence/tooling/SHA256SUMS` | 228 | 226 | `source/.gitignore`、`source/docs/.readthedocs.yaml` | 0 |
| preparation manifest | 66 | 66 | 无 | 0 |

顶层清单外还有 `tooling/SHA256SUMS`：现有封存器和 verifier 均按 basename 排除所有 `SHA256SUMS`，这是嵌套清单约定，无需改动。283 报告所称247个可见实体包含这份嵌套清单，真正匹配顶层所列摘要的文件为246个。

缺失的两个隐藏文件可从同 artifact 内的固定 psutil 7.0.0 源包逐字节恢复，摘要与两层清单一致。该源包 SHA-256 为 `7be9c3eba38beccb6495ea33afd982a44074b78f28c434a1f51cc07fd315c456`，与 cloud-tools lock 相符。preparation manifest 没有隐藏文件。生产者只把明确白名单的 live BMP/JSON 复制到公开目录；私有 host 身份位于同级 `build/media-interactive-evidence-private/`，OCR 安装路径位于 runner temp，均不属于上传的两个目录。

## 实际修改与验证

Oreach 源码提交：`b5a91617386b3b40e10c177e84a0695f892fd4b3`（`fix: 修复 Windows 实时 OCR 与证据封存`），使用 `git commit --only` 精确提交两个路径，共36行新增、3行删除：

1. `tests/media/windows-client/run_live_cloud.py`：原生库加载前设置 `SDL_BMP_SAVE_LEGACY_FORMAT=1` 并记录选项。每轮 OCR 将命令参数、stdout、stderr、返回码、输入图片名与 SHA-256 写入 `ocr_runs`，供原有 `finally` 落盘；公开记录中的工具、图片和 runner 绝对路径已替换为占位符。非零返回继续抛出异常，成功返回的原始文本继续经过原有 nonce/text 严格断言。
2. `.github/workflows/media-control2.yml`：仅给 `interactive` 的既有上传步骤添加 `include-hidden-files: true`，保留两个精确上传根目录。最终状态、SHA/run 校验、二次连接及其它工作流配置保持不变。

验证结果：

- 11项纯 Python 夹具通过：非零 OCR、空 OCR、文本不匹配、匹配成功的诊断记录；真实 except/finally 的失败落盘；真实外层 collector finally 的失败证据复制及 private-host 隔离；基线 AST 对照；workflow YAML 结构对照；精确 artifact 两层清单与 preparation manifest；BMP/固定源码兼容性证据；Python语法和LF。
- 临时目录中使用精确 artifact 和内含 psutil 源包重建上传集合；两个隐藏文件都进入集合，顶层248项与 tooling228项清单全部匹配。加入私有同级目录、runner-temp、无关目录中的隐藏凭据哨兵后，上传集合均不包含它们。
- 执行 workflow 原有最终 validator 的 Python 代码，输入同 run 的失败记录，结果仍为 exit 1，准确报告上述两条失败信息。
- `python -B tests/media/windows-client/check_static.py` 通过：36份 Moonlight vendor文件、5个 shader、9个 pull函数、6个导出及相关静态源检查通过。未启动编译或媒体。
- `git diff --check` 通过；提交后 runner 245行、workflow1429行，均为LF、无CRLF。真实路径处于指定 worktree，Git common dir 属于 Chenova-Oreach，未链接到主工作区的源文件；主工作区这两个文件仍与创建基线一致。
- 临时夹具：`C:/Users/HEI/.fastctx/world/conversations/codex-1fbca025/scratch/292-artifact/verify_292.py`，SHA-256 `53b5a6b2f55bfc7ef1141dbb9aec890e4fdc982a939d3b4c1853cab947ae0ed5`；结果 `validation-results.json` SHA-256 `f9375af465e1b8ab042066386eea6976315e11b2bc404f723654d89d5c36973b`。原始云端截图及ZIP保存在同一任务 scratch，仅作文件取证。

## 云端复验待办

本次没有 push 或 dispatch；代码提交完成后的完整云端验收尚待执行。后续经授权发布本次提交或其集成 SHA 后，须使用该 SHA 对应的同 run/attempt 原生构建与交互 artifact 复验：

1. 确认两轮截图均为支持的 BI_RGB 格式、`ocr_runs` 每轮记录实际 returncode/stdout/stderr/输入 SHA，nonce 和随机输入文本都满足原有 OCR 断言。
2. 完成每轮30秒视频、实际音频消费、OS 点击/文本、按住 Shift 后断开释放、第二轮重连及 cleanup；最终 interactive validation 与 windows-media-gate 必须据实际完整结果判定。
3. 下载同 run/attempt 的交互 artifact，复核 ZIP digest、source/lock/run身份、顶层与 tooling清单以及两个隐藏实体；private-host 与 runner临时敏感文件不进入产物。

本任务未启动本机 Tesseract、SDL、Sunshine、Moonlight、应用、媒体、浏览器或编译，也未联系其它代理或派生子代理。

### 固定源码依据

- artifact 随附 Tesseract `doc/tesseract.1.asc` 与 `src/tesseract.cpp`：前者解释 `stdout`，后者在未指定其它格式时创建 text renderer，并在 `ProcessPages` 失败后返回 EXIT_FAILURE。
- artifact 随附 Leptonica 1.85.0 `src/bmpio.c`：compression 非零返回读取失败。
- [SDL固定版本 BMP writer](https://github.com/libsdl-org/SDL/blob/5d249570393f7a37e037abf22cd6012a4cc56a71/src/video/SDL_bmp.c#L711)、[legacy格式说明](https://github.com/libsdl-org/SDL/blob/5d249570393f7a37e037abf22cd6012a4cc56a71/include/SDL_hints.h#L350)。
