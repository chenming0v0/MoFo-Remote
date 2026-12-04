# 375：原型修复后云端验收跟进最终报告

日期：2026-12-02（北京时间）。本任务已完成指定两轮终态跟踪、精确取证、64组三联原图目视、允许范围修复及本机静态验证。**根781b489的完整原型验收仍未通过，不能报告视觉100%。**

## 交付结果与提交

- 修复提交：`7f1fe80868809cbf190729fd6836067ae247b004`，`fix: 修正预览弹窗定位并补齐滚动可达性验收`，15个精确路径，均在root预览QA及必要Python合同检查范围。
- 证据提交：`26dbdc30abc7781af4bbc9d66b8ff420f62e3852`；三份索引为 `cloud-evidence-46746413318.json`、`cloud-evidence-46746428828.json`、`cloud-images-375.json`。
- 独占工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/root-375-prototype`，分支 `codex/prototype-post-repair`，基线 `781b489d39410e4680f85d90c1e55626cb18534d`。
- 两轮已有21项JS回归（原8+344新增13）全部实际通过，48类289项共享浏览器测试全部通过，46必需类和2类预览测试齐全。
- push交互116/148、业务图69/111；PR交互117/148、业务图70/111。各有64/64完整app/reference/difference，像素均未通过。
- 64组192张矩阵原PNG已逐张目视，另看3张重点业务原图；两轮192张矩阵PNG逐张SHA256完全相同，逐轮来源侧车和业务图计数独立记录。
- 65项Python检查通过；10份本轮真实ARIA的28项回放通过。**本次新修复、新10项JS和14处矩阵后续可达性操作尚未云端执行**，交主流程统一整合推送。

## 精确运行和归档来源

固定API head：`781b489d39410e4680f85d90c1e55626cb18534d`。根tree：`8a86916455f345eef66c2fffa0b4e98e6b5b8ae2`。Oreach gitlink：`eb4a2fcf827c727c196452cb4f89b9dba6134b91`。

| 来源 | run/attempt | prototype job | 实际checkout | 终态 UTC |
|---|---|---|---|---|
| push | [46746413318/1](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46746413318/attempts/1) | 142997390146 | 781b489d39410e4680f85d90c1e55626cb18534d | failure，2026-12-01 22:07:44 |
| PR | [46746428828/1](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46746428828/attempts/1) | 142997476388 | 4a61a3dfd4b04b051c05a943531478efeb9878ea | failure，2026-12-01 22:02:58 |

PR的merge commit API已确认父提交包含指定head，tree与指定head相同。两轮都通过源码预检、JS回归、共享构建/测试及资料组装，失败于 `Exercise official roots, four sizes, assets and prototype references`；成功制品打包步骤因前置失败跳过。此次不是429/插件下载失败。

| 来源 | 精确artifact ID | bytes / files | API digest与ZIP SHA256 |
|---|---|---|---|
| push | 15545239148 | 61,771,579 / 1955 | 24ea6d31bd5c6f6b5d200b7ebb2ea91ca3df2f20b4dfa5fabc56cb25ee0beb37 |
| PR | 15544812495 | 62,301,105 / 1956 | 58c349abc88f2a6e2663660a8218f1c20f5bc9e7309a6cc952d64aa9fc9d75d9 |

- 两包全部ZIP CRC通过；每个成员SHA256、精确API JSON摘要和所有测试结果均在各自证据JSON内。
- 161份commonMain Git blob逐字节hash与shared-source-before、BUILD-INFO一致；聚合SHA256 `a06032e015f3adf1d172bb28c888f58b798699db41a70f9324072a69ac78ba28`。两根立即读取 `.collectAsState().value` 仍存在。
- 每轮377份已跟踪BUILD-INFO来源与固定Git对象一致；gradlew.bat按既有eol=crlf规则核验。生成的 `design-preview/kotlin-js-store/wasm/package-lock.json` 在失败包没有原文件，记录的SHA256为 `bec5d5b7b7759883c0be9d844340250a55cbef055c921adcaeb5ccd1a5e4d52a`，无法逐字节复验该生成文件。
- 36份原型原文件在只读 `C:/Users/HEI/Desktop/MoFo-Remote(3)` 与根仓reference快照均符合source-manifest。
- push163份、PR164份截图metadata逐项核对run/attempt/root/Oreach/shared摘要、视口、场景和实际根；每轮64份comparison绑定参考来源和状态，所有图片PNG尺寸正确。
- push日志ZIP SHA256：`c1a52b75c163c6154ca9c1a7c75a96eb8bf1d9da4903e4ddbd0bf631b16f1c73`；PR：`205c55943e261ce66c1cdc5a1c65351d8f938a76b685b0a2bf40150f4889271a`。

## 148项交互逐套结果

无skipped、flaky或重试替代通过。完整148项标题、状态、失败类别和证据目录保存在每轮JSON。

| 测试套 | 必需 | push通过/失败 | PR通过/失败 |
|---|---:|---:|---:|
| preview.spec.mjs | 17 | 17/0 | 17/0 |
| accounts.spec.mjs | 10 | 1/9 | 1/9 |
| control-plane.spec.mjs | 8 | 0/8 | 0/8 |
| tailscale.spec.mjs | 6 | 1/5 | 2/4 |
| tailnet-media.spec.mjs | 6 | 0/6 | 0/6 |
| passwords.spec.mjs | 2 | 0/2 | 0/2 |
| guide.spec.mjs | 2 | 2/0 | 2/0 |
| assets.spec.mjs | 30 | 30/0 | 30/0 |
| visual.spec.mjs | 64 | 64/0 | 64/0 |
| assistance.spec.mjs | 2 | 0/2 | 0/2 |
| window.spec.mjs | 1 | 1/0 | 1/0 |

## 本轮失败定位与允许范围修复

| 实际首失败类别 | push | PR | 处理 |
|---|---:|---:|---|
| 手机登录弹层撞上背景同名按钮 | 10 | 10 | 官方登录有4个“登录”、TS多身份有2个；按完整弹层标题限定唯一子按钮，保留Canvas坐标输入。 |
| 后续提示/标题/设备合并文本 | 8 | 8 | 登录错误/标题、指纹确认、TS等待授权使用实际面板/合并文本；设备用真实合并名称，正向与消失断言同步修正。 |
| 密码账号定位/身份名称 | 2 | 2 | 手机账号面板内唯一无名眼睛；家庭选项使用真实实例名；桌面选项保存后自动关闭，手机点确定。 |
| 正确“连接”按钮禁用语义缺失 | 7 | 7 | 保留toBeDisabled断言；正式组件/Compose语义映射交主流程。 |
| Tailnet可用候选被direct_udp条件阻断 | 4 | 4 | 源码与实际请求/点击/截图已定位；不伪造direct_udp能力，正式状态条件交主流程。 |
| Windows TS三身份登录点击未发请求 | 1 | 0 | 精确记录一次真实点击与输入，PR同项通过；现有证据不能断言具体原因，保留待验。 |

这20项已修的是首失败原因，不能折算为新run通过20项；后续登录/注册/退出、密码切换与取消仍需实际走完。

修复文件（相对于独占工作树）：

- `design-preview/qa/{semantic-locators,interactions,flows,identity,title-controls}.mjs`：面板范围、真实输入、密码眼睛与身份流程。
- `design-preview/qa/{accounts,tailscale,passwords}.spec.mjs`：对本轮实际合并语义修正后续断言，保留请求、禁用、脱敏和场景。
- `design-preview/qa/fixtures/semantics-46746428828.json`、`post-repair-semantics.test.mjs`、`semantic-locators.test.mjs`、`geometry.test.mjs`：10份真实树及云端回放接线，原8+13项仍保留。
- `design-preview/qa/reachability.mjs`及`visual.spec.mjs`：原三联完成后增加14处操作，覆盖手机/横屏请求入口、横屏设备去登录和紧凑桌面伙伴输入；真实鼠标/滚轮/键盘，检查实际弹层打开。
- `design-preview/scripts/test_qa_contract.py`：同步精确TS弹层登录调用，并继续检查waitEnabled及toBeEnabled链路。

## 正式源码问题与主流程交接

以下行号绑定Oreach `eb4a2fcf827c727c196452cb4f89b9dba6134b91`。本任务没有修改这些正式文件，也没有联系370或其他代理。

1. **Tailnet连接被无关能力条件阻断。** `control-plane-windows-C05-Tailnet选线绑定目标、route-id和明确确认` 中，routes返回有效30秒候选；21:29:08.085 UTC真实选中，21:29:12.531在Canvas坐标(861.5,522)点击连接，connect计数仍0。原图：`C:/Users/HEI/.fastctx/world/conversations/codex-c8a179ec/scratch/375-46746428828-artifact-15544812495/qa/test-results/control-plane-windows-C05-Tailnet选线绑定目标、route-id和明确确认/windows-route-selected.png`，已勾选候选而按钮呈禁用色。`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ConnectionState.kt:55` 把canStart绑定direct_udp；`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopConnectModals.kt:80` 和 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneBusinessContract.kt:18` 依赖此条件。真实info/双槽为direct_udp=false；四个Windows尾部连接/取消/超时用例因此未发请求。源路径和完整DTO、坐标在两轮结果目录同名文件中。

