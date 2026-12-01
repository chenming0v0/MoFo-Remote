# 271：原生Moonlight解码成功证据复核

主代理只读下载run46660930296 attempt1两个最小成功产物，核对SHA256SUMS、BUILD-INFO来源、54项构建脚本与锁文件对应source71ee673701fd72922f9717b675285216ffd7ff57。记录独立sink回归和实际引擎统计，不能把它们作为完整应用闭环或120fps验收；本机只做文件/hash/JSON校验。

结果见 reports/271-native-decoder-success-evidence.json。Windows artifact15497191881验证42文件，双轮各782呈现、首帧16/13ms、muted/cleanup=true；Android artifact15496646642验证23文件，引擎decoded142/136、presented141/136，各audio191040，API34 x86_64 c2.android.avc.decoder。外层sink146计数和engine统计分别保留。整体run因host-pair/interactive失败，不称全绿。
