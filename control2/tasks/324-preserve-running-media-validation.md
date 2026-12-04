# 324：保留长媒体验收并排队当前完整候选

主代理执行。当前media-native并发组以github.ref分组且cancel-in-progress=true；前几批提交曾在完成大量固定源码构建后取消旧轮，导致运行证据持续缺失。当前16424e0/run46718540953已通过Sunshine、源审计、双ABI依赖/AndroidABI，Windows原生与Androidclient还在运行；本地312/314/322/323已经整合，需要继续共享UI/引擎验证。

仅修改media-control2.yml concurrency.cancel-in-progress=false，保留原同ref并发组。当前运行继续直到成功/失败，新候选由GitHub排队，后续提交只替换旧pending；不降低任何测试、场景、超时、审批或来源门槛。先核对YAML/LF/diff，精确单行提交后按Onexus→Oreach→Ornova推dev；核对164运行未被取消、新媒体run排队。根仓仍等310原型结果再统一gitlink/preview补丁推送，避免取消正取证的原型run。
