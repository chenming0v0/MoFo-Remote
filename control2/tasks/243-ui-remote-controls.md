# 243：完整远控界面接真实画面与输入回调（D组）

完整读取本任务、control2/CLOUD-ONLY.md、UI-REQUIREMENTS.md和reports/227-prototype-parity-audit.md（F02/F03与D组）。原型 C:/Users/HEI/Desktop/MoFo-Remote(3) 只读，严格沿用现有高保真页面/布局。用户已授权继续全部工作。所有shell fastctx on hei1491，不开或联系子代理，压缩后重读。

## 唯一源码工作树与边界

C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui，分支codex/prototype-parity-20261201。53cd29d已保存43个原始UI文件。主Chenova-Oreach的原件禁止改。报告写主根control2。禁止本机构建、运行应用/媒体/模拟器/cargo/gradle/npm/java/adb，只编辑和Python静态/文件/AST/hash。不要push/调度CI。

独占ui/session/*.kt（明确排除Glyphs.kt，归241）、ui/keymap/*.kt、ui/desktop/DesktopRemoteWindow.kt，可新增commonTest/ui/session子目录。不能改domain、model/shell/入口、业务页面、theme/components、Gradle、engine/ABI/decoder。240在同UI工作树接真实stores和根入口（A组），241只管公共视觉；主代理修guide。保持所有签名变更和待调用清单在最终报告，无需联系运行代理。

## 目标与可用能力

现有PhoneRemoteScreen完整横屏/工具/键位已经写好但无调用者，PhoneStage仍示例绘图，输入多为echo。桌面RemoteWindow也用DArt/固定统计。MediaStore现有真实setVolume/setInputEnabled/setFullscreen/stop与state，平台原生surface已处理鼠标/触摸；除此不要猜可用API。240会提供真实状态和根入口，D组先做好正式可调用的组件合同与完整内部接线，主代理在A完成后接根。

1. 先追踪remote/keymap现有代码和原型phone-session.js、session.js、keymap.js及CSS，写具体方案到本任务，核对diff/LF。保留控件位置与完整页面，模块化拆分超过千行的文件要限定自己范围。
2. 给手机/桌面正式远控根提供真实媒体content槽和真实统计/能力输入。生产路径不得以示例桌面/配置FPS/固定丢包冒充画面与实测；样例只能显式preview。选定唯一PhoneRemoteScreen与现有desktop RemoteWindow作为正式组件，另一套DesktopRemoteWindow若保留说明用途，不能有两套混乱入口。
3. 手机键盘IME/快捷/电脑键盘、组合键、鼠标/滚轮/WASD、键位层输入通过类型明确的事件/回调输出；分清编辑拖动和真正控制，watchOnly统一禁输入；按下/抬起、取消/离开、组合键修饰释放不能卡键。原生platform adapter不在本范围，提供精确事件合同和根调用示例供A/主代理绑定，不可把echo当已发送。已有media能力可直接采用回调/真实状态，未支持设置明确不可用，不提示假成功。
4. 会话画质/FPS/码率/音量/全屏/隐藏/小窗/最小化/恢复/退出使用实际可用回调；配置值与实际统计分开。切线为下次连接或明确断开重连，不能改标签提示“无中断”。2–500Mbps对数映射保留。最小化保持会话，退出须宿主真正stop并以状态结束，不能立刻丢失资源所有者。
5. Keymap保存/取消和编辑/运行边界保留；持久化采用注入存储接口，不改domain或假设平台文件系统。已有布局数据在原型范围内映射，不新增与用户无关功能。
6. 写有意义的Kotlin公共测试供云端：观看禁输入、组合键释放、编辑不发输入、保存/取消、真实统计展示和内容槽等实际风险；本机仅临时Python读取源码/调用流复现旧无回调路径与新映射。不要本机运行Kotlin。
7. 显式暂存自己的文件并提交UI分支，不push/clean/reset/全量staging。报告 control2/reports/243-ui-remote-controls.md 含SHA、文件、所有公共接口精确签名、根调用/平台桥接清单、已完成与待接项目及云端实际验收方案。主代理将在A完成后把组件接到正式入口并补平台输入。

务实：只处理本轮真实原型和交付需要，不扩展原型明确未展开的工具。静态通过不能写成真实媒体输入完成。

## D 组实施方案（2026-12-01）

已全文读取任务、CLOUD-ONLY、UI-REQUIREMENTS、227报告；核对三个原型JS、远控/键位CSS及现有session/keymap/desktop实现。独占源码无已有diff，全部LF；已在本会话scratch保存逐文件基线和哈希。主Oreach与原型保持只读。

1. 保留手机72dp右栏、300dp操作面板、74%键盘、16:9舞台及桌面42dp标题栏/控制中心布局。拆出键盘、指南和键位编辑选择器，单文件控制在千行以内。正式根固定PhoneRemoteScreen及desktop.RemoteWindow，删除未调用的session.DesktopRemoteWindow重复根。
2. 新增UI层会话合同：必传会话信息/停止回调、可空能力回调、宿主确认的运行状态、独立实测统计、必传mediaContent槽及surface选项。示例绘图仅显式Preview函数；配置和实测分离，缺测显示待采集。质量/FPS/码率、音量/全屏/窗口及其他能力缺回调时不可用；线路只请求下次连接配置，当前路径不变。
3. 新增类型输入事件及统一控制器：键/鼠标按下与抬起、Unicode文本、滚轮、相对移动；按输入来源跟踪组合键和多指持有，逆序释放；watchOnly、编辑、失焦、最小化、停止、离开/取消均阻止新输入并释放。原生画面鼠标/触摸交给content适配器，通过明确选项合同避免重复派发。键盘、快捷键、鼠标、WASD及键位层统一接控制器。
4. Keymap以注入存储接口读取/保存完整快照，取消回滚全部草稿，保存失败保留编辑状态并显示错误。编辑拖动不发送输入；保留3D、透明度/尺寸等原型控件，平台相关能力按合同声明。
5. 添加commonTest/ui/session定向Kotlin测试；本机仅Python读取原/新源码与内存夹具复现输入释放、watchOnly、编辑隔离、保存取消、统计、内容槽与对数码率，并用tree-sitter语法检查和git diff --check。不运行Kotlin/应用/构建。
6. 复查独占diff并显式暂存本组文件提交UI分支；不push/触发CI。最终报告列SHA、准确行号、完整公共合同、正式根调用示例、平台桥接待接项及真实云端截图/输入/停止验收矩阵。
