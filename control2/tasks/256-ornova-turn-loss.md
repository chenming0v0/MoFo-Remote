# 256：Ornova 实际 TURN 服务退出超时

用户授权完成四仓实现和真实云端验证。先读主仓control2/CLOUD-ONLY.md与本文件；压缩后重读。只操作C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova，所有shell fastctx on hei1491，本机只能Python静态/文件/hash/内存夹具，不运行cargo/rustfmt/测试程序/媒体，不能伪造云环境。不开子代理、不联系其他运行代理、不push、不调CI。

当前dev1b514bb02c8d7ee2c7e0bebcd4eaff5a523cd15d。PR run46620952882所有job成功，push run46620590318失败于turn_server_loss_closes_quic_and_bridge。小型精确artifact已下载主代理scratch C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/256-ornova-relay，ID15474775913，包含results、manifest、coturn及用例日志。失败用例75秒等双端cancel，断言support.rs:74；不能简单增加超时或重试称通过。

先核验当前证据身份/hash、读impl/tests/relay/turn.rs:306与support.rs、run_cloud.py:260-325、impl/src/transport/relay各文件和DirectSession取消/关闭逻辑，结合真实coturn退出状态确认现实根因。允许修改Chenova-Ornova/impl/src/transport/relay/**、impl/tests/relay/**以及确有必要的session/cancel实现和对应测试；其他仓与Oreach pin不改。先在本文件追加方案，核对源码与diff/LF。保留Frozen ABI/协议、成熟标准TURN库；只修实际失败路径，按证据写定向Rust回归供云端，临时Python结构/状态夹具复现，不把模拟称实际网络通过。

若需更多证据可下载同SHA成功PR的小型relay artifact比较；不要下载三平台大包。调查失败是否是测试SIGTERM退出语义或产品监控缺口，务实结论，不空泛防御。完成后显式只提交本任务范围（英文前缀中文标题、详细正文），报告control2/reports/256-ornova-turn-loss.md包含根因、SHA、改动、验证和下一云端命令；没有合理生产修复证据就精确记录不足并补最小诊断，不猜修。


## 执行方案（2026-12-01，修改前追加）

1. 已完整读取本任务与 CLOUD-ONLY.md；当前 Ornova HEAD 为 1b514bb02c8d7ee2c7e0bebcd4eaff5a523cd15d，工作区干净，目标文件 index/worktree 均为 LF，git diff --check 无错误。
2. 已核验失败 artifact 15474775913 与成功 PR relay artifact 15474871092 的 ZIP SHA-256、results/manifest/用例日志/coturn 源码归档。成功 PR 实际 GITHUB_SHA 为 d5df5586872fe9e661b13e69b64f2a15040d7291，tree 与 dev 完全一致。云端 lock 来自 workflow 解析，另核验其小型 lock artifact，不将仓库旧 lock 冒充云端依赖。
3. 失败耗时 75.19 秒，成功耗时 75.03 秒；均记录 coturn signal 15。固定 coturn 源码表明 SIGTERM 设置 stop_turn_server，不是 SIGUSR1 drain。固定 Quinn 0.11.19 源码显示：收到包允许一次 idle reset，随后首次 ack-eliciting 发送可重新计时；15 秒 keepalive + 60 秒 idle 恰为测试 75 秒边界。现有 DirectSession/media/runtime 到共享 cancel、bridge 的关闭路径完整，没有支持生产改动的直接证据。
4. 只修改 impl/tests/relay/**：保持既有 case 名称与 75 秒总预算，增加 Linux /proc 终止状态确认；断线后双向立即提交一次 DATAGRAM，使第一次 ack-eliciting 发送不再等 15 秒 keepalive。记录进程退出、双端取消时刻、媒体关闭与拒绝后续发送证据。runner 记录 cleanup 前真实 returncode 与强制清理情况，失败场景明确标 failed，校验测试输出中的定向证据。
5. 在本代理 scratch 编写临时 Python 结构/内存状态夹具，复现原 75 秒边界及新场景的发送时序，验证日志解析与退出证据拒绝分支；只作静态/模拟验证，不称 Rust 或真实网络通过。不运行 cargo/rustfmt，不 push、不触发 CI、不调用子代理。
6. 复核变更与 LF 后显式仅提交 Ornova 本任务文件；按要求生成 control2/reports/256-ornova-turn-loss.md，记载证据、精确 SHA、验证边界和下一云端命令。任务书/报告是明确要求的控制文档例外，其他仓与 Oreach pin 不改。

方案复核：退出后第一次发送也可能早于缓冲区最后一个认证包。观察阶段每秒继续提交双向小 DATAGRAM，记录提交次数，避免该包再次把首次发送推迟至 keepalive；仍只执行一次场景、保持75秒总预算。业务租约设为180秒，使业务过期不会冒充网络关闭。
