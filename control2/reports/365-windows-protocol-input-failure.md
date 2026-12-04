# 365：Windows 真实协议输入失败修复

## 修改前方案、基线与独占写集

- 父仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)` 只读。
- 指定 Oreach 工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-365-windows-input`；分支 `codex/windows-protocol-input-fix`；从 `46c381992a25683c7e5582495b46996ed13c2e1b` 创建。GitHub commits API 已确认该提交远端存在。新工作树与暂存区干净，`git diff --check` 通过。
- 云端失败来源：`fdd9536b97dc97475e9ff99575ced00ec7916f7a`，run `46734165393` / attempt `1`，interactive job `142979554831`。API 确认 run 为 completed/failure。
- 精确 artifact：`media-interactive-evidence-46734165393-1`，ID `15537682135`，19,654,134 bytes，API digest `sha256:6d80738d560b9d24e3e34f0b917e6eea6e367c668674112a8119ab80ae2c90f2`。此时已查询身份，ZIP 及内部证据待核验。
- 独占允许修改：`tests/media/windows-host/run_protocol_os.py`、其直接输入夹具 `os_window.cpp` / `verify_os_evidence.py`、对应新增纯 Python 文件/mock 回归；必要时只调整 `scripts/media/cloud_interactive.py` 的本测试调用与失败证据接线。生产输入适配只有在证明确切产品故障后才考虑。
- `host/windows/src`、probe、encoder/decoder、worker、desktopApp/shared/FFI 装配、Android、vendor 与冻结 ABI 均不在写集；不接触其他工作树，不派生或联系代理。
- `.gitattributes` 对目标文件声明 LF；修改前四个候选文件均为 LF，无 CRLF 或裸 CR。源码字节摘要、行尾计数及与失败 SHA 的比较保存在当前 scratch `baseline.json`。
- 已完整读取任务365、CLOUD-ONLY、STATE最新段、292/294报告，读取273输入回环与330协议/回归背景以及当前 runner/窗口/collector 实现。当前 runner 以固定200ms等待点击，按桌面归一化发送绝对坐标，随后合并发送滚轮、Shift和Unicode；超时只保留通用错误。是否导致本次故障须由原始 artifact 和固定协议源码确认。

## 执行方案

1. 下载唯一精确 artifact 到本会话 scratch，核对大小、GitHub digest、ZIP CRC、各层清单及 source/run/attempt；读取实际窗口 JSON、协议报告、日志和已有截图。
2. 对照失败 SHA 与指定基线的实际源码，审查坐标经 native/common-c/Sunshine 的变换、真实窗口身份与焦点、字符/扫描码、输入释放及停止顺序。证据不足时只记录明确缺口，不以超时推断权限或产品键盘错误。
3. 在本报告先记录已证实的根因和最小修复方案，再改独占文件；保留文本、键盘up/down、鼠标/滚轮、至少30秒访问单元、重连和清理断言。需要等待时使用有界真实条件，失败保留阶段和最后观察。
4. 编写临时 Python 文件/内存/mock 脚本，使用实际 artifact 与固定源码复现前后差异；加入错误路径、失焦、缺失证据仍失败的回归。云端入口必须实际使用新增断言并保留来源。
5. 本机仅静态、Python文件/mock、Git和GitHub只读校验；复查差异、LF与独占写集，以限定路径提交。报告完整SHA、文件、证据和新SHA云端复验路径。

本任务不推送、dispatch、取消或等待后续云端run；不在本机运行输入、媒体、应用或编译。父仓现有WIP保持原样。

## 原始证据与修改前确认

精确ZIP已下载到 `C:/Users/HEI/.fastctx/world/conversations/codex-de8319b7/scratch/interactive-15537682135.zip`，大小与API digest一致，310个成员CRC通过；顶层241项、tooling228项SHA256全部匹配；preparation清单66项与57个构建脚本摘要、固定锁、source/run/attempt均匹配。包内没有PNG/BMP/JPG，live入口尚未执行。

