# 70：共源原型适配当前真实控制面UI

工作根C:/Users/HEI/Desktop/MoFo-Remote(2)，dev2。读CLOUD-ONLY、UI-REQUIREMENTS、report61与report64、design-preview/README.md、Chenova-Oreach/app/src/commonMain实际当前源码。61已提交3594987，64修复已交回，不能使用旧40cc107接口重新跑原型。先report70写方案/行尾检查。

独占写design-preview/**及.github/workflows/prototype-control2.yml。不得改Chenova-Oreach共享UI或任何其他源码/分支。本机只源码与静态检查，不运行浏览器/Gradle/Playwright；全部构建验收只GitHub云端。不要Git写入/提交/推送、不要另派或联系代理。

适配DemoEngine/DemoBackend与入口localDevice，覆盖61新增注册/刷新设备、退出、真实控制面批准/拒绝、route_id选线、内置TS登录状态/peer、profile隔离。原型可以用标记清楚的演示状态，但必须实际点击正式共源UI，不能绕过界面修改应用内部状态伪造交互。新增接口要严格仿真实DTO；官方>自建>TS身份展示与用户置顶，默认深色、四导航、磨砂渐变不变。所有动作经过64已有真实Canvas命中与输入证据。

保留既有17组场景的功能覆盖和每平台29张截图门禁，因实际控件文字改变合理更新定位和增加必要场景；不可删断言或无条件跳过。当前云端未有64修复后的运行记录，主代理整合后触发。可以只读已有失败证据，但不需要重新追旧问题。报告准确区分演示数据、真实UI交互、真实网络/媒体三种证据；高保真预览最终需与实际应用源码同步。

交付control2/reports/70-prototype-current-control-plane.md：改动、DTO对照、云端命令、预期截图/测试清单、待验项。源码修改必须模块化，按现实路径验证，编写静态或云端临时复现脚本，不堆无关测试。