2. **禁用的连接控件未向当前Wasm ARIA正确暴露disabled。** unsupported/过期/协助7项均在正确“连接”节点上toBeDisabled得到enabled；failure.aria也无disabled。正式 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneComponents.kt:234`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopComponents.kt:190` 使用clickable(enabled)，对应连接门控为 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneRouteModals.kt:102` 和 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopConnectModals.kt:80`；本轮只能证明视觉/行为门控与DOM语义结果不一致，具体Compose映射原因需主流程核对。定位器没有改为背景连接按钮，原禁用断言未删除。

3. **手机服务器行被整宽登录按钮挤掉名称/说明。** `phone-{Dark,Light}-signed-out-servers`三行及success的TS行均可目视复现。代表应用原图：`C:/Users/HEI/.fastctx/world/conversations/codex-c8a179ec/scratch/375-46746428828-artifact-15544812495/qa/test-results/visual-C10-C11-phone-Dark-signed-out-servers-原型对照/phone-Dark-signed-out-servers-app.png`；同目录reference/difference齐全。正式 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneComponents.kt:282` 的PhoneMiniButton内层fillMaxSize消耗行剩余宽度，同文件PhoneRow在348行的加权文字列因此被挤压；调用为 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneServersPage.kt:235`、262。参考 `C:/Users/HEI/Desktop/MoFo-Remote(3)/js/page-servers.js:62`与89使用右侧短按钮，名称保持可见。

