# 312：把302真实会话音量测试接入云端双端执行

辰林授权继续实现/子代理/temp工作树。先完整读302任务和交付报告（在 .temp/agent-worktrees/oreach-302-session-volume/control2/reports/302-android-session-volume.md）、CLOUD-ONLY与当前cloud_pair实际源码，再写方案/HEAD/LF/owner到父仓control2/reports/312-volume-cloud-userpath.md。父仓 C:/Users/HEI/Desktop/MoFo-Remote(2)。从Oreach实现提交51e13515cd10af07d5cc8a8699ca0bb1a54ec375创建 .temp/agent-worktrees/oreach-312-volume-cloud，分支codex/oreach-volume-cloud-userpath。主代理正在审阅302生产音量/独立sink测试；不要重复该工作。

独占 tests/media/app/android/ 内本场景必要的cloud_pair及报告校验/纯Python测试、.github/workflows/media-control2.yml 中仅Android host-pair的新增场景接线、以及302新增SessionVolumeUserPathTest.kt在真实集成适配所必需的调整。其余production/java/kotlin、cloud_instrumentation.sh、其他workflow、其他worktree、vendor/ABI/锁只读。原七个case名/八次执行全部保留；主代理会把302前三个独立sink测试类接入cloud_instrumentation.sh，不要碰该名单。

要让SessionVolumeUserPathTest#realClientSessionVolume真正运行，分别覆盖音频控制、音频观看、无音频三个场景。该用例通过正式PhoneApp/CloudMediaUi和实际AndroidMediaPort，验证Rust客户端资格、当前授权/mediaId/generation、音量成功回填、持续音频播放、旧目标拒绝与release撤销。用例现有source阅读后核对真正输入参数/生命周期；不能只加一个永不执行的新case，不能伪造peer授权、猜media target或把无对端sink测试冒充完整用户路径。

复用现有真实双AVD/host注册/监听/批准/客户注册与SHA绑定链；host应在客户端真实release后正常收尾。有音频供连续测试音频，观看场景必须host offer关闭输入而保留音频，本地音量仍可调；无音频能力必须真实关闭。新case不能沿用旧client-observation像素握手造成假超时，需要明确当前case证据和退出状态验证；缺文件、失败或错误代次必须令job失败，证据保持去敏/哈希/本轮attempt。保留原有媒体/输入/资源释放场景与门槛。

新增必要纯Python文件/mock回归验证参数接线、三场景证据接受/拒绝与收尾，使用临时脚本复现现实逻辑。本机禁止Gradle/Java/ADB/AVD/应用/音频/媒体/编译，全部真实执行留云端；不允许伪造环境绕过限制。不派生或联系代理，不推送/dispatch、不clean/reset/rm-rf。交付限定文件commit --only和报告SHA，主代理统一整合与推送。
