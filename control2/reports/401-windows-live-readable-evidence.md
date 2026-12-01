# 401：Windows 真实返回画面可读性修复

## 修改前方案、owner、基线、写集与 LF

- 独占 owner：本会话 `codex-0a823355`。已全文读取任务401、CLOUD-ONLY、报告388/383/365，以及当前 run_live_cloud、live_sinks、input_roundtrip、test_window、hosted_desktop/desktop、ocr、prepare、live_auto_evidence、实际 SDL readback 与 viewport 源码。不派生或联系代理；压缩后重读任务。
- R：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；O：`R/Chenova-Oreach`；P：`C:/Users/HEI/Desktop/MoFo-Remote(3)`只读。
- 指定基线：`36ef872da9da655c0e5195670a6e2f0d42a6d76d`；O 当前 HEAD 与该基线一致且工作区干净。独占树 W：`R/.temp/agent-worktrees/oreach-401-live-readable`；分支 `codex/windows-live-readable-evidence`。源码只写 W；父仓只写本报告，不提交父仓。
- 临时文件 T：`C:/Users/HEI/.fastctx/world/conversations/codex-0a823355/scratch`。
- `.gitattributes`要求文本 LF；拟改既有源码 index/worktree 均 LF，`git diff --check`通过，CRLF=0。新增源码、报告和临时脚本保持 UTF-8/LF。
- 本记录先于源码修改。仅 Git、Python 文件/归档/hash/静态/mock；不执行本机编译、OCR、应用或媒体，不 push/dispatch/cancel。

## 已核实的失败与几何链

1. 旧 run `46735646567` / attempt1 / head `71a4df200c0598da40a419c9f1cc0418111d10b6`，artifact `15541757614`。原 ZIP 21221028字节，SHA256 `61eec952833657973c0999c6a4ef4a360afad281b85c98b47eb234a11ad23c5c`；317成员 CRC通过；顶层248项、tooling228项、preparation66项摘要通过，57项构建脚本逐项匹配旧Git源码。
2. 真正云端对照 head `b4554d992c4d399736ee16eedf9a795c875abaa5`，run `46755017949` / attempt1，artifact `15543792986`；ZIP 172685字节，SHA256 `4c38d1003711c711f6a4c88e1534180f7572985deb690bde6c415666c12c0a92`，19成员CRC和18项manifest通过。PSM3 rc0但stdout空；PSM11 rc0仅错误碎片，两者均缺完整nonce/input_text，诊断为failed。
3. 两包原图逐字节相同：784×353、32bpp、BI_RGB，SHA256 `5adfe104168265f0976de25326ce556e06cb50c476593a58b26b1622a337d624`。工具EXE SHA `ccd044d6cf16eaaad151260e1fcc5e3e1504cd1b8644e940b4f7ae3e315dd0d3`，eng SHA `7d4322bd2a7749724879683fc3912cb542f19906c83bcc1a52132556427170b2`。旧388诊断保留，PSM布局单独修复假设已否定。
4. 实际桌面1024×768，工作区1024×728。target外框(12,12,740,300)；renderer外框(12,324,800,392)，扣除窗口装饰后真实BMP784×353。Sunshine等比将桌面缩至960×720并左右留黑160；Moonlight按StreamUtils将1280×720装入628×353 viewport，居中x78。合成纵向缩放353/768≈0.459635，原CreateFontW正28为字框高度，最终字框约12.87像素，真实字形还更小。截图是实际renderer全目标读回；并未直接保存1280×720解码帧。
5. 旧实际按钮rect(50,148,310,200)、editor rect(50,223,700,279)与原窗口位置相符；OS已观察到完整`round1-0daa749e5d`、button_clicks=1、零按键/鼠标残留与editor_focused=true。旧nonce为`oreach-ee1039891fd0fcd2`。实际图中有该区域及递归桌面；源码与几何证明两次缩小存在，但新的字号能否通过固定OCR仍须同SHA云端证明。
6. 静态证据：`T/401-original-audit.json`。既有input_roundtrip、test_window、hosted_desktop/desktop、observer、SDL renderer与旧失败源相同；383对live_sinks的AUTO/生命周期增强已在本基线内，必须保留。

