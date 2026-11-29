# 进程内 Tailscale 登录、身份、拨号和线路实现

根 C:/Users/HEI/Desktop/MoFo-Remote(2)。先读PLAN、D008/D009、UI-REQUIREMENTS、04-rust-explore(尤其194–212)、engine/tunnel当前空能力实现。用户已明确需要TS登录和可选线路；必须真正连通，不用系统VPN或独立Tailscale App冒充。不得自研加密，Tailscale官方实现负责整个WireGuard/DERP安全传输。

本任务实现范围独占Chenova-Oreach/engine/tunnel/**、engine/native/tsnet/**、.github/workflows/tunnel-control2.yml，以及control2/reports/42-tunnel-implementation.md。不得改engine根Cargo/core/ffi、Android/Desktop壳、commonMain、现有workflow；通过报告给主代理准确集成补丁和JSON操作契约。允许独立crate临时在Cargo.toml声明[workspace]以云端验证，然后交接合并；不要让rootCargo解析变坏。

先核实官方tailscale-rs v0.7.1实际支持范围和API。它不支持Android，目前PLAN允许回退libtailscale。评估使用官方Go tsnet的薄C ABI封装（只把Start/Status/LoginURL/Logout/Peer/Ping/Listen/Dial/Read/Write/Close封装为opaque handle，不自造协议），Windows/Android使用同一官方tsnet运行时可减少分裂；或者Windows官方tailscale-rs、Android官方libtailscale按最小可靠方案选择。若偏离PLAN首选，报告必须记录实测依据。所有依赖固定revision/version，按BSD保留许可。Go源码c-shared/c-archive只能在GitHub构建；不可本机go build/test、cargo/gradle/npm编译。

实现需要：持久身份（私有应用目录）、交互登录URL+auth key登录、真实身份名/登录状态/设备peer状态、网络ping延迟(明确到peer)/direct-vs-DERP来源；取消/超时/重复start/stop/log out；TCP与UDP用户态netstack拨号/监听供媒体端口转发，不能将Tailnet IP交给系统socket就说接入。UDP保持边界、读写有界、句柄回收。Secret避免日志/公开输出。Android不能占VpnService槽位，代码符合NDK/Go Android支持事实。

接口对齐UI线路卡：建议snapshot {logged_in,display_name,login_url,local_addresses,peers:[{id,name,addresses,online,path,rtt_ms,measured_at}]}；调用登录/注销/探测必须返回真实状态，未有授权响应不能造成功；具体固定字段由报告明确。引擎后续通过UniFFI封装，KMP不直接调用TS库。

新增独立云端workflow(dev2/main2，仅同仓dev2→main2 PR；read权限)：Linux有意义的单元/资源生命周期测试、Windows x64库、Android arm64-v8a库(16KB对齐)；能够不依赖用户账号的官方testcontrol或Headscale临时CI环境则实现两个内嵌实例真实TCP/UDP回文和身份登录/注销测试。若真实测试必须凭据且当前没有，不填假结果；实现其余可验证部分并精确说明所需的可自动化本地控制环境，不能让用户做。

工具shell全部fastctx on hei1491；exec首行 // @exec: {"max_output_tokens": 60000}。按需查官方源/下载本组.temp，只读原上游，不本地编译/git写/再派代理/联系运行中代理。先方案、读取现逻辑、check LF，再直接完成范围内实现。代码专业简体注释，模块化。完成文件清单、验证证据、精确集成步骤、能力实际状态。