4. **横屏“我的”页边距不一致。** 四组landscape深浅/未登录成功皆为应用16px对参考42px（760px居中列）。代表原图：`C:/Users/HEI/.fastctx/world/conversations/codex-c8a179ec/scratch/375-46746428828-artifact-15544812495/qa/test-results/visual-C10-C11-landscape-Dark-signed-out-mine-原型对照/landscape-Dark-signed-out-mine-app.png`。正式 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneMinePage.kt:30` 独立固定padding16；参考 `C:/Users/HEI/Desktop/MoFo-Remote(3)/js/pages.js:80`使用原型page布局。该问题独立于D019密码行。

5. **其余明确视觉差异。** 桌面空态玻璃卡缺参考blur/saturate效果，正式 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopDevicesPage.kt:226` 对参考 `C:/Users/HEI/Desktop/MoFo-Remote(3)/css/pages.css:225`；代表 `desktop-Dark-signed-out-devices`。协助输入/按钮宽度正式 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopAssistPage.kt:110` 为weight+180dp，参考 `C:/Users/HEI/Desktop/MoFo-Remote(3)/js/desktop-pages.js:139` 呈320px+120px；设置首行相对参考约下移25px，正式 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopSettingsPage.kt:35` 对应参考 `C:/Users/HEI/Desktop/MoFo-Remote(3)/js/desktop-pages.js:180`。设备排序、离线缩略图/字体、卡片行高等逐组见下表。生产范围留主流程按原型要求处理。

6. **push独有TS登录无请求，原因未定。** 原始目录：`C:/Users/HEI/.fastctx/world/conversations/codex-c8a179ec/scratch/375-46746413318-artifact-15545239148/qa/test-results/tailscale-windows-C04-三服务器与TS身份同时存在`。Auth Key输入18字符且界面遮蔽校验成功；22:05:18.495记录点击登录，22:05:18.498收到trusted Canvas pointerdown(816,623)，按钮实际rect=(726,598,180,50)，仍无login_auth_key请求，最后未登录、无错误。`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/business/DesktopAuthDialogs.kt:131–155`存在m.busy/ts.busy门控，但原归档没有该点击瞬间的这两个值，不能认定是忙状态竞争；PR同项成功。没有添加重试或放宽断言掩盖。

## 344重点复查结果与仍需云端验收

- 旧117双槽状态停滞没有重现：两轮各117份双槽初始化，117份历史全部含完整初态，最终设备数量成对一致；PR最大槽时差0ms，push815ms。两轮各101份最终观测仍符合初态，余16份处于交互后的实际状态。未从单次时间差推断停滞。
- 两轮各17项正式根四页面、64项视觉矩阵、2项完整引导通过；全部64参考页ready并产生三联，旧40项ready故障不再阻断。旧合并设备/空线路断言已到达，success真实四台设备可见。
- 已登录空态单一刷新：两轮的android-devices-empty-devices、android-theme-light/dark各3份ARIA均恰好一个刷新、0个去登录；深浅实际原图已查看，旧错误说明已消失。
- Windows双身份退出隔离在两轮通过；Windows TS登录退出两轮通过；Windows TS三身份仅PR通过。两端引导welcome/login-scene/跳过均实际通过。
- 本轮Canvas点击push321/PR322，键盘接受各31，可信原生事件均齐全；DTO分别3877/3763，演示零媒体/脱敏检查通过。**两轮实际wheel为0，横屏/紧凑下半部真实滚动可达性本轮未验**。新增14处拍图后操作等待云端复跑，不将静态回放算为已通过。
- D019保留主动显隐、默认遮蔽与离页清理；D025保留真实身份来源、请求与明确审批，原型验证码等已批准差异不回退。密码/取消场景本轮未全部到达，仍需修复后继续执行。

## 64组三联原图逐项目视

