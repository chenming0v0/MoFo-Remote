# 92：Windows 正式音频与虚拟副屏集成

## 实施前方案

2026-11-29。工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，实现仓 `Chenova-Oreach/dev2`。已完整读取任务92、CLOUD-ONLY、根PLAN、报告66/74/77/81/84/85/86、virtual-display/docs全部文件及media-v1。已核对正式平台端口、可信授权与Tailnet owner、Windows host/sink、helper真实JSONL及拓扑恢复源码。

初始独占目录无diff，限定diff检查无错误；源码UTF-8/LF。基线及原件在 `C:/Users/HEI/.fastctx/world/conversations/codex-1e22a50d/scratch/baseline92.json` 与 `original/`。

1. 修复host空闲音频能力，保留真实WASAPI探测；正式host/client选项依据本机及可信offer协商stereo。增加本地sink音量边界并连接现有共享音量控件，0立即丢弃待播数据，停止等待线程/设备回收。
2. 新增独立Rust虚拟显示控制模块：固定可信随包路径、固定原包hash和签名查询、独立显式用户确认的管理员安装/卸载入口；启动与普通会话不安装驱动，不把production_installable改为true。
3. 显式副屏选择绑定现有授权session/generation，长期持有helper进程及私有管道；先recover，核对active/真实CCD身份，再把实际display_id交给Sunshine。普通用户遇到SwDevice管理员要求返回真实权限状态。
4. host新增受控显示生命周期接缝，停止并join Sunshine/route后恢复原拓扑，恢复失败保留busy及同一owner；prepare失败、取消、失效与崩溃后恢复走同一边界。Tailnet/QUIC批准与唯一读者保持。
5. 新增必要测试源码与云端操作步骤；本机仅文件/hash/静态语法/diff检查。公共共享UI入口补丁建议写入报告，不编辑common、ffi lib.rs/trusted.rs、manifest/lock、现有virtual-display helper/CI或root cloud_audio。

## 状态

实施中。类型编译、测试runner、真实媒体、签名安装及设备验收由主代理在云端执行。
