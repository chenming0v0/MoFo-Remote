# 247：正式双端同根预览与原型云端对照（G组）

用户授权把高保真原型实现全部补齐并云端验证。先完整读control2/CLOUD-ONLY.md、UI-REQUIREMENTS.md、reports/227-prototype-parity-audit.md、reports/240-ui-real-state-and-entry.md、reports/241-ui-prototype-assets-glyphs.md；压缩后重读本任务。所有shell fastctx on hei1491，不开子代理、不联系正在运行代理，不push/调度CI。本机只能源码编辑、Python静态/AST/hash，不运行npm/gradle/java/浏览器应用预览/构建。先追加具体实施方案，核对当前代码与diff/LF。

## 唯一写入范围
主仓C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/**、.github/workflows/prototype-control2.yml；报告control2/reports/247-shared-root-preview-and-cloud-qa.md。源码只读参照C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui（UI分支已有4dd9306真实根及7d7b1db资源），不得改UI工作树、主Chenova-Oreach或根submodule指针。主代理最终把UI合到dev并更新gitlink后触发云端；当前旧gitlink不当新根通过证据。

原型只读C:/Users/HEI/Desktop/MoFo-Remote(3)。已有旧预览OreachApp不能验收新PhoneApp/DesktopRoot。本任务负责预览完整接入、真实可跑的云端验收脚本，主代理后续执行并看图。

## 交付目标
1. Main.kt按platform明确调用正式PhoneApp或DesktopRoot（240接口），仅适配器fixture可换，外框清晰标演示。保留真实业务store调用路径，DemoEnginePort/DemoSecretStore按domain契约提供数据，初态/失败/多身份/设备/过期等可控。不得另造页面、排除正式common源码或以计时器假装真实服务成功。
2. 按241 README接Compose资源依赖、相同Res包、customDirectory到正式共享资源；保持仓库锁定版本。原型图片、全73Glyph图集、两主题真实渲染入口可供云端截取。检查Wasm不可用的Desktop平台动作有显式预览适配。
3. 更新所有旧QA脚本的入口定位/按钮/状态断言，保留有价值业务域测试，不以删除断言降低门槛。新根登录/登出/真实action参数、设备/服务器/协助、View禁输入、引导、表单错误与恢复等对应227 C01-C11，优先可复现当前实现。B/C/D/E仍并行补齐，最终根共享接口由240冻结；报告精确列尚需主代理补的挂载和测试数据，不猜不存在方法。
4. 云端同逻辑尺寸手机390x844、横屏844x390、桌面1440x900，深浅色与缩窗；截图保存theme/platform/scenario/entry/SHA。若需原型云端参考，按实际HTML依赖仅复制所需html/css/js/图片到design-preview/reference/prototype，不复制.git、依赖、临时输出；生成来源文件hash清单，保持原型内容原样（入口基地址适配独立做），让云端同场景截原型与应用，禁止把截图差异阈值设置成无意义的大值。所有截图只云端运行。
5. prototype-control2工作流保留现有门禁与来源/制品绑定，增加必要新入口矩阵、图集与参考截图产物，失败也上传诊断。不要部署公开站点或发Release；现有明确授权的workflow行为以主代理统一判断。
6. 编写临时Python结构/参数/资源hash与用例可达检查，合理新增静态验证。最终只显式stage本任务文件，提交主仓dev（英文前缀+中文标题及详细正文），不包含主代理/其他代理文档或gitlink，不push。
7. 报告SHA、修改路径、预览实际入口/参数、fixture合同、云端命令与截图清单、尚未具备条件场景。务实只报现实缺口；不能把静态检查称云端像素或功能通过。

## 实施方案（247）

1. 保持全部 commonMain 共源编译，Main 按 platform 调 PhoneApp/DesktopRoot；接同包 Compose 资源、73 项 Glyph 分页图集与原图入口；Wasm 窗口操作明确返回预览不可用结果。
2. fixture 只在 EnginePort/SecretStore 提供账号、设备、失败和过期数据；初态默认未登录，演示数据及来源写入外框与截图元数据。保留真实 store 的输入校验、授权、零帧媒体和凭据脱敏。
3. 按当前新根可达控件重写 QA 定位与操作，用真实 Canvas 指针和键盘输入。保存旧回归用例与对应断言清单，逐项登记新根覆盖及缺失入口，完整验收门禁不把缺项算通过。
4. 从原型 index.html 的真实资源依赖复制只读快照并生成逐文件 SHA-256；适配独立入口的基地址和外框，云端为相同尺寸、主题和页面留下两组截图及差异诊断，不用宽松阈值伪造像素通过。
5. 用 clean gitlink、实际共享源码逐文件摘要及构建快照绑定制品；旧固定45文件合同迁移为完整树快照校验，保留业务合同/敏感信息检查。新增云端截图矩阵、图集、参考资源及失败诊断。
6. 本机只运行 Python 静态/AST/hash 和 git diff 检查；报告缺少的会话/引导/平台能力及云端命令，显式提交本任务文件到主仓 dev，不更新 gitlink、不 push、不调度 CI。