`window-current.json`实际为：pid5276、hwnd524668、nonce6235fd558b9cfaaf4891c760f1028f5c；clicks1、mouse_moves6、key_down13、key_up14、char_events12、双向wheel各120。期望`云端输入-6235fd55`，实际`云端输入-6235fd5`，仅相邻重复尾字5少一个。因此键盘/中文/点击已进入目标窗口，不能判成完全失焦或OS输入权限失败。

固定链路已逐段核对：自有native/input.c使用完整UTF-8字节长度；common-c b618ef2的InputStream.c:1044–1063复制完整长度，长度21小于32字节单包上限；Sunshine 738edb6的input.cpp:1385扣除magic后传完整文本，virtualhid_input.cpp:965–967保留长度；libvirtualhid dd8153d的windows_backend.cpp:1704–1756转换完整UTF-16，先将所有字符按下再将所有字符释放组成SendInput批次。该链未使用剪贴板。

微软WM_CHAR文档规定低16位为重复次数，Keyboard Input Overview明确Windows可合并重复keydown。当前os_window.cpp:124–129忽略lParam，每条WM_CHAR只追加一次。按相邻重复5合并为repeat=2的官方消息语义重放，旧夹具得到实际12字符、加Shift后13次keydown/14次keyup，三个计数及缺字位置均与产物吻合；正确消费repeat后恢复全部13字符。临时脚本`365-reproduce.py`及`reproduction-before.json`保存此推导。旧包没有lParam序列，所以这里证明的是夹具存在明确重复次数处理缺陷和与实际失败吻合的机制；新云端须采集真实repeat消息完成运行归因。

另核输入坐标：旧runner按1024×768桌面归一化，协议却按1280×720视频及留黑逆变换；实际编辑框鼠标屏幕x约482，目标中心490，仍在宽文本区域内。本次不会把坐标偏移列为缺字根因。修复夹具时将按已核固定变换正确发送视频坐标，并等待真实按钮释放、焦点与Shift各阶段，不再用固定200ms代替观察。

## 确定的最小修复

1. 测试窗口按WM_CHAR的LOWORD(lParam)处理字符与退格；保留原消息计数，新增字符单位数、128条有界原始键盘消息（message/wParam/lParam/repeat）、真实焦点/前台/按钮与Shift状态。观察只来自窗口消息与Win32查询。
2. 输入步骤提取到直接Python夹具，按同pid/hwnd/nonce验证窗口，使用10秒有界阶段等待；先看到点击并释放和编辑区域焦点，再单独验证Shift按下/抬起，最后发送中文nonce文本及固定连续字符`-aa55中中`。原13字符随机文本保留，新串恰32个UTF-8字节，覆盖当前上游单包上限和确定重复字符。
3. 校验完整文本、真实消息重放、字符单位、原鼠标/双滚轮/键盘门槛以及释放状态；失败保留阶段、期望、最后观察与读文件错误。runner记录source/run/attempt、夹具源码与输入二进制摘要。
4. cloud_interactive仅接入本测试纯Python回归和本测试来源检查，原finally白名单继续封存protocol-os.json及window-current.json；完整媒体门禁不变。

生产适配、上游/vendor、host src及其他任务写集无须修改。

## 最终实现与审查结果

源码变更限定为以下6个文件：

| 文件（相对指定Oreach工作树） | 实际变化 |
| --- | --- |
| `tests/media/windows-host/os_window.cpp` | 依据真实WM_CHAR重复次数处理文本；记录真实焦点、前台HWND、左键和Shift状态，以及最多128条原始键盘消息。保留原消息计数，不按期望文本回填观察。 |
| `tests/media/windows-host/protocol_input.py` | 新的直接输入夹具：固定协议坐标映射、pid/hwnd/nonce校验、按钮释放/焦点/双滚轮/Shift按下抬起/完整文本的分阶段有界等待及失败诊断。 |
| `tests/media/windows-host/run_protocol_os.py` | 调用上述真实输入阶段；用Popen返回的pid绑定初始窗口；记录source/run/attempt/repository、5个输入源码及3个实际输入二进制SHA256。 |
| `tests/media/windows-host/verify_os_evidence.py` | 保留全部旧输入计数门槛；校验完整文本、窗口身份、焦点/释放、WM_CHAR原始lParam重复次数、字符单位数与UTF-16重放一致性。 |
| `tests/media/windows-host/test_protocol_input.py` | 9组纯内存回归，覆盖合并/不合并消息、旧消费逻辑缺字、延迟释放、失焦、丢按键、错误窗口、缺文件、坐标变换与缺失/不一致原始证据。 |
| `scripts/media/cloud_interactive.py` | 仅增加本测试纯Python回归调用及protocol-os的status/source/run/attempt校验，保留原失败封存白名单。 |

