# 82：正式APK/EXE包含全部真实媒体运行库与来源许可

工作根C:/Users/HEI/Desktop/MoFo-Remote(2)，实现Chenova-Oreach，分支dev2；禁止main/dev/另一目录。先读CLOUD-ONLY、任务66/67/74/75报告（只读，75尚运行）、contracts/media-v1.md、scripts/media/README.md、现有windows/android workflow与stage/verify。先写方案核对源码与diff/CRLF，用户已授权。禁止Git写入/推送、联系或派遣代理。仅GitHub云端编译和应用运行，本机只编辑/静态/归档/hash，不装运行任何应用/模拟器/驱动/runner。

立即目标：现有windows-control2/android-control2发布包仍可能只带引擎/JVM，正式媒体装配74/75需要随包Sunshine/原生Moonlight/解码音频/平台registry/内嵌tsnet等。把所有真实运行必需项连同对应源码/许可纳入最终APK/EXE/portable；缺一个即CI失败，禁止占位、禁用按钮或退回unsupported来过关。仅用固定来源/新云端构建，不能下载旧另SHA的产物冒充。优先复用scripts/media已有原生构建和校验工具，构建成本可合理选择同run reusable jobs或者严格绑定相同源SHA/锁的producer-run artifact；最终main2必须可重放。为需要新增workflow接口在你的新脚本与文档写清接缝，主代理可改media workflow，不能直接改另一scope。

独占可写：Oreach .github/workflows/windows-control2.yml、android-control2.yml（先确认实际名）、新release-media-control2.yml；scripts/windows-stage.py、windows-audit.py、windows-verify.py、windows-smoke.ps1及其专属新模块；scripts/android-*.py新发布辅助和scripts/release_media/**；desktopApp/build.gradle.kts；tests/release_media/**；report82。不改scripts/media/**、media*.yml（主代理集成78/未来修复）、app/commonMain（80）、desktopApp/src（74已结束但主代理待整合）、androidApp/**（75活跃）、engine/**（75/79/主代理），不改Cargo/lock/上游锁/许可catalog。不要清理并行文件。

关注：正式Uniffi生成、平台native registry JNI/CMake、tsnet C ABI、Windows资源路径与Android jniLibs命名/ABI；真实依赖闭包PE/ELF及16KiB/API24/37、签名产物已有secret只引用不读取输出；完整对应源码按现有锁归档；Windows per-user安装器遇驱动需要独立显式管理员入口，这轮别私装驱动。虚拟显示器77源码已单独提交但签名/设备验收未过，当前发布门禁应表达待完成，不能静默分发自签。

做有意义临时文件fixture验证归档/缺失/hash拒绝，Python静态文件测试可本机；所有编译/运行测试只云端。报告精确文件、接缝、调度命令和待验，不要把静态当实际编译成功。不要新增手写API对接文档，后端仍OpenAPI单一合同。务实原则仅报现实缺项，不套娃、不rm -rf。