原图根：`C:/Users/HEI/.fastctx/world/conversations/codex-c8a179ec/scratch/375-46746428828-artifact-15544812495`。每项app/reference/difference均查看原PNG，完整路径、SHA256、比较JSON、参考文件与push同字节映射在 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/root-375-prototype/design-preview/qa/cloud-images-375.json`。以下64项均pixel_pass=false；Python只读复算全部差异PNG及changed_pixels/MAE与云端一致，MAE范围2.7787672325–20.5603242597。

| 组 | 原图 | 实际观察 |
|---|---|---|
| `phone-Dark-signed-out-devices` | 3/3已审 | 空态图片与登录按钮完整；应用标题比参考更粗且稍低，玻璃说明卡上缘约低8px、蓝色/透明度不同，差异图显示整块玻璃卡及字体轮廓差异。 |
| `phone-Dark-signed-out-assist` | 3/3已审 | 输入与登录动作完整；明确审批说明及新增“查看协助请求”属于D025业务差异，说明换行使两张卡的高度和间距不同；字体与卡边缘仍有像素差异。 |
| `phone-Dark-signed-out-servers` | 3/3已审 | 应用官方、TS、家庭三行的登录按钮占据整行剩余宽度，名称/说明在实际画面消失，参考仍显示名称和右侧短按钮；这是生产布局问题。空线路语义正确，背景/字体也有差异。 |
| `phone-Dark-signed-out-mine` | 3/3已审 | 未登录头部、六项菜单和底部声明完整；主要差异为字体粗细、扫码图标亮度及列表行高累积约6px，未见控件消失。 |
| `phone-Dark-success-devices` | 3/3已审 | 应用正确显示2在线2离线四台设备；顺序为家庭/官方、过期/手机，参考为官方/家庭、手机/过期，离线缩略图因此错位。应用另有真实刷新和分页入口；卡片起始高度和文字基线不同。 |
| `phone-Dark-success-assist` | 3/3已审 | 应用本机长ID折成三行且完整，参考长ID横向溢出；明确批准替换验证码属于D025。底部“查看协助请求”紧贴导航边界，需后续真实滚动/点击证据；当前归档无wheel。 |
| `phone-Dark-success-servers` | 3/3已审 | 官方和家庭已登录行可见，未登录TS行仍被整宽登录按钮挤掉名称/说明；空线路与“先选设备再查询”状态正确，参考空态说明仍为旧登录说明。 |
| `phone-Dark-success-mine` | 3/3已审 | 官方身份、遮蔽密码和六项菜单可见；D019新增密码行使菜单整体下移约52px，属于批准行为。头像裁切/字体粗细及菜单累计行高仍有像素差异。 |
| `phone-Light-signed-out-devices` | 3/3已审 | 浅色空态内容完整；同深色，标题基线和玻璃说明卡位置/透明度不同，底部图标文字有字形差异；未见按钮丢失。 |
| `phone-Light-signed-out-assist` | 3/3已审 | 浅色协助输入和登录动作完整；D025审批说明减少换行并新增请求入口，使卡片高度/下缘不同；字体和导航图标仍有差异。 |
| `phone-Light-signed-out-servers` | 3/3已审 | 浅色也复现三个整宽登录按钮挤掉官方、TS、家庭名称/说明；与深色同一真实生产布局问题，空线路文字存在。 |
| `phone-Light-signed-out-mine` | 3/3已审 | 浅色未登录头部和菜单完整，扫码图标比参考更深；主要差异为字体、六行累计高度约6px和底部声明位置。 |
| `phone-Light-success-devices` | 3/3已审 | 浅色正确显示四台设备；顺序与参考不同，应用离线缩略图明显淡化为浅灰，参考仍保留较深图像。刷新/分页按钮使页面下部不同，标题与卡片起始位置也有差异。 |
| `phone-Light-success-assist` | 3/3已审 | 浅色长ID三行完整、批准方式符合D025；参考长ID横向溢出。应用底部请求按钮靠近导航，当前仍缺真实滚动点击证据，不能据此判已验可达。 |
| `phone-Light-success-servers` | 3/3已审 | 浅色成功态的未登录TS行名称/说明被整宽登录按钮挤掉，官方和家庭已登录行正常；卡片高度、空态说明与参考有差异。 |
| `phone-Light-success-mine` | 3/3已审 | 浅色成功账号、密码遮蔽行及菜单完整；密码行带来的下移按D019保留，头像裁切和字形、列表高度仍不同。 |
| `landscape-Dark-signed-out-devices` | 3/3已审 | 横屏应用与参考都只显示470dp主图上部，登录说明/动作在首屏下面；应用图像更暗、标题基线略低。原归档无滚轮，登录可达性须追加真实动作验收。 |
| `landscape-Dark-signed-out-assist` | 3/3已审 | 横屏伙伴输入可见，登录按钮下部被固定导航边界裁切，主机卡与请求入口在首屏以下；参考也有首屏裁切，D025文字不同，不能仅凭首屏判断不可达。 |
| `landscape-Dark-signed-out-servers` | 3/3已审 | 横屏未登录空线路卡与去登录动作完整；玻璃渐变/纹理、说明和标题位置不同，登录列表从导航下方开始，本图不能验证列表控件可达性。 |
| `landscape-Dark-signed-out-mine` | 3/3已审 | 应用“我的”横屏内容使用左右16px，参考为居中760px内容左右42px，头像与菜单整体外扩26px；前三项菜单可见，其余在首屏下方。该页横屏边距与其他页面不一致。 |
| `landscape-Dark-success-devices` | 3/3已审 | 横屏首屏显示两台在线设备，第二张部分进入导航边界；实际四设备语义齐全。应用家庭在前、参考官方在前，卡片起始高度相差约5px，未把离屏设备记为缺失。 |
| `landscape-Dark-success-assist` | 3/3已审 | 横屏成功态输入框完整，开始远控按钮首屏只露上部、主机卡和请求按钮离屏；两者说明按D025不同，卡片/文字基线有少量偏移，实际滚动仍待新增验收。 |
| `landscape-Dark-success-servers` | 3/3已审 | 横屏成功态正确显示无候选及“查看”，参考仍用登录型说明；玻璃卡纹理/标题基线和按钮位置不同，服务器列表在首屏下方。 |
| `landscape-Dark-success-mine` | 3/3已审 | 横屏成功“我的”同样左右16px对参考42px，头部和菜单外扩；密码遮蔽行按D019保留并使菜单下移，首屏仅前两项。头像裁切与文本字形也不同。 |
| `landscape-Light-signed-out-devices` | 3/3已审 | 浅色横屏空态主图上部可见，说明和去登录均在首屏以下；标题基线和图像渐变亮度不同，未取得实际滚动到登录动作的证据。 |
| `landscape-Light-signed-out-assist` | 3/3已审 | 浅色横屏输入框完整，登录按钮下部被导航裁切，主机卡和请求入口离屏；说明按D025不同，卡片与标题基线偏移约2–4px。 |
| `landscape-Light-signed-out-servers` | 3/3已审 | 浅色横屏无候选卡和去登录可见，背景/玻璃纹理、说明与按钮位置不同；登录列表在首屏下方，本图不能证明其可达性。 |
| `landscape-Light-signed-out-mine` | 3/3已审 | 浅色横屏“我的”也有16px对42px边距差异，头像/菜单外扩；前三行可见，其他条目在首屏下方，字体和图标深浅不同。 |
| `landscape-Light-success-devices` | 3/3已审 | 浅色横屏首屏两台在线设备可见，应用家庭/官方与参考官方/家庭顺序不同，第二卡下部进入导航边界；四设备状态已由同轮侧车核对。 |
| `landscape-Light-success-assist` | 3/3已审 | 浅色横屏成功协助首屏输入框完整、开始远控按钮部分被导航覆盖，主机卡与请求按钮需滚动；D025说明不同，字形和基线有差异。 |
| `landscape-Light-success-servers` | 3/3已审 | 浅色横屏成功线路卡无候选与查看状态正确，说明是正式先选目标流程；玻璃背景/纹理、字体基线与参考不同，列表仍在首屏以下。 |
| `landscape-Light-success-mine` | 3/3已审 | 浅色横屏成功“我的”左右16px对42px差异持续，D019密码行使菜单下移；身份与遮蔽状态正确，头像裁切和字体有差异。 |
| `desktop-Dark-signed-out-devices` | 3/3已审 | 1440桌面空态完整，820px正文列位置一致；应用空态玻璃卡比参考更透明/偏灰，参考有鲜明粉蓝渐变，主图与标题下移约3px。侧栏主类图标颜色、选中条和通知头像表现也不同。 |
| `desktop-Dark-signed-out-assist` | 3/3已审 | 桌面未登录输入/登录按钮完整；D025请求入口和审批说明保留。应用输入框约584px、按钮180px，参考输入320px、按钮120px，分隔线及两卡高度不同，不能算像素一致。 |
| `desktop-Dark-signed-out-servers` | 3/3已审 | 桌面三种服务器名称/说明均可见，没有手机整宽按钮问题；应用登录/自建卡行高累计更大，底部约比参考低18px，空线路玻璃纹理和字体不同。 |
| `desktop-Dark-signed-out-mine` | 3/3已审 | 桌面设置按真实浏览器能力显示自启/防休眠不可用与刷新，参考是静态开启开关；不能伪造平台支持。应用tabs下横线及首行比参考低约25px，主题分段控件宽度也不同。 |
| `desktop-Dark-success-devices` | 3/3已审 | 桌面正文含本机与四台远端，侧栏也完整更新；远端排序与参考不同，应用本机显示“引擎已就绪”及新增分页入口。行高/文字基线、来源标签和侧栏图标存在差异，无旧空态停滞。 |
| `desktop-Dark-success-assist` | 3/3已审 | 应用长ID两行完整，参考单行右端裁切；D025账号监听/审批请求区域使首卡明显增高。伙伴输入与连接仍完整在1440首屏，输入/按钮宽度、卡分隔线和字体与参考不同。 |
| `desktop-Dark-success-servers` | 3/3已审 | 桌面成功态三种来源名称完整，空线路与待选设备正确；参考侧栏仍为未登录。应用额外HTTPS待测速状态、行高和玻璃卡样式不同，未出现手机登录按钮挤占现象。 |
| `desktop-Dark-success-mine` | 3/3已审 | 成功设置页侧栏四设备和头像完整；系统能力不可用状态保留。首行与参考约25px纵向偏移，主题段宽度、字形和设备顺序不同。 |
| `desktop-Light-signed-out-devices` | 3/3已审 | 浅色桌面空态完整；820px主列匹配，玻璃说明卡颜色透明度明显弱于参考粉蓝渐变，主图/标题约3px纵移，侧栏图标与选中条不同。 |
| `desktop-Light-signed-out-assist` | 3/3已审 | 浅色桌面未登录协助完整；D025请求入口及说明保留。输入584px/按钮180px与参考320px/120px不同，卡片分隔线、纵向位置和字形不一致。 |
| `desktop-Light-signed-out-servers` | 3/3已审 | 浅色桌面三个服务器行名称/说明完整；空线路玻璃纹理不同，登录/自建卡行高累计使末端约低18px，顶部标题和侧栏字形也有差异。 |
| `desktop-Light-signed-out-mine` | 3/3已审 | 浅色设置五项完整；真实浏览器系统设置不可用与参考静态开启不同，tabs下沿/首行约下移25px、主题段宽度不同，保留能力实态。 |
| `desktop-Light-success-devices` | 3/3已审 | 浅色桌面四台远端和本机完整，侧栏同步；远端顺序、离线文字颜色、本机“引擎已就绪”和分页按钮与参考不同，列表几何整体接近但非像素一致。 |
| `desktop-Light-success-assist` | 3/3已审 | 浅色桌面ID两行完整、两账号监听和请求入口按D025呈现；首卡比参考高约184px，下方伙伴输入完整可见，输入/连接按钮宽度和分隔线存在差异。 |
| `desktop-Light-success-servers` | 3/3已审 | 浅色成功线路页无候选、待选目标与来源登录状态正确；参考侧栏仍显示未登录。行高、额外HTTPS待测速、玻璃纹理与字体不一致。 |
| `desktop-Light-success-mine` | 3/3已审 | 浅色成功设置全部五项可见；系统能力实态、首行约25px纵向差异、主题段宽度及侧栏设备顺序与参考不同，没有内容丢失。 |
| `compact-Dark-signed-out-devices` | 3/3已审 | 紧凑桌面空态与登录动作完整，主列636px匹配；玻璃卡透明度/渐变、约3px纵移和字体不同，侧栏图标和选中条样式有差异。 |
| `compact-Dark-signed-out-assist` | 3/3已审 | 紧凑未登录协助的输入和登录按钮完整可见；应用输入约400px/按钮180px，参考320px/120px，D025说明/请求入口和分隔线使上下卡高度不同。 |
| `compact-Dark-signed-out-servers` | 3/3已审 | 紧凑线路页官方/TS名称可见；家庭行在首屏底部，应用比参考更靠下且末尾动作局部裁切。空线路纹理、卡行高与文字基线仍有差异，底部可达性不能从本图直接确认。 |
| `compact-Dark-signed-out-mine` | 3/3已审 | 紧凑深色设置五行均可见，浏览器自启/防休眠不可用状态正确保留；首行约下移25px、主题段更宽、字体和选中边条不同。 |
| `compact-Dark-success-devices` | 3/3已审 | 紧凑成功设备页显示本机及三台电脑，手机组在首屏底部；完整四设备由侧车验证。排序、离线样式、本机状态及分页与参考不同，不能把首屏裁切算缺图。 |
| `compact-Dark-success-assist` | 3/3已审 | 紧凑成功协助上半部显示完整两行ID、账号监听与审批入口；伙伴输入和连接在首屏下方，而参考首屏可见。D025功能增高不等于不可达，必须补真实Canvas滚动及输入验收。 |
| `compact-Dark-success-servers` | 3/3已审 | 紧凑成功线路页官方和TS可见，家庭行落在底边并局部裁切，参考位置略高；应用待选目标/HTTPS待测速与参考静态文案不同，玻璃卡和字体仍有差异。 |
| `compact-Dark-success-mine` | 3/3已审 | 紧凑成功设置五行可见，侧栏四设备完整；系统设置不可用按实际能力保留，首行下移、分段宽度及侧栏排序/样式与参考不同。 |
| `compact-Light-signed-out-devices` | 3/3已审 | 浅色紧凑空态主图和登录完整；玻璃卡粉蓝渐变与应用透明效果明显不同，主图和标题下移约3px，侧栏样式也不同。 |
| `compact-Light-signed-out-assist` | 3/3已审 | 浅色紧凑未登录协助输入与登录完整；400px/180px输入按钮对参考320px/120px，D025请求入口/说明保留，卡片分隔线和位置不同。 |
| `compact-Light-signed-out-servers` | 3/3已审 | 浅色紧凑线路页官方/TS可见，家庭行按钮被底部截断且受水印部分覆盖，参考家庭行略高；实际仍需滚动确认，行高/玻璃卡纹理不同。 |
| `compact-Light-signed-out-mine` | 3/3已审 | 浅色紧凑设置五项可见，真实不可用系统能力保持；约25px纵向偏移、主题切换段宽度和字体差异持续。 |
| `compact-Light-success-devices` | 3/3已审 | 浅色紧凑成功设备页本机/三电脑可见，手机组在底部，侧车四远端完整；排序、本机状态、离线文字和分页差异保留。 |
| `compact-Light-success-assist` | 3/3已审 | 浅色紧凑成功协助长ID两行完整，D025监听和请求区域增高；伙伴输入/连接处于首屏下方，参考首屏可见。当前无真实滚轮，新增可达性检查待云端执行。 |
| `compact-Light-success-servers` | 3/3已审 | 浅色紧凑成功线路页官方/TS完整，家庭行在底部部分裁切；应用实际待选目标/HTTPS状态与参考静态说明不同，玻璃纹理及行高/字体不一致。 |
| `compact-Light-success-mine` | 3/3已审 | 浅色紧凑成功设置五项完整；真实不可用系统能力、约25px纵移、主题段宽度、侧栏排序与字形差异持续，像素未通过。 |

## 111张业务图逐项清单

“有”表示该轮精确归档中存在唯一同名业务PNG及已验证来源metadata；本节不把图的存在记为整项业务通过。逐图hash见cloud-images-375.json，完整缺图清单也在各轮证据JSON中。

| 业务图名 | push | PR |
|---|---|---|
| `android-signed-out-devices` | 有 | 有 |
| `android-signed-out-assist` | 有 | 有 |
| `android-signed-out-servers` | 有 | 有 |
| `android-signed-out-mine` | 有 | 有 |
| `android-success-devices` | 有 | 有 |
| `android-success-assist` | 有 | 有 |
| `android-success-servers` | 有 | 有 |
| `android-success-mine` | 有 | 有 |
| `android-self-only-devices` | 有 | 有 |
| `android-self-only-assist` | 有 | 有 |
| `android-self-only-servers` | 有 | 有 |
| `android-self-only-mine` | 有 | 有 |
| `android-stale-identity-devices` | 有 | 有 |
| `android-stale-identity-assist` | 有 | 有 |
| `android-stale-identity-servers` | 有 | 有 |
| `android-stale-identity-mine` | 有 | 有 |
| `android-devices-empty-devices` | 有 | 有 |
| `android-devices-empty-assist` | 有 | 有 |
| `android-devices-empty-servers` | 有 | 有 |
| `android-devices-empty-mine` | 有 | 有 |
| `android-empty-devices` | 有 | 有 |
| `android-empty-assist` | 有 | 有 |
| `android-empty-servers` | 有 | 有 |
| `android-empty-mine` | 有 | 有 |
| `android-multi-identity-devices` | 有 | 有 |
| `android-multi-identity-assist` | 有 | 有 |
| `android-multi-identity-servers` | 有 | 有 |
| `android-multi-identity-mine` | 有 | 有 |
| `android-theme-light` | 有 | 有 |
| `android-theme-dark` | 有 | 有 |
| `android-login-empty` | 缺 | 缺 |
| `android-login-success` | 缺 | 缺 |
| `android-logout` | 缺 | 缺 |
| `android-account-error` | 缺 | 缺 |
| `android-account-recovery` | 缺 | 缺 |
| `android-identity-isolation` | 缺 | 缺 |
| `android-server-fingerprint` | 缺 | 缺 |
| `android-demo-official-unsupported-route` | 缺 | 缺 |
| `android-1-unsupported-route` | 缺 | 缺 |
| `android-route-selected` | 缺 | 缺 |
| `android-route-awaiting` | 缺 | 缺 |
| `android-route-expired` | 缺 | 缺 |
| `android-tailscale-login-url` | 缺 | 缺 |
| `android-tailscale-only` | 缺 | 缺 |
| `android-tailscale-logout` | 缺 | 缺 |
| `android-multi-identity-tailnet` | 缺 | 缺 |
| `android-view-pending` | 缺 | 缺 |
| `android-control-pending` | 缺 | 缺 |
| `android-view-cancelled` | 缺 | 缺 |
| `android-control-cancelled` | 缺 | 缺 |
| `android-tailnet-media-expired` | 缺 | 缺 |
| `android-password-hidden` | 缺 | 缺 |
| `android-guide-welcome` | 有 | 有 |
| `android-guide-login-scene` | 有 | 有 |
| `android-assist-source-bound` | 缺 | 缺 |
| `windows-signed-out-devices` | 有 | 有 |
| `windows-signed-out-assist` | 有 | 有 |
| `windows-signed-out-servers` | 有 | 有 |
| `windows-signed-out-mine` | 有 | 有 |
| `windows-success-devices` | 有 | 有 |
| `windows-success-assist` | 有 | 有 |
| `windows-success-servers` | 有 | 有 |
| `windows-success-mine` | 有 | 有 |
| `windows-self-only-devices` | 有 | 有 |
| `windows-self-only-assist` | 有 | 有 |
| `windows-self-only-servers` | 有 | 有 |
| `windows-self-only-mine` | 有 | 有 |
| `windows-stale-identity-devices` | 有 | 有 |
| `windows-stale-identity-assist` | 有 | 有 |
| `windows-stale-identity-servers` | 有 | 有 |
| `windows-stale-identity-mine` | 有 | 有 |
| `windows-devices-empty-devices` | 有 | 有 |
| `windows-devices-empty-assist` | 有 | 有 |
| `windows-devices-empty-servers` | 有 | 有 |
| `windows-devices-empty-mine` | 有 | 有 |
| `windows-empty-devices` | 有 | 有 |
| `windows-empty-assist` | 有 | 有 |
| `windows-empty-servers` | 有 | 有 |
| `windows-empty-mine` | 有 | 有 |
| `windows-multi-identity-devices` | 有 | 有 |
| `windows-multi-identity-assist` | 有 | 有 |
| `windows-multi-identity-servers` | 有 | 有 |
| `windows-multi-identity-mine` | 有 | 有 |
| `windows-theme-light` | 有 | 有 |
| `windows-theme-dark` | 有 | 有 |
| `windows-login-empty` | 缺 | 缺 |
| `windows-login-success` | 缺 | 缺 |
| `windows-logout` | 缺 | 缺 |
| `windows-account-error` | 缺 | 缺 |
| `windows-account-recovery` | 缺 | 缺 |
| `windows-identity-isolation` | 有 | 有 |
| `windows-server-fingerprint` | 缺 | 缺 |
| `windows-demo-official-unsupported-route` | 缺 | 缺 |
| `windows-1-unsupported-route` | 缺 | 缺 |
| `windows-route-selected` | 有 | 有 |
| `windows-route-awaiting` | 缺 | 缺 |
| `windows-route-expired` | 缺 | 缺 |
| `windows-tailscale-login-url` | 缺 | 缺 |
| `windows-tailscale-only` | 有 | 有 |
| `windows-tailscale-logout` | 有 | 有 |
| `windows-multi-identity-tailnet` | 缺 | 有 |
| `windows-view-pending` | 缺 | 缺 |
| `windows-control-pending` | 缺 | 缺 |
| `windows-view-cancelled` | 缺 | 缺 |
| `windows-control-cancelled` | 缺 | 缺 |
| `windows-tailnet-media-expired` | 缺 | 缺 |
| `windows-password-hidden` | 缺 | 缺 |
| `windows-guide-welcome` | 有 | 有 |
| `windows-guide-login-scene` | 有 | 有 |
| `windows-assist-source-bound` | 缺 | 缺 |
| `windows-native-actions-unavailable` | 有 | 有 |

## 本机验证与下一步

1. 允许的Python单测65/65通过；固定Oreach Git对象展开到scratch进行static_qa：161份shared、14处入口、48个可发现类、148计划通过。没有借用正在变化的生产工作区作为候选来源。
2. 临时 `verify_375_repairs.py`：10份新真实ARIA、28项控件/作用域/合并文本/无名图标断言通过；原真实Canvas输入代码、disabled断言、双槽门禁、原8+13JS、46必需类、148/111/64、参考原型和gitlink保护通过。
3. 对两轮原归档实际执行verify_matrix和verify_interactions：64comparison、每主题74个图标、所有真实事件/DTO/脱敏通过；不把失败的verify_suite改绿。
4. 先由主流程处理正式canStart条件、Wasm禁用语义、手机行宽等准确问题，再整合本修复统一云端跑完全部148项和111图；检查新10JS与14处可达性。仍需像素差异处理和新图审查。
5. 额外 `verify_375_blockers.py` 对两轮共8项真实记录回放：点击时Tailnet候选仍有效，真实Canvas点击成立，direct_udp=false使固定源码canStart=false，connect计数0。
6. 本任务不推送/dispatch/重跑/取消，不继续等待新的候选；两个指定run的取证与交付已结束。

证据与临时脚本目录：`C:/Users/HEI/.fastctx/world/conversations/codex-c8a179ec/scratch`。主脚本：`audit_375_artifact.py`（来源/归档/结果）、`replay_375_evidence.py`（双槽/Canvas/DTO）、`audit_375_logs.py`（实际21项JS）、`verify_375_repairs.py`（新修复Python回放）、`verify_375_pixels.py`（只读复算PNG差异）。各脚本摘要已记录。原日志与ZIP保留在该目录，可按精确artifact ID重新下载核验。

## 实施前方案与边界记录

- 任务：完整执行 `control2/tasks/375-prototype-post-repair-followthrough.md`；已全文读取 CLOUD-ONLY、344 最终217行报告、373任务、STATE最新段、预览合同及148/111/64清单。
- 实施前基线根提交 `781b489d39410e4680f85d90c1e55626cb18534d`；API commit SHA已核对；Oreach固定gitlink `eb4a2fcf827c727c196452cb4f89b9dba6134b91`。开始取证时父仓dev与该基线一致。
- 指定独占工作树 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/root-375-prototype`；分支 `codex/prototype-post-repair`，从上述根提交建立。
- 写集：该工作树 `design-preview/qa/**`、必要preview scripts/reference adapter，以及父仓本报告。正式phone/desktop生产UI归370独占；合同、gitlink、原型、baseline、manifest、像素标准不改。
- 初始父仓暂存/未暂存 `git diff --check`均通过；design-preview 143份文本 CRLF=161、裸CR=0。新增文本使用UTF-8/LF。现有261/265报告、370任务及368/371/374/375文件由原所有者维护。
- 方案：通过GitHub API确认本head最新push/PR run与attempt并跟到终态；至少3分钟轮询一次；按精确artifact id/digest/大小、ZIP CRC、checkout/head/gitlink、来源hash及实际日志/XML/图片核验。逐项统计148交互、111业务图、64组三联，逐张审阅本轮原图；用临时Python回放真实证据。
- 修复条件：只按实际JS/Kotlin/截图故障定位允许写集中的最小问题；先确认源码与LF，再精确路径commit --only。保留真实Canvas输入、disabled/状态/请求、同根双槽、46必需类及原8+新13项JS回归。
- 生产视觉问题记录精确图片/状态/文件/行供主流程；依赖429/插件下载失败记录阶段后交主流程，不自行重跑。D019密码显隐与D025明确审批差异保留。
- CLOUD-ONLY：只Git/GitHub只读、Python文件/归档/hash/静态/mock与fastctx云端图片读取；不运行本机JS/浏览器/编译，不派生/联系代理，不推送/dispatch/取消，不clean/reset--hard/rm-rf。