## 实施方案与精确允许写集

1. `tests/media/windows-client/run_live_cloud.py`：调用live专用布局；保留真正云端guard并提取可mock的实际run函数；从实际窗口/控件客户区取采样点，保存每轮几何与原BMP头，要求完整文本区域可容纳；保留原OCR命令、严格完整nonce和输入串、随机逐轮input、两轮、30秒/60帧/10秒、WASAPI、Shift释放和cleanup。
2. `tests/media/windows-client/live_geometry.py`（新增live专用小模块）：桌面→720p→实际viewport的可复核几何；按工作区安排不相交窗口，显式renderer客户区尺寸；纯文件BMP验证；Win32观察封装。几何下限只约束夹具可读条件，不能替代OCR通过。
3. `tests/media/windows-client/input_roundtrip.cpp`：仅真实远端窗口布局和字体；将nonce与动态计数分行/分区，放大nonce/editor文字，按实际客户区宽度布局；记录实际字体与完整字符串尺寸，保持真实OS控件、原消息输入与随机来源。
4. `tests/media/windows-client/live_sinks.py`：仅增加显式live renderer无装饰客户区尺寸选项，保留默认窗口样式和383所有64位回调/AUTO/音量/回收逻辑。
5. `tests/media/windows-client/live_auto_evidence.py`：仅扩展直接相关来源hash集合，使新布局模块及input_roundtrip/desktop等实际来源可核；保留原验证门槛。
6. `tests/media/windows-client/test_live_readability.py`（新增）和必要`test_live_auto.py`接线：实际run编排的纯Python/mock；具体旧尺寸、完整文字像素/区域、窗口变化输入坐标、严格OCR、两轮与来源hash反例。原生产、mode_probe、test_window、workflow、cloud_interactive、固定OCR来源不变。

修改后编写T下临时独立复现/复审脚本，核旧BMP像素几何而不编辑/执行OCR；运行针对性的Python/mock及LF/diff/写集检查，以精确路径add和commit --only提交。最终记录完整SHA、文件、已证实修复与同SHA云端待验项目。若云端集成入口需另改文件，只在本报告交精确片段。


## 最终实现与有证据的根因

GitHub只读API再次确认两次run均为completed/failure，仓库ID1475747495、head/run/attempt、artifact大小/digest与本地两包一致。旧388结果不变。固定Sunshine `src/video.cpp:335–370`确认软件捕获使用float32比例、整数输出尺寸和整数留黑；`make_port:2821–2866`另以原浮点比例进行输入逆映射。因此可视几何模型复现整数像素链，输入继续使用原已验证的浮点坐标合同。

旧图按原Win32控件投影位置，只在内存统计深色像素（max(B,G,R)<150）：nonce所在行y34–41，8像素高；editor文字y107–113，7像素高。这里统计的是文字像素行，不执行OCR，不输出裁剪/放大/修改图。原图前后SHA均为5adfe104168265f0976de25326ce556e06cb50c476593a58b26b1622a337d624。已证实的夹具缺陷是桌面、流和实际客户区两次缩放造成极小字形，且旧夹具把nonce与动态状态挤在同一行；PSM3/11切换未解决。新字号与布局能否让固定OCR成功，继续以新SHA真实云端结果判断。

最终8文件均相对W：