`WM_CHAR`修复只消费操作系统提供的字符及repeat，字符串期望只在Python发送与断言侧使用；没有通过状态文件修改窗口内容。新的32字节字符串包含原中文随机nonce及三组固定相邻重复字符，一次完整UTF-8输入，不能通过拆字绕过重复消息处理。

9组纯Python回归全部通过（0.015秒）。其中释放延迟模拟为350ms，证明真实条件等待不依赖旧200ms固定睡眠；失焦、按钮未释放、Shift未按下/抬起、路径不存在均在对应阶段的10秒模拟期限失败，并且在这些失败下不会提前发送文本。更换pid/hwnd/nonce立即拒绝。完整文本即使看似正确，缺少或篡改WM_CHAR、字符单位、原始lParam以及原有鼠标/滚轮/按键增长仍拒绝。

临时 `365-review.py` 对实际源码AST执行并通过：

- 原collector循环的5种文件/mock场景：成功、runner超时、来源错误、protocol文件缺失、纯Python回归失败。失败继续向上传播，runner超时仍封存真实窗口样本和failed报告，私有凭据哨兵不进入公开目录。
- 原runner的except/finally两种mock场景：正常清理、客户端清理抛错。两者均保存failed、具体阶段、最后窗口观察和源码/二进制摘要，清理顺序为client→host→window；清理错误保留。
- 与指定基线逐节点比较：原30秒/60访问单元、不得冒充呈现、二次连接/持久证书、最终回收、输入批次接受数、异常处理/清理及命令行云端与时长约束完全一致。
- 6文件写集、Python AST、UTF-8/LF、无BOM/尾空白及`git diff --check`通过。`tests/media/windows-host/check_static.py`原有静态门禁通过。

C++按现有C++17窗口目标静态审查：数组和聚合赋值、WPARAM/LPARAM类型、LOWORD、uint32序列化、boolalpha、消息switch作用域和UTF-16处理均与现有头/语言版本兼容。新增纯Python文件由既有整个windows-host对应源码目录打包规则收录；无需修改CMake、workflow、打包或许可文件。C++没有在本机编译或运行。

## 可复核证据

完整证据目录：`C:/Users/HEI/.fastctx/world/conversations/codex-de8319b7/scratch/`。原始ZIP及其解包目录保留，所有临时mock目录均位于该scratch，mock结果明确标记为static/files/mock，未替代真实OS产物。

| 文件 | SHA256 |
| --- | --- |
| `365-reproduce.py` | `4e3b430ed402ec5506d8db0dd38270cc2fe215c571a93e517377ae0df3a66d7c` |
| `reproduction-before.json` | `d0868c42c0d384ae2da92d26a79bc0b8a93df6988749188f5189548d310fd80a` |
| `reproduction-after.json` | `b596373c238ab89531b7d7229288b9f4beb17e62bbbf71b4323d4a2220dec71f` |
| `365-review.py` | `4045df401ab971bad8425329c1bc3ee7c92bc71268c2d3e65ddd3d7fd3bc5139` |
| `review-results.json` | `633a65a7ccf35ffd49dfa3c539631325c9b33f7ac900156e523b9d2494bd0c59` |
| `artifact-audit.json` | `a07926da1e0e92b8bfea250440c78737d2c803764c777da06472777c280896ef` |
| `upstream-sources.json` | `9c0d0132fbbc4896cc87c4e5e3cc5924e31b166bb8f0c110f07eb34bb51303b5` |

