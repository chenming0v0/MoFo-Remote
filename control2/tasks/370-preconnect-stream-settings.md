# 370：连接前流配置入口与失败后的显式恢复

待344最终交付、复审关闭并交还phone/desktop写集后，由主代理实施或再派独立代理；不要提前改344文件，也不联系运行代理。前置源码359已合入公共合同与会话内“下次连接”控件，351 Windows已消费，352 Android进行中。

现实场景：用户在支持高档的主机上保存120FPS后，连接另一台只支持30FPS的主机；真实start会拒绝超能力设置，现会话内编辑入口在canPresent之前不可用。因此需要在原型已有的连接确认/设备详情入口提供连接前设置，以及错误页明确允许把下一次设置恢复默认；不能静默降档/自动重新批准。所有操作仍通过UiAction.SaveNextStreamConfiguration和同一S0 store，角色/授权/Surface规则不变。

参考路径：app/commonMain/ui/phone/business/PhoneRouteModals.kt的连接确认，ui/desktop/DesktopConnectModals.kt；phone/desktop设备页中的连接方式选择；公共ui/session/RemoteNextStreamControls/RemoteStreamConfiguration、ui/integration/UiContract/UiActions/UiRuntime、domain/StreamConfigurationPolicy/Owner/Store。原型C:/Users/HEI/Desktop/MoFo-Remote(3)/js/page-device.js、session.js、phone-session.js只读。先按344新截图与批准D019/D025确定最小入口位置，保持原排版，不能随意重设计。

未取得可信offer前明确是偏好：共享save只做结构/产品策略校验，不能展示所有候选已获当前主机支持。取得本次可信能力后逐tuple禁用；上一会话证据不冒充新主机能力。保存只更新next，不改活动submitted/confirmed，当前流设置仍不支持即时切换；默认按钮明确保存720p30/8000、随后仍由用户再次连接和对端批准。旧revision冲突提示重读，不静默覆盖新选择。

先写方案、确认源码/LF/diff，再在新的temp工作树实现。增加实际共享UI交互/状态回归覆盖开始前保存、拒绝后恢复默认、切换目标时旧能力不沿用、保存不自动重试/批准、成功后采用新冻结参数。全部编译/浏览器/媒体只在云端，本机仅Python文件/静态/mock与Git。禁止clean/reset--hard/rm-rf、禁止覆盖WIP；持久任务和限定提交/报告遵循当前规则。


## 主代理正式派发

344已最终交付、主代理全文复审并关闭；其产品空态修复已合当前Oreach dev `eb4a2fc`（完整SHA用git rev-parse记录，已推）。现在允许执行本任务。从eb4a2fc新建父仓.temp/agent-worktrees/oreach-370-preconnect，分支codex/preconnect-stream-settings。先写父仓control2/reports/370-preconnect-stream-settings.md的方案/基线/写集，然后直接实施。

独占phone/desktop连接确认、设备详情和必要模型动作接线，新增共享ui/session下独立PreconnectStreamConfiguration组件及其commonTest允许。尽量复用现有S0 store和UiAction，不改domain/StreamConfiguration*，RemoteSession*已由主代理接会话内控件不另复制；需要共用投影可新增小模块，不扩大已有控件几何。父仓preview/workflow/合同由主代理维护，你不要写。344下一轮代理仅root预览取证/修复，不能写你的正式phone/desktop；其他代理只媒体/协议。

入口放已有连接确认弹层内的画质设置，按原型样式完成，可收起详细选项；未知目标能力只称偏好，不用上一会话能力启用/禁用新目标。默认30恢复操作必须不触发连接/批准。保存时使用当前next revision、发生冲突给实错；保存值通过实际动作端返回后更新，不在组件伪造成功。通过独立commonTest验证双平台使用同一动作/预算换算、失败后回默认、换目标不沿用旧capability、不会调用Connect/PrepareReconnect或Stop。

写临时Python静态/内存复现脚本验证前后缺口与新测试接线，不在本机运行Compose或编译。直接在独立树修改并精确路径commit --only，最终交SHA/完整文件/报告与云端必需测试类。禁止派生/联系代理、推送/dispatch/取消任务、clean/reset--hard/rm-rf。
