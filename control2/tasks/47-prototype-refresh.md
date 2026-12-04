# 47：共享原型编译修复与新UI适配

根 C:/Users/HEI/Desktop/MoFo-Remote(2)。用户已授权直接实现。先读control2/reports/18-prototype.md、40-shared-ui-refresh.md、UI-REQUIREMENTS.md；读取现有design-preview和实际Oreach app/commonMain。40已最终完成，共享UI所有新代码即将由主代理提交。

唯一可写：design-preview/**、根.github/workflows/prototype-control2.yml、control2/reports/47-prototype-refresh.md。不改Oreach共享源/平台源/版本库、不改其他根工作流、不得Git写、本地编译、联络/再派子代理。shell只用fastctx。

1. 修复云端run46231238431的配置失败，日志.local/control2-ci/prototype-46231238431.log：FAIL_ON_PROJECT_REPOS禁止Kotlin的Node下载仓库。CI已有setup-node22.14；核对当前Kotlin2.4.21官方EnvSpec配置，优先使用CI已安装Node，合理处理Yarn而不是简单关掉仓库验证导致主依赖丢失。文档https://kotlinlang.org/docs/js-project-setup.html，实际固定插件源码可查。
2. DemoEngine/MemorySecretStore等适配40报告的账户/设备/来源接口与未登录、官方/自建两身份、线路状态。不往实际应用放演示数据。注入官方演示profile；保留永久醒目演示标识。
3. 新四导航、深色卡片/渐变、线路与身份弹层、在线离线列表：适配Playwright语义定位和场景，保证Win1440x900/Android390x844均有截图与交互验收，页面不复制正式UI。不要把不可用线路伪造为已实用。
4. package-preview BUILD-INFO补run_attempt，完整归档所有隐藏文件及哈希；预览包只云端编译后产生。

输出精确改动/CI命令/预期场景报告。主代理提交并在GitHub执行，结果失败后另轮修。不要等待主代理执行才能结束此代码任务；完成静态检查即可交付，明确编译未执行。务实原则，只报实际影响的问题。
