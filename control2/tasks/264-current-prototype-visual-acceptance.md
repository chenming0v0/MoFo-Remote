# 264：修复后的同根预览云端构建与视觉验收

用户授权持续实施。262证据报告已全文审阅并关闭；其中两处共享错误主代理71ee673已修，随后c7ce90d又修commonTest的RemoteInputEvent泛型。两次更新都已推送并更新主仓gitlink，当前真正待验的主仓源码为e1932aa42a300a1151e6118b795d06b56f6a07c5，Oreach为c7ce90dde61bd52fca4ba3f604cd62bf7f5836c1。当前prototype push run46661831954、PR46661843990运行中；不要再监控已结束的262旧run。

继续沿262任务的唯一写范围与CLOUD-ONLY约束，先完整读本任务/262/最新源码，压缩后重读。主代理正在Oreach共享测试和媒体，260在设备撤销，263在Android debug/androidTest正式根测试，不要修改任何Oreach工作树或gitlink，不联系运行代理、不开子代理。

本任务目标是按当前编译修复后的实际云端结果继续修预览自身的构建/浏览器/截图问题，得到真正图像后亲自与原型对照。148用例、111业务图、64对照及精确合同不变。若共享测试又出现Oreach错误，保留完整具体错误供主代理；可以继续查预览范围的独立问题。仅依赖网络故障允许一次同SHA失败job重跑，不能重试断言刷绿。所有构建/浏览器仅云端，本机Python AST/hash/文件/归档，允许查看已下载真实云端截图。若主代理在期间又更新gitlink，读取最新主仓GitHub dev的run与实际SOURCE SHA，并跟随最新对应run，不再对旧run反复交报告；不得猜测成功。

先追加方案与LF/diff检查。限定自有路径显式提交、不push/调新CI、不部署，主代理统一触发；没有预览可修的问题时交确切阻塞证据。交付control2/reports/264-current-prototype-visual-acceptance.md，记录代码SHA、云端run/attempt及源码绑定、实际审图和未完成项；坚持读取实际图片，静态计划不算像素验收。

## 实施方案（264）

1. 核对 GitHub dev 最新提交和 prototype push/PR 对应 run，保存 run/attempt、job、实际 checkout SHA 与 Oreach 来源；若集成继续推进，跟随新来源。
2. 阅读最新构建/测试日志与必要诊断制品，区分预览可修故障和共享 Oreach 故障；仅在指定预览范围修确定问题并保留全部验收门槛。
3. 若取得云端图像，按同尺寸、主题、场景核对应用与原型；只读下载图像，不在本机启动应用或浏览器。无图时明确记录阻塞阶段及具体错误。
4. 用 Python 静态/AST/hash/归档和 Git 检查验证自有改动，显式提交方案、证据、修复和报告；不推送、不调度新 CI、不改 Oreach 或 gitlink。

5. 当前 run 的 Kotlin 编译已通过，wasmJsNodeTest 在 Skiko 的浏览器专用 Wasm 初始化时失败。共享测试改用 wasmJsBrowserTest/Karma/云端 Chromium，提前安装锁定 Playwright 浏览器；同步 XML 与制品路径并验证旧 Node 结果不能代替新测试结果。
