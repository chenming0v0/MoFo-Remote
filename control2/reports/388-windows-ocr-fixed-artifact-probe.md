# 388：固定失败图片的云端 OCR 对照入口

## 编辑前方案、基线与写集

- 任务全文：`control2/tasks/388-windows-ocr-fixed-artifact-probe.md`，已全文读取；执行约束：`control2/CLOUD-ONLY.md`，已全文读取。已读 292 报告及当前 `run_live_cloud.py`、`hosted_desktop/ocr.py`、`prepare.py`、`ocr-sources.json`、`desktop.py`。
- R：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；O：`R/Chenova-Oreach`；P：`C:/Users/HEI/Desktop/MoFo-Remote(3)` 只读。本任务不需要读取原型。
- 来源仓库 `chenming0v0/Chenova-Oreach`，仓库 ID `1475747495`。O 当前 `dev` 和指定起点均为 `f0e76a14ca2ba02813cda5e985ea3d4d840595e2`；编辑前 `git status --short` 为空，`git diff --check` 通过。
- 将从该精确 SHA 建立独占工作树 `R/.temp/agent-worktrees/oreach-388-ocr-probe`，分支 `codex/windows-ocr-fixture-probe`。源代码只写此树；父仓只写本报告。
- `.gitattributes` 规定文本 LF；现有参考 Python、JSON、workflow 为 LF。当前无 CRLF diff 问题；新增 Python/YAML/报告保持 UTF-8、LF，提交前复核原始字节与 diff。
- 本记录写入时尚未创建或编辑 Oreach 源文件。

精确旧失败来源已通过只读 GitHub API 和父任务提供的 ZIP 核实：

- run `46735646567`，attempt `1`，head `71a4df200c0598da40a419c9f1cc0418111d10b6`，completed/failure；run repository/head_repository 均为上述同仓。
- artifact `15541757614`，名称 `media-interactive-evidence-46735646567-1`，API `expired=false`，大小 `21221028`；API digest 和本机文件 SHA-256 均为 `61eec952833657973c0999c6a4ef4a360afad281b85c98b47eb234a11ad23c5c`。
- 原包 `C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/386-interactive-15541757614.zip`：317 个成员，完整 ZIP CRC 通过。
- `media-interactive-evidence/live-1.bmp`：1107062 bytes，784×353，compression=0（BI_RGB），SHA-256 `5adfe104168265f0976de25326ce556e06cb50c476593a58b26b1622a337d624`。
- `live-evidence.json` SHA-256 `c9ade2297ec4ca7a10d00824b816b54e1075fd400d9cfc72720e7da271ab395a`；status=failed，rounds=[]。首轮 OCR returncode=0、stdout=""、stderr="Estimating resolution as 197\n"。OS 观察 button_clicks=1、buttons_down=0、keys_down=0、editor_focused=true。
- 固定预期 nonce `oreach-ee1039891fd0fcd2`、完整输入 `round1-0daa749e5d`，来源为原证据的 last_os_observation；它们只用于比对 OCR 文本，不作为 OCR 成功结果。
- 原工具 `tesseract v5.5.0.20241111`，EXE SHA-256 `ccd044d6cf16eaaad151260e1fcc5e3e1504cd1b8644e940b4f7ae3e315dd0d3`；eng 模型 SHA-256 `7d4322bd2a7749724879683fc3912cb542f19906c83bcc1a52132556427170b2`。复用现有固定来源及 hash/extract/probe 函数。
- 默认 PSM 3 的布局分割问题仍是待验证假设；292 的 BI_BITFIELDS 兼容问题不是该图片本次失败。

计划写集（均为新增）：

1. `tests/media/windows-client/ocr_fixture_probe.py`：仅真正 GitHub-hosted Windows x64 可执行；复用固定 OCR 下载/许可提取/解包/版本探测；工具与公开产物分离；只运行默认 PSM 3 与显式 PSM 11 各一次；记录每项命令、返回码、stdout/stderr、精确文字匹配及身份/摘要。保留失败证据，PSM 11 失败使诊断失败。
2. `tests/media/windows-client/ocr_fixture_source.py`：必要的小辅助模块，固定同仓 API 来源，严格核 run/attempt/head/artifact/digest、ZIP CRC、安全成员路径和 BMP 摘要；只复制已核定白名单成员字节，发布原始 BMP 与脱敏旧失败摘要。
3. `tests/media/windows-client/test_ocr_fixture_probe.py`：纯 Python 临时文件、归档和 mock 测试，覆盖来源校验、路径逃逸、命令次数、失败保存、精确文本和 cloud guard；不执行真实 OCR/媒体。
4. `.github/workflows/ocr-fixture-control2.yml`：单独 windows-2022 job、contents:read/actions:read、dev 指定路径 push 和 workflow_dispatch；无音频/驱动/全媒体构建；always 上传独立公开目录。
5. `R/control2/reports/388-windows-ocr-fixed-artifact-probe.md`：方案、验证、提交与交接报告。