| 文件 | 最终变化 |
| --- | --- |
| tests/media/windows-client/input_roundtrip.cpp | live远端窗口改为显式无装饰客户区、DPI aware；字号按命令参数使用负em高度，nonce单独一行，编辑框大字，动态计数移到真实按钮。按客户区宽度布局，采集实际GDI字体名、em/行高/x字形高度、完整文字宽度、EDIT首字符位置/右边距与控件屏幕坐标。原随机nonce及真实Win32输入/释放消息循环保留。 |
| tests/media/windows-client/live_geometry.py | 新增161行模块，复现固定Sunshine和StreamUtils像素几何，规划互不遮挡的实际窗口，读取Win32客户区及原BMP头/完整像素长度；约束编码em>=32、呈现em>=36、实际x-height投影>=18、完整字符串不裁切/滚动。客户区与文字区域取实际坐标采样，原BMP尺寸须等于实际renderer客户区。 |
| tests/media/windows-client/run_live_cloud.py | 提取实际run函数供mock，main云端guard保持；通过desktop_snapshot仍执行第二层真正hosted guard。接入live布局/字体参数、实际客户区/文字采样及原BMP检查，每轮readability保存在原live-evidence.json中。原OCR命令、大小写/空白归一化后的两个完整字符串、每轮随机input、两轮协议/媒体及finally清理不变。 |
| tests/media/windows-client/live_sinks.py | 仅NativeWindow创建前增加显式borderless选项；缺省仍0x10CF0000，live显式0x90000000，尺寸直接对应客户区。LiveSinks类AST逐字相同，AUTO、64位callback、0→100音量、原始trace及关闭证据不变。 |
| tests/media/windows-client/live_auto_evidence.py | SOURCE_PATHS从18扩到22：增加live_geometry、input_roundtrip、hosted_desktop/desktop和实际compat/streaming/streamutils.h摘要。验证函数、collector、公开白名单及原门槛AST相同。 |
| tests/media/windows-client/live_readability_mocks.py | 新增233行纯模型辅助，Win32/DLL/子进程/OCR均mock，复用原AUTO原始事件模型；空白BMP仅做文件格式模型。 |
| tests/media/windows-client/test_live_readability.py | 新增12项定向测试，实际调用run、NativeWindow._run、capture_geometry、run_ocr、readback验证与原AUTO验证器；覆盖旧尺寸、文字裁切/滚动、遮挡/重叠、完整字符串、两轮和新来源hash。 |
| tests/media/windows-client/test_live_auto.py | 仅增加load_tests，将12项加入已有cloud_interactive前置调用；原21项测试保留。 |

同旧桌面1024×768 / workarea1024×728下，新目标客户区(12,12,1000,272)，renderer客户区(12,296,1000,420)。720p流在实际renderer内的viewport为747×420，桌面纵向总缩放0.546875；请求66px em对应36.09375px呈现em。x-height使用云端实际GDI结果检查，不能用mock的字体比例冒充实测。完整随机nonce保留原进程随机来源；每轮`roundN-<随机10位>`重新生成，未拆分或缩短输入字符串。预定几何下限是夹具条件，OCR依然必须读出两个完整字符串。

test_window、renderer_smoke、reorder、mode_probe、CMake、native/vendor/ABI/生产decoder、Android、engine、共享UI、workflow、cloud_interactive、固定OCR代码/锁以及旧388诊断均无修改。现有源码打包递归包含windows-client目录，新增模块随同源包进入；已有test_live_auto入口执行33项，无需向父集成申请额外文件修改。

## 验证与独立临时复现

1. `OREACH_PYTHON_TEST_TMP=T python -B tests/media/windows-client/test_live_auto.py`：33项通过，原21+新增12。真实run函数通过mock走完两轮，保留30秒、60呈现、10秒首帧、stereo/WASAPI原门槛、32字节context和64位事件、AUTO、0/100音量、按钮/完整文本/焦点、Shift断开释放与退出；空OCR和少最后一个字符仍失败，即便OS观察完整正确。
2. `python -B T/401-review.py`：独立临时复现通过。核原两包、旧source/tool/model/image身份、原BMP7/8像素文字行；实际调用run分别模拟1024×768、940×700、1280×720桌面，两轮通过，实际发送坐标随当前控件rect变化；旧784×353读回、28px字与截断文字拒绝。所有模型状态明确标为mock-only。
3. `python -B tests/media/windows-client/check_static.py`：UTF-8/LF/BOM/尾空白、AST、冻结ABI/合同、36个vendor文件、5个shader、9个pull函数通过。本机未编译C++；Windows GDI、SDL/D3D实际呈现和真实OCR待同SHA云端。
4. 独立审计逐字节比对1048个受保护文件与指定基线；原cloud guard、OCR函数/完整字符串断言、30秒循环、LiveSinks全类、AUTO collector/验证、32字节context、输入消息循环与except/finally AST/文本均保持。来源hash集合精确为原18+新增4，运行二进制集合仍4项，公开产物白名单不变。
5. 8文件精确写集、Python AST、UTF-8/LF、无BOM/尾空白和git diff --check通过。最长文件为原test_live_auto.py的465行，新增模块按职责分开。

