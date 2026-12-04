# 242：引导先开场景再找目标，并提供持久化适配（主代理）

在 .local/wt/ui 独立UI工作树实现，原型MoFo-Remote(3)只读。227审计确认GuideHost.advance在moveTo/setScene之前跳过未注册目标，设备引导从1直接跳到5；当前已有1400ms等待布局目标effect，应该利用它而非提前跳过。

方案：advance只移动一步，让moveTo打开场景；登记遍历方向，缺失目标超时后按当前方向移动，保证返回不反向。保持原有登录/TS/need筛选与1400ms截止；不影响媒体和业务入口。新增SecretGuideSeenStore复用现有SecretStore read/write保存已读key，供240根入口完成后主代理接入。现有DesktopGuideSeen不在运行中改接口，待A组完成统一替换。引导切线说明改为下次连接/明确重连，符合UI-REQUIREMENTS28。

独占ui/guide/**，不改240的model/shell/入口或241的theme/components，暂不实施scan。先读源码和diff/LF，Python提取真实DEVICE步骤复现原1→5→6和修复1→2→3→4→5→6；覆盖返回时缺失目标、前进缺失目标、已读存储/重置。禁止本机编译或应用，仅文件检查。提交UI分支自己的文件，不push。
