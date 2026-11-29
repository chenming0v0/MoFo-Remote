> 最新执行约束：先读 `control2/CLOUD-ONLY.md`，禁止本机安装/运行/调试任何媒体程序，包括将本机注册为CI runner。

# 46：媒体源码获取与云端构建基础

工作根 C:/Users/HEI/Desktop/MoFo-Remote(2)，Oreach子仓在其下。直接实现，禁止本地编译、Git写、调用或联系子代理、访问另一组。shell全用fastctx。先阅读37-media-07-build-qa.md、36报告、D011；实际固定源码与上游CI要核对，不能凭空写成功占位。

本阶段唯一可写范围（Oreach内）：third_party/media/upstreams.lock.json、third_party/media/README.md、scripts/media/**、licenses/media/**、NOTICE.media.md、.github/workflows/media-source-control2.yml、tests/media/build/**。报告写根control2/reports/46-media-build-foundation.md。不改顶层Cargo/Gradle/原生CMake/现有工作流/其他媒体实现。35正在改根Cargo，42正在改tsnet。

目标：固定来源与实际依赖gitlinks，安全下载hash验证并应用补丁，来源/许可证归档；创建可云端运行的Windows Sunshine源码构建与打包脚本，沿实际上游UCRT64，禁带SAL驱动/broker。上游归档可在本机只读下载校验，禁止本地执行构建。先实现独立source/license工作流和Windows Sunshine job，让主代理拿到报告即可推CI验证，不等待全部媒体模块。构建环境/commands依官方固定源，避免没实现功能伪成功。可构建媒体其他模块时检测明确存在的target，否则报告待接线而非生成空资产。所有产物要包含BUILD-INFO源码SHA/run_id/run_attempt、完整依赖来源/许可/源码hash，外层归档保存隐藏文件。

输出具体CI命令与文件清单，纯Python静态临时验证脚本覆盖下载解包/归档现实风险。不要只写规划；尽快交付独立可运行构建基础供后续实现使用。
