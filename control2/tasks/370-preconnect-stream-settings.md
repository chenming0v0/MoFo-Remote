# 370：连接前流配置入口与失败后的显式恢复

待344最终交付、复审关闭并交还phone/desktop写集后，由主代理实施或再派独立代理；不要提前改344文件，也不联系运行代理。前置源码359已合入公共合同与会话内“下次连接”控件，351 Windows已消费，352 Android进行中。

现实场景：用户在支持高档的主机上保存120FPS后，连接另一台只支持30FPS的主机；真实start会拒绝超能力设置，现会话内编辑入口在canPresent之前不可用。因此需要在原型已有的连接确认/设备详情入口提供连接前设置，以及错误页明确允许把下一次设置恢复默认；不能静默降档/自动重新批准。所有操作仍通过UiAction.SaveNextStreamConfiguration和同一S0 store，角色/授权/Surface规则不变。

参考路径：app/commonMain/ui/phone/business/PhoneRouteModals.kt的连接确认，ui/desktop/DesktopConnectModals.kt；phone/desktop设备页中的连接方式选择；公共ui/session/RemoteNextStreamControls/RemoteStreamConfiguration、ui/integration/UiContract/UiActions/UiRuntime、domain/StreamConfigurationPolicy/Owner/Store。原型C:/Users/HEI/Desktop/MoFo-Remote(3)/js/page-device.js、session.js、phone-session.js只读。先按344新截图与批准D019/D025确定最小入口位置，保持原排版，不能随意重设计。

未取得可信offer前明确是偏好：共享save只做结构/产品策略校验，不能展示所有候选已获当前主机支持。取得本次可信能力后逐tuple禁用；上一会话证据不冒充新主机能力。保存只更新next，不改活动submitted/confirmed，当前流设置仍不支持即时切换；默认按钮明确保存720p30/8000、随后仍由用户再次连接和对端批准。旧revision冲突提示重读，不静默覆盖新选择。

先写方案、确认源码/LF/diff，再在新的temp工作树实现。增加实际共享UI交互/状态回归覆盖开始前保存、拒绝后恢复默认、切换目标时旧能力不沿用、保存不自动重试/批准、成功后采用新冻结参数。全部编译/浏览器/媒体只在云端，本机仅Python文件/静态/mock与Git。禁止clean/reset--hard/rm-rf、禁止覆盖WIP；持久任务和限定提交/报告遵循当前规则。
