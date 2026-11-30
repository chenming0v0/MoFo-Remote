# 任务206：主代理接续整合与云端验收

日期2026-11-30。只在MoFo-Remote(2)/dev2。原任务完整授权继续，work删除是用户主动操作。

已核对Ornova `b48125bf327183d352675bf034823ddd6eb9312f`：run46384486049与46384477850 attempt1的branch-policy/lock/source/Linux/Windows/Android/turn-relay/gate全部success。Onexus与Oreach manifest仍旧pin959f725；先把必要固定引用同步为上述已通过的完整SHA，再在dev2提交，GitHub lock-refresh生成候选；核验BUILD-INFO、run/SHA/attempt/哈希与lock diff后回填，禁止本地cargo生成。

当前并行：196后端Linux包模式收尾（允许仅指定文件commit）；201 Oreach失败只读复盘；202 design-preview修复（不提交）；203 CF浏览器与官方smoke（不提交）；204 Windows媒体只读复审；205 Android媒体只读复审。不得打扰运行代理或改其独占文件，报告完成后再整合。

后续：审阅已有各任务报告和真实diff，拒绝.local/签名/凭据入库；将已复审实现分仓提交dev2并云端构建，修复真实失败。全部成功后dev2→main2走既有PR，三子仓prerelease及四组件artifacts按已冻结交付计划收集，实际SHA256二次校验才宣布完成。用户本机不构建/运行媒体/应用/驱动，不自研密码学，不降低门禁。