执行顺序：先在独占树核实源码及 LF，再新增入口/测试/workflow，进行精确 ZIP 静态复现、mock 和 AST/YAML/diff 检查，然后 `git commit --only` 精确提交新增路径。最终提供 SHA、文件、云端入口及父任务立即推送执行步骤。不派生或联系其他代理，不 push/dispatch/cancel。

当前已有 `media-control2.yml` 用 `tests/media/**` 作为 push 触发路径。新增 workflow 自身不调用全媒体构建，该已有 workflow 不属于本任务写集。

## 交接触发方案修正

只读 GitHub API 确认默认分支是 `main`。新的 `workflow_dispatch` 文件首次仅进入 `dev` 时，手动 dispatch 可能因默认分支尚无此 workflow 而不可用。因此采用两个精确提交、两次独立推送：

1. 先提交三个 Python 文件，提交消息包含 `[skip ci]`；父任务将此提交集成到 dev 后单独 push，避免已有 `tests/media/**` 全媒体触发器启动。
2. 再提交新 workflow 文件；父任务将其集成到 dev 后单独 push。此次 push 只变更 `.github/workflows/ocr-fixture-control2.yml`，由该 workflow 自身的 dev push 触发器运行真正云端 OCR 对照，无需提前修改 main 或调用 workflow_dispatch。

两批不得合并成一次 push，否则第一提交的 `[skip ci]` 会同时跳过新入口。workflow_dispatch 保留，待 workflow 进入默认分支后可正常手动选择 dev。两次 push 均由父任务执行，本任务不 push/dispatch/cancel。


## 交付实现与提交

