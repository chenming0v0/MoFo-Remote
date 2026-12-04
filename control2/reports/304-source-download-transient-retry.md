# 304：固定上游源码下载瞬断重试

状态：已完成修复、纯 Python 回归、静态审核及隔离分支提交；工作树干净，供主代理审查整合。

## 任务与 owner

- Owner：本会话 `codex-7512aad4`；独立执行，不派生或联系其他代理。
- 任务文件：`C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/tasks/304-source-download-transient-retry.md`，已完整读取，并读取 `control2/CLOUD-ONLY.md`、现有下载/缓存实现及纯 Python 回归入口。
- 父仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；开始检查时父仓 HEAD 为 `fa81d43f7cd04f41b3033ad18b057d0a1b0e6f4e`，已有他人改动。
- 隔离工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-304-source-retry`。
- 分支：`codex/oreach-source-download-retry`。
- 创建时 `Chenova-Oreach/dev` 与隔离工作树 HEAD：`96e7760cf0fdaa7ebb9f19c7b8f14af79c9b2e2a`。读取期间 dev 从 `c31a8d0` 推进，按创建时当前 dev 建树；相关脚本和测试相对初读版本无差异。
- 初始 diff：隔离工作树 staged/unstaged 均为空；`git diff --check` 与 `git diff --cached --check` 通过。
- 行尾：`scripts/media/fetch_sources.py`、`tests/media/build/test_foundation.py` 为 `i/lf w/lf`；`.gitattributes` 规定 `* text=auto eol=lf`，修改及新增文件保持 UTF-8/LF。
- 写集：隔离树中的 `scripts/media/fetch_sources.py`、新增 `tests/media/build/test_fetch_sources.py`，以及 `tests/media/build/test_foundation.py` 中接入新纯 Python 测试的必要 import；父仓仅写本报告。其他工作树只读。

## 真实失败及当前逻辑

- 云端 run `46710904472`，SHA `382b43350e32e66e354c5c3506ae39d35fa9de59`，job `142870155897`，`sources-and-sunshine/source-license`。
- 原始日志：`C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/46710904472-source-license.log`。
- 第 283–322 行：固定来源命令进入 `fetch_sources.fetch` 的归档分支，再进入 `archive_io.download` 的 `opener.open`；最终抛出 `HTTPError: HTTP Error 502: Bad Gateway`，退出码 1。
- 现有 `archive_io.download` 已有三次宽泛重试，捕获全部 `OSError/URLError`，包含不可重试 HTTP 状态和磁盘错误；只在 SHA256 校验成功后替换目标。它不核对响应声明长度，`HTTPResponse.read(size)` 遇到带长度的提前 EOF 可以返回空串，随后表现为 hash 不匹配。
- 来源获取同时包含归档和 `git-files` 两种分支；现有锁校验、Git blob 校验、源码账本校验均须继续执行。

## 实施方案（改代码前）

1. 在 `fetch_sources.py` 内加入固定来源专用下载函数，让归档和 Git 文件两个调用点均使用它。复用现有 `https_url`、`HTTPSRedirect`、`sha256`；避免套用旧下载器导致重试次数相乘。
2. 最多请求五次，失败后按 2、4、8、16 秒退避。只重试 HTTP 429/500/502/503/504、连接中断/超时、可识别的提前 EOF 等瞬时传输错误。404、鉴权、证书校验、磁盘错误及内容 hash 不匹配直接失败。
3. 每次尝试独立创建同目录临时文件，核对有 `Content-Length` 的完整长度；没有长度时按流读取并执行完整 SHA256 校验。校验通过后原子替换缓存，失败清理临时文件；已有缓存仍先核对完整 hash。
4. 日志包含组件、attempt、失败类型/HTTP 状态及重试或终止信息，不输出 URL、响应内容或敏感 token。
5. 新增纯内存/文件/mock 回归，并通过已有 `test_foundation.py` 入口载入，使既有 CI 静态回归自动执行，无需修改 workflow。覆盖五类任务要求及两种来源调用路径、无长度响应、半包和信任校验。
6. 运行新回归、既有 foundation 纯 Python 检查和相关静态/hash 检查；检查精确 diff、行尾与写集后，以 `git commit --only -- <精确路径>` 提交隔离分支，补齐本报告与 commit SHA。

## 执行边界

所有 shell 通过 `fastctx on hei1491`。本机只执行纯文件、内存、mock 和静态解析；不编译、不运行媒体或服务、不实际下载依赖。不修改来源锁、URL/版本/hash、vendor、ABI、其他生产脚本或 workflow；不 push、dispatch、clean、reset 或使用 rm-rf。

## 实现结果

- `scripts/media/fetch_sources.py:26` 新增瞬时错误分类，`:34` 新增固定来源下载；生产脚本净增 69 行，总计 210 行。
- 两个来源调用点均已接入：Git 文件 `:112`，源码归档 `:121`。仍使用锁内原 URL 和 expected SHA256，每次从头下载，不续写半包、不切换来源。
- 请求上限五次；退避依次为 2、4、8、16 秒，额外退避合计最多 30 秒。单次读取 timeout 保持原有 180 秒，下载大小限制保持 4 GiB。
- HTTP 429/500/502/503/504、TimeoutError、连接中断、IncompleteRead、TLS 提前 EOF、临时 DNS 解析失败进入有界重试。HTTP 400/401/403/404、证书校验失败、永久 DNS 失败、磁盘权限错误、超限和 hash 不匹配立即失败。
- 临时文件在退避前清理；完整 SHA256 校验成功后才 `os.replace` 发布。已有缓存重新核验，错误缓存保持拒绝状态。
- 有 `Content-Length` 的提前 EOF 转为可重试的 IncompleteRead；chunked 断流使用 Python HTTPResponse 的异常。没有 Content-Length 的正常响应仍可成功；无异常的短响应由完整 hash 拒绝，不能将无法确认原因的内容差异当作成功。
- HTTP 错误响应关闭后再重试。日志及封装的网络错误只输出组件、attempt、状态码或异常类型，不输出请求 URL、响应正文或原始错误消息。
- 新增 `tests/media/build/test_fetch_sources.py` 的 18 项纯 Python 回归；`test_foundation.py:27` 载入该测试类，现有 CI 入口自动包含新检查。

## 验证结果

环境：hei1491，Python 3.12.10，`python -B`；所有 HTTP 与 sleep 均 mock，HTTP 协议解析使用内存字节流。临时数据统一在本会话 scratch 下。以下均已通过。

| 验证 | 结果与依据 |
| --- | --- |
| 修改前行为复现 | 首次 502 后成功；四次 502 后应成功的 fixture 在旧实现第三次失败；404 被旧实现请求三次；带长度的半包在旧实现第一次即变成 ValueError。 |
| `python -B tests/media/build/test_fetch_sources.py` | 18 项通过，0.101 秒。 |
| `python -B tests/media/build/test_foundation.py` | 最终文件状态下 35 项通过，0.431 秒；含原有 17 项及新增 18 项。 |
| HTTP 状态策略 | 429/500/502/503/504 首次失败第二次成功；连续四次 502 后第五次成功；五次 502 全失败；400/401/403/404 一次请求立即失败。 |
| 传输完整性 | 连接超时/重置、TLS EOF、chunked 缺少终止块、定长响应提前 EOF 能重试；每次退避前检查临时文件已清理；耗尽次数后目标缓存不存在。 |
| 内容和信任门槛 | 无 Content-Length 的完整响应通过；完整/部分内容 hash 不符拒绝；既有缓存篡改拒绝；HTTPS、无凭据 URL、禁止降级重定向继续生效；证书失败不重试。 |
| 来源与失败传播 | 归档及 Git 文件入口真实执行下载、落盘、账本核验；Git blob 不符拒绝；既有源码树篡改拒绝；CLI 失败不输出“来源校验完成”，不发布输出树，staging 清理。 |
| 锁及源码 hash | 实际 `load_lock()` 通过，36 个固定来源；锁 SHA256 为 `995beb85718def57e00c4470661a41dce79e596988580513337387caf18e0f09`，与失败日志一致。 |
| 静态与改动范围 | 三个改动文件 AST 解析成功，全部 UTF-8/LF；`verify_tree`、`main` AST 保持一致；`archive_io.py`、来源锁、workflow 与基线逐字节一致；`git diff --check` 和 staged 检查通过。 |

本地复现及静态检查完成。该提交的真实云端来源下载和 Sunshine 构建结果需由主代理整合后在云端确认；本任务未 push 或 dispatch。

证据文件：

- `C:/Users/HEI/.fastctx/world/conversations/codex-7512aad4/scratch/source-retry-baseline.json`
- `C:/Users/HEI/.fastctx/world/conversations/codex-7512aad4/scratch/source-retry-tests.log`
- `C:/Users/HEI/.fastctx/world/conversations/codex-7512aad4/scratch/source-retry-foundation.log`
- `C:/Users/HEI/.fastctx/world/conversations/codex-7512aad4/scratch/source-retry-static.json`

## 提交与交付

- Commit：`0b991e778d9bcf28fc8157bd938f07c994d28667`。
- 标题：`fix: 为固定源码下载增加瞬断重试`；正文记录原因、实现和验证。
- 父提交：`96e7760cf0fdaa7ebb9f19c7b8f14af79c9b2e2a`。
- 分支：`codex/oreach-source-download-retry`。
- 提交后 `git status --short --branch` 仅显示分支，staged/unstaged 均为空。

已使用 `git commit --only -- <精确路径>` 提交以下三个文件，合计 381 行新增、3 行删除：

- `scripts/media/fetch_sources.py`
- `tests/media/build/test_fetch_sources.py`
- `tests/media/build/test_foundation.py`

本报告保存在父仓 `control2/reports/304-source-download-transient-retry.md`，由主代理审查整合。任务全过程未派生或联系其他代理，未推送、dispatch、本机编译、启动服务、运行媒体或实际下载依赖；其他工作树未写入。
