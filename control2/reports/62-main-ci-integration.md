# 62：主流程CI集成记录

## 方案（修改前）
2026-11-29：核对真实云端日志后，更新旧Tailscale测试：空输入应invalid_input，合法snapshot在尚未配置时unsupported；未知方法仍保留unsupported检查。Windows host crate整体限定Windows目标，跨平台工作区不编译Windows专属实现，Windows job仍编译与执行该crate测试。引擎更新固定Ornova f1ba4df（媒体版三平台已绿），锁后续以本次云端生成物回填。

Windows安装器失败是jpackage内部light.exe103，失败后工作目录已被插件删除，重放因缺JAR无法诊断。采用官方插件AbstractJPackageTask.verbose属性让首次实际执行输出完整日志，移除无效重放。先保留实际配置，依据新日志修根因。

根原型保留演示水印，banner改覆盖定位使Canvas原点一致，修滚动定位可见中心和嵌套button选择；不减少既定17组验收。工作区diff --check通过，源LF。所有编译/应用运行在GitHub，不本机执行。