来源与机制：

- [失败run](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46734165393)、[精确interactive job](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46734165393/job/142979554831)、[artifact 15537682135](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46734165393/artifacts/15537682135)。job API独立确认同SHA、windows-2022、completed/failure。
- [微软WM_CHAR参数合同](https://learn.microsoft.com/en-us/windows/win32/inputdev/wm-char)、[键盘消息合并与重复次数](https://learn.microsoft.com/en-us/windows/win32/inputdev/about-keyboard-input#keystroke-message-flags)。
- [固定common-c UTF-8发送](https://github.com/moonlight-stream/moonlight-common-c/blob/b618ef257573b49d779ed8bf47ff1f46deca7154/src/InputStream.c#L1044)、[固定Sunshine文本转发](https://github.com/SunshineStream/Sunshine/blob/738edb646494753fed1a4e4155389ae8e6e11fba/src/input.cpp#L1380)、[固定libvirtualhid Unicode批次](https://github.com/LizardByte/libvirtualhid/blob/dd8153df338c6fb399ea4a048fa97b4c536f12a0/src/platform/windows/windows_backend.cpp#L1704)。七份固定源码的URL/摘要保存在upstream-sources.json。

## 新SHA云端应验路径与未完成项

后续集成提交通过现有 `.github/workflows/media-control2.yml` 的windows-native构建新的`oreach-host-os-window.exe`；interactive使用同run/attempt的host-tools、客户端DLL和Sunshine，通过 `cloud_interactive.py → test_protocol_input.py → run_protocol_os.py → run_input_checks → verify_os_evidence.py` 执行。

必须在新同SHA产物中确认：

1. `host-protocol-input-regression.log`的9组回归真实执行成功；`host-protocol-os/protocol-os.json`含相符source/run/attempt、5个源码和3个输入二进制摘要，window摘要与BUILD-INFO.host_tools匹配。
2. `os_observations`保留button-released、editor-focused、wheel、shift-down、shift-up、unicode-text各阶段，同pid/hwnd/nonce；Shift两阶段在文本输入之前各自产生真实按下/抬起，按钮释放和焦点成立。
3. 完整`云端输入-<nonce前8位>-aa55中中`出现在窗口，WM_CHAR的wParam及LOWORD(lParam)重放与20个UTF-16单位一致，trace未截断。实际合并消息的repeat>1记录可直接确认本轮机制；若系统逐条投递，文本仍必须完整，不能为追求合并计数而放宽或制造证据。
4. 原至少30秒访问单元、60帧门槛、第二次连接、证书与清理继续通过；后续原生live两轮音视频/OCR/断开释放及最终媒体门禁仍按原要求执行。
5. 失败时protocol-os.json必须保留stage/input_expected/last_os_observation，公开artifact继续提供window-current.json和host-protocol-os.log，并核精确ZIP、来源与清单。

本次完成有证据的输入夹具修复与静态/文件/mock验证；修复后的真实Windows输入、C++构建及完整媒体尚待新集成SHA云端验收。旧artifact未记录逐条lParam，历史合并机制的直接运行证据仍是明确缺口。本轮未推送、dispatch、取消或等待后续run，未运行本机输入/媒体/应用/编译，未派生或联系代理。

## 提交与最终状态

- 完整提交SHA：`aed3b63b4f8615dcd18e4691ff8e41c6354aca17`。
- 标题：`fix: 修复 Windows 协议输入夹具的重复字符丢失`。
- 分支：`codex/windows-protocol-input-fix`；父提交严格为指定`46c381992a25683c7e5582495b46996ed13c2e1b`。
- `git commit --only`精确提交上述6文件，407行新增、45行删除；提交后工作树和暂存区干净。提交内容逐文件摘要与审查结果一致，`git show --check`通过。
- 主Oreach工作区四个原有输入相关文件逐字节保持创建基线；父仓仅新增本任务报告，原WIP与其他工作树未修改。本报告位于父仓control2/reports，未混入Oreach源码提交。