独占工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-388-ocr-probe`，分支 `codex/windows-ocr-fixture-probe`。两个提交均使用 `git commit --only` 精确路径提交：

| 顺序 | SHA | 文件 |
| --- | --- | --- |
| 1 | `1dc922b82fcda1928f711a5a1c443c17b4acef23` | `tests/media/windows-client/ocr_fixture_probe.py`、`ocr_fixture_source.py`、`test_ocr_fixture_probe.py`；标题包含 `[skip ci]` |
| 2 | `caab992ef78e5dba297c933ce496df5d7ab1e60b` | 仅 `.github/workflows/ocr-fixture-control2.yml` |

共新增四文件、844 行；探针210行、来源辅助184行、测试401行、workflow49行。提交后的文件字节与通过验证的文件完全相同，独占工作树干净。与指定起点比较只有这四个 A 路径，无其他源码改动。

实现行为：

- API 请求固定到同仓的 run/attempt、artifact 和 ZIP 下载 endpoint。核对 repo ID、完整 head SHA、失败状态、run attempt、artifact ID/name/size/digest/expired 及 artifact 对应 run。鉴权只发给 GitHub API；302 签名下载使用无鉴权新请求，不二次跳转；签名 URL 和 token 不写入产物。只读实测下载跳转 host 为 `productionresultssa15.blob.core.windows.net`，与允许的 GitHub artifact 对象存储域相符。
- 校验固定 ZIP 字节长度与 SHA、完整 CRC、原始成员路径、内部 BUILD/live/tooling 身份及原失败 JSON SHA。只写固定名字的原 BMP，图像头/像素逐字节保留。原失败摘要保留固定预期文本、旧 OCR 命令/stdout/stderr/返回码和白名单观察字段；没有用 OS 观察代替 OCR 结果。
- 引用现有 `prepare.fetch`、`extract_pinned_license`、`ocr.extract_ocr`、`probe_ocr`、`desktop.hosted_windows`，锁文件 SHA 与旧 artifact 的锁完全相同。下载固定安装归档、Tesseract/Leptonica 源码以提取许可，以及固定 eng 模型和许可；工具、源码归档、模型、原始解包日志位于 runner temp。公开目录保存锁/下载来源与摘要、三份许可、脱敏解包与版本日志，工具 EXE/DLL 不进入公开目录。
- 真正 GitHub-hosted Windows x64、同仓、非 hei1491 且本次 source/run/attempt 完整才可开始；工具与公开目录不能重叠，也不复用旧目录。启动任何工具前从进程环境移除 Actions token。
- 默认 PSM 3 保留原 argv，不追加 `--psm`；PSM 11 只追加 `--psm 11`。同一原图各调用一次，无 OCR 重试。每种模式独立保存 `psm-3.json` / `psm-11.json`，包含命令、输入前后 SHA、返回码、stdout/stderr、nonce/input_text 匹配和状态；非零、空/错文本、超时及启动失败均保留失败记录。
- 只忽略大小写与空白，必须完整识别 `oreach-ee1039891fd0fcd2` 和 `round1-0daa749e5d`。PSM 11 成功才使本诊断 status=passed；PSM 3 的失败记录保留。顶层明确 `kind=fixed_artifact_ocr_diagnostic`、`scope=fixed-original-bmp-only`，不生成任何媒体闭环通过结论。
- 新 workflow 为单个 `windows-2022` job，`contents:read`、`actions:read`，dev 精确四路径 push、手动入口、`cancel-in-progress: false`。仅 checkout/setup-python/对照/always 上传四步骤；没有全媒体构建、音频安装或驱动修改。

## 已完成验证

1. 18 项纯 Python 临时文件、归档和 mock 测试全部通过。覆盖真实约束的错误 head/run/attempt/repo/artifact/digest、错误下载来源与 token 转发、ZIP/图片 hash、CRC、路径逃逸/重复路径/符号链接、公开白名单、固定命令次数、默认失败后继续 PSM 11、空/错/非零失败、超时/启动失败、严格文本、cloud guard、工具/证据目录隔离、既有固定工具 helper 的复用与异常 finally 落盘。
2. 真实旧 ZIP 静态复现通过：317 成员完整 CRC；原图 SHA 为 `5adfe104168265f0976de25326ce556e06cb50c476593a58b26b1622a337d624`；原图784×353、BI_RGB；输出原 BMP 与失败摘要两文件的集合正确。API 原 run/attempt/head/artifact/digest 与内部身份全部相符。
3. 三个 Python 文件 AST 解析通过；workflow YAML 结构、权限、精确 push 路径、Windows runner、命令和 always 上传通过；单独新增 workflow 的第二次 push 不匹配原 `media-control2.yml` 路径过滤。
4. 七个关键参考/禁写文件在独占树中逐字节等于基线，包括 `run_live_cloud.py`、`live_sinks.py`、`cloud_interactive.py`、旧媒体 workflow 和既有 OCR helper/锁。`git diff --check` 通过，四个新增文件 UTF-8/LF、CRLF=0。
5. 提交后重新比对验证清单中的 SHA 与 Git blob/工作树字节，两次 commit 的写集精确，工作树干净。

验证命令（只执行纯 Python/mock）：

```bash
OCR_FIXTURE_TEST_TEMP='C:/Users/HEI/.fastctx/world/conversations/codex-557ddd81/scratch' python -B tests/media/windows-client/test_ocr_fixture_probe.py -v
python -B C:/Users/HEI/.fastctx/world/conversations/codex-557ddd81/scratch/verify_388_static.py
```

临时验证文件：

- `C:/Users/HEI/.fastctx/world/conversations/codex-557ddd81/scratch/verify_388_static.py`；SHA-256 `a48e7e020b41e1226818a94b38c1b5b9f305584e1a72a33afb0207745d5103df`。
- `C:/Users/HEI/.fastctx/world/conversations/codex-557ddd81/scratch/388-static-results.json`；SHA-256 `cf6e1453fad56e190c2298521d45751f6d315748aea3c018c75e9f31a7a6ab1d`。

## 父任务立即执行的云端步骤

以下命令由父任务在其控制的 Oreach dev 集成树执行，本任务未 push/dispatch/cancel。必须分成两个 push，保留第一提交的 `[skip ci]`：

```bash
git cherry-pick 1dc922b82fcda1928f711a5a1c443c17b4acef23
git push origin dev
git cherry-pick caab992ef78e5dba297c933ce496df5d7ab1e60b
git push origin dev
```

第二次 push 自动触发 `.github/workflows/ocr-fixture-control2.yml`，Actions 名称 `OCR Fixed Artifact Control2`。不必等 main 出现新 workflow；后续默认分支包含该 workflow 后也可手动选择 dev。

1. 记录第二次 push 的实际集成 SHA，用 `gh run list --repo chenming0v0/Chenova-Oreach --workflow ocr-fixture-control2.yml --branch dev --commit <实际集成SHA>` 找到唯一对应 run；核对 head SHA、run ID、attempt。
2. 等该 run 完成，下载同 run/attempt 的 `ocr-fixture-evidence-<run_id>-<attempt>`；核 GitHub artifact ID/digest、ZIP CRC、`manifest.json` 全部文件摘要、candidate source/run/attempt，以及固定旧 source.json。
3. 核 `fixture/live-1.bmp` 仍是固定原图 SHA，工具 EXE SHA `ccd044d6cf16eaaad151260e1fcc5e3e1504cd1b8644e940b4f7ae3e315dd0d3`，模型 SHA `7d4322bd2a7749724879683fc3912cb542f19906c83bcc1a52132556427170b2`，两份 PSM JSON 各一次调用且证据完整。
4. PSM 11 返回0、两个完整字符串匹配且图像未变，才记“固定旧图在 PSM 11 配置下识别成功”。若 PSM 11 仍失败，连同 PSM 3 对照和完整失败证据交父任务决定后续；不修改 383 运行文件，不扩展猜参或图像加工。

当前交付状态：代码与静态/mock 验证完成，真实云端 OCR 对照尚未执行。PSM 3 布局分割仍是待验假设；本任务没有媒体闭环通过结论。

全过程未派生或联系其他代理；未运行本机 Tesseract、EXE/DLL、浏览器、媒体、应用或编译，也未安装音频/驱动。父仓仅写本报告，原型 P 保持只读。