- 方案在任何工作树修改前已写入父仓本报告；完整读取任务、CLOUD-ONLY、344最终217行、373任务、STATE最新段与预览合同/清单。
- 已跟踪候选文本142份CRLF=0/裸CR=0；初次扫描的161个CRLF全部来自父仓未跟踪旧build诊断，不属于源码，不改该产物。所有修复及索引UTF-8/LF，diff检查通过。
- 新增可达性操作只在原图完成后执行；visual.spec原比较/像素状态/场景集合逐字节保留，只有import与末尾调用新增。
- 父仓仅维护本报告。没有修改Oreach正式UI/业务/生产代码、合同、gitlink、原型、baseline或manifest；没有派生/联系代理；本机未运行JS/Node/npm/浏览器/Gradle/Kotlin/Java/媒体/模拟器/截图，也没有clean/reset--hard/rm-rf。

## 交付检查

- 修复提交 `7f1fe80868809cbf190729fd6836067ae247b004`；证据提交 `26dbdc30abc7781af4bbc9d66b8ff420f62e3852`，分别按15条与3条精确路径 `commit --only`。
- 最终独占工作树HEAD `26dbdc30abc7781af4bbc9d66b8ff420f62e3852`；工作树和index干净，staged/unstaged及基线到HEAD diff检查通过。
- 三份持久证据重新与原ZIP全成员核对，push1955/PR1956文件摘要完全一致；148逐项结果、111业务图条目和192张矩阵图来源/摘要一致。
- 两个后台只读监测/等待任务均已自行结束；没有遗留下载或云端轮询任务。
- 父仓报告保存在本路径供主流程整合，根源码修复只存在指定独占工作树；未推送或触发新run。
