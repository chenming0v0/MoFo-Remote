# 422：最新媒体云端实际失败修正

父集成独占；用户授权持续修复。根R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，原型R旁MoFo-Remote(3)只读。先读CLOUD-ONLY，核实际源码/diff/LF；本机仅Git/Python静态文件，不编译、不运行媒体。

1. 3fe448a/run46764472828来源检查真实失败：tests/media/windows-client/mode_probe/cloud_main.cpp是GPL-3.0-only的Moonlight原生测试，但check_spdx_coverage.py的精确GPL测试名单遗漏。该文件源标记与同目录原生依赖一致；把此精确路径加入名单，保留其他AGPL/Python来源检查。已有test_real_source_archive_tree_passes覆盖整个实际树，运行原覆盖回归即可，不为一行名单添加重复测试。写集仅tests/media/build/check_spdx_coverage.py。核检查结果后专业中文提交并推dev。
2. 旧56cbaae/run46753400524已completed/failure：Sunshine string_view真实编译错误已9af2b0c修；Android ProjectionService.kt:130的File?调用真实编译失败。397当前独占该平台路径，待其完成报告后由父核是否仍存在，必要时单独补修，不能打扰运行代理或抢改。旧安卓其余job为依赖门禁，先读具体日志再判断。

原始失败日志在父scratch/420-media-source-failed.log及422-media-56c-failed.log。准确记录新同SHA云端结果；不能把旧Windows-native/WASAPI成功当完整媒体通过。不得clean/reset--hard/rm-rf。

父实际复核补充：全树回归还发现同许可的tests/media/windows-client/stream_observation.cpp遗漏，实际源码首行GPL且直接包含Moonlight原生观察头，同步登记该精确路径。只改上述名单文件，不修改任何许可声明。
