# 301：解决host协助窗口按钮定位阻断

用户授权持续工作。本任务接续293已完成报告与d7037ac（整合8858a0f）。主代理已修GuideOverlay跳过语义与DesktopAssist参数错误为438770e；无需重做。293精确run46690853822实际为8次执行：7次等待“开启两分钟协助窗口”失败，1次正式引导语义失败。不是解码失败；注册在全部场景成功。

先读本任务、293完整报告、任务272及CloudUiScroll/CloudMediaUi/ProductionHostDeviceHarness/ControlSessionsPanel的实际逻辑。创建独立worktree C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-301-assist-button，从当前dev创建codex/oreach-assist-button-search。可修改androidApp/src/androidTest/.../media/host/CloudUiScroll.kt、media/app/CloudMediaUi.kt及必要最少测试/诊断文件；production UI只读，workflow只读。主代理已拥有媒体client Cloud_instrumentation类名单改动，勿碰。不得改注册超时、审批、测试场景或放松“可点击祖先”约束。

目标是解决当前定位阻断而非重复出一份“待查”报告。利用293已有精确archive、XML/PNG/logcat追踪UI准备与滚动容器：目标是否在当前已注册profile的ControlSessionsPanel、为何短时限前半段下探2-3次就反向回滑、滑动x落点是否在可滚动区域内、是否嵌套容器错误。如果现有现场不足定位更深根因，至少补足本次云端需要的每次查找/滑动阶段、耗时、容器边界、前后层级变化/已注册controls计数证据；并修有证据支持的不合理反向/定位行为。保持原10秒总预算（实际UiAutomator调用也应有界），不能用反复注册或延长等待掩盖错误。

先写方案/路径owner/HEAD/LF到报告control2/reports/301-android-assist-button-search.md。截图/XML沿用现有脱敏审计，只保留本轮命名与必要阶段；不记录账号口令/token。定向临时Python/内存夹具复现找到前/后、不可点击、滚动无变化/失效容器与预算终止；必要Android instrumentation只加不本机运行。限定路径commit，不推送/dispatch、不派生或联系其他代理。交付根因、实际修复与必须新cloud run补的证据。

主代理整合补充：已全文审阅5文件与报告，新增CloudUiSearchTest必须进入实际云端类名单。允许主代理仅修改 tests/media/android-client/cloud_instrumentation.sh 的 -e class，加入该类并保留既有四类、退出码与产物门槛。先核对该脚本LF/diff，修改后用bash静态语法解析和Python核对每类真实存在；不运行adb。