临时证据摘要：

| 文件（T下） | SHA256 |
| --- | --- |
| 401-original-audit.json | `6801bc4e5a02f1c8feac00624a31b44e70bcef4dca5f246328cf03323ffdc0e8` |
| 401-review.py | `d95a5dc78ace4b3736a0b0012a0c7d58bc4293b1e8fa57addffe071381d30071` |
| 401-review-results.json | `8c9192bbfdee26e205f0a194e0d5da7cc9dd1a6a2bbc4f2734d96c6135d4acd3` |
| 401-live-tests.log | `eb2cf2748c4f73eff050c0f13dbc79e1c81248ed9e0510ab03769fbe1cfb4e76` |
| 401-check-static.json | `621d122757877a9fab11b17e53c3f3caab997fb33de7003e3fe7b5985bad1edf` |


## 同SHA云端待验交接

父集成将本提交集成后，使用既有media-control2完整同源构建和interactive入口验收；每一项均绑定最终实际集成source SHA、run、attempt，不能复用旧图或旧成功记录。

1. 同源Windows producer编译新的input_roundtrip.exe与现有生产DLL，准备阶段继续核完整来源/清单；live provenance须为22个源码hash和4个实际二进制hash，live-auto-regression.log应显示33项通过。
2. 实际目标和renderer均在工作区，desktop/target实际客户区、文字区域采样无外部遮挡。1024×768环境预期两份原始BMP为1000×420、BI_RGB；其他分辨率按实际客户区验，不用外框或请求视频尺寸替代。
3. 每轮readability记录实际GDI face/em/x-height、nonce/editor完整宽度及滚动位置、窗口客户区、capture/viewport、原BMP头；捕获em>=32、呈现em>=36、x-height投影>=18且两段完整文字在控件内。真实字体度量不符时保留失败证据，不替换字体测量值。
4. 默认PSM3仍只对每轮新生成的原始BMP调用一次；相同固定工具/模型，完整识别本次随机nonce及每轮完整随机输入。第二轮产生新的input challenge和独立client/sink身份。几何或OS观察通过都不能代替OCR。
5. 两轮各保持30秒/至少60真实呈现/首帧10秒、AUTO真实decoder证据、0→100音量及WASAPI消费、真实按钮/键盘/释放/焦点、按住Shift断开、第二次连接、最终统计、线程/窗口/进程cleanup和全部产物hash门槛。
6. C++编译、Win32实际字体与布局、Sunshine捕获→编码→协议→Moonlight解码→实际呈现的完整效果尚待该新SHA云端结果。本任务不push/dispatch/cancel，旧两次failure保持failure。


## 提交与最终状态

- 完整提交SHA：`652215d42c1b38c5524874f5fbb9a02b0393a0e4`；父提交严格为`36ef872da9da655c0e5195670a6e2f0d42a6d76d`。
- 分支：`codex/windows-live-readable-evidence`；独占工作树：`R/.temp/agent-worktrees/oreach-401-live-readable`。
- 标题：`fix: 修复 Windows 真实闭环画面的文字尺寸`；精确8文件，670行新增、32行删除。使用逐路径git add和git commit --only；提交后工作树/暂存区干净。
- 最终提交逐文件Git blob/工作树字节与已验证审计SHA256完全一致，git show --check通过；最终快照`T/401-final-state.json`。
- 父仓仅写本报告且未提交；没有推送/触发/取消云端，也没有本机编译、OCR、媒体或应用运行，没有派生或联系代理。代码及文件/static/mock验证完成，实际C++/字体/呈现/OCR以同SHA云端验收为准。
