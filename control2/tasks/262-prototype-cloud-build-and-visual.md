# 262：已集成同根预览的真实云端失败修复与审图

用户授权持续实施。你已完成247，主代理已全文审阅并关闭；现在正式UI已合并推到Oreach f852fbef3871677477193d1493c9c46c27ca9dd7，主仓7c7850637d975c0dd7a6b9639bb49c2c1b021028。258已修桌面SecretGuideSeenStore，252正式远控挂载已完成；请读最新247/252/258报告、CLOUD-ONLY及本任务，压缩后重读。

当前主仓真实prototype push run46660157015、PR46660175888排队/运行中。你负责跟进这些具体run、读日志和精确小artifact，修预览自身真实失败。唯一可写源码范围仍主仓design-preview/**和.github/workflows/prototype-control2.yml，不能改任何Oreach工作树或submodule/gitlink，不能改主代理任务报告。原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。主代理正在修公共编译、媒体；260在主Oreach撤销设备入口。不得开子代理/联系运行代理。

先追加方案、检查LF/diff，遇到失败按实际日志和源码修复。保留148项用例/111业务截图/64对照及精确门槛，不能删失败/放宽像素/自动批准/伪造媒体成功，不排除正式commonMain。若shared Kotlin错误属于Oreach，记录完整路径行号和编译信息给主代理；只修预览范围。若仅Maven HTTP429等依赖网络失败，可对同SHA失败job重跑一次，不重复无限重跑。本机仅Python源码AST/hash/归档/文件检查、Git/GitHub下载编排；禁止本机gradle/npm/node/app/browser截图/媒体。可以下载并查看云端已有截图；如果当前run产出对照，亲自审阅同尺寸深浅主题图片并报告具体差异。

不push、不合并、不部署；允许上述一次依赖网络失败重跑，其他CI由主代理统一触发。按自有路径显式commit，报告control2/reports/262-prototype-cloud-build-and-visual.md记录SHA、真实run/attempt、错误/修复、审图和未完成项。请持续完成当前可做工作，不因首次排队直接结束；若被共享编译阻塞且本范围无可修内容，交付具体证据让主代理接手。

## 实施方案（262）

1. 保存指定 push/PR run 的 attempt、SHA、job、日志与精确诊断制品清单，先核对实际失败阶段，再判断是否符合一次依赖网络失败重跑条件。
2. 对照日志和当前源码，只修 design-preview 与 prototype-control2.yml 内的确定问题；共享 Oreach 编译错误记录完整路径、行号和原始信息，交主集成方处理。
3. 保持 148 项用例、111 张业务截图、64 组对照及既有通过门槛；本机只做 Python 静态/AST/hash/归档和 Git/GitHub 编排。若指定 run 产生云端截图，下载必要图片并按相同尺寸/主题审阅。
4. 显式提交自有文件，报告真实 run/attempt、修复提交、静态结果与尚待云端执行项目；不 push、不调度其他 CI、不改 gitlink 或其他任务文件。
