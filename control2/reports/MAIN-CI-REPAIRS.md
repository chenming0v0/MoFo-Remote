# 主集成：真实云端失败修复记录

## 2026-11-29

方案：先读真实失败和对应源码，在互不重叠范围修复，再提交到GitHub运行；本机只编辑/静态/文件操作。

- 原型46270779519：几何8项中的最后一项夹具用children.length识别叶节点，遗漏含BR的卡片；生产算法按无DIV子节点识别。因此改夹具使用相同DOM语义，并保留向上滚动断言、增加before为空断言。测试移到Wasm构建前。原31交互仍必过。
- 云端音频46270774040：真实SignTool收到/kp /o currentOS /c的参数组合后拒绝执行。保留/kp及显式/c，采用微软文档的标准INF/SYS catalog membership命令，无/o版本覆盖，按当前云端系统策略验证。没有切换为忽略签名或允许失败。依据：https://learn.microsoft.com/en-us/windows-hardware/drivers/devtest/signtool 。新运行待验。
- Windows46270198590：JNA GetMonitorInfo返回WinDef.BOOL，Kotlin check需显式booleanValue；Android OreachApplication lazy交叉引用需显式MediaCoordinator/SessionController类型，videoCapabilities需空值处理。准备按真实编译日志修复，后续结果以新SHA为准。

- 音频46274273242：CAT、INF、SYS真实/kp验证全部通过，安装器exit0，ROOT\MEDIA\0000与三个音频端点健康且无重启标记；失败是WMI signed_drivers空列表。改用真实PnP绑定属性、精确OEM INF及驱动库三文件hash、运行内核服务镜像路径核对，保留WMI诊断。参考Microsoft Get-PnpDeviceProperty/DEVPKEY及Get-WindowsDriver。

- 音频46275562491：失败发生在安装前基线快照，托管 Windows 初始无PnPDeviceID列表；PowerShell StrictMode下直接展开空集合属性会失败。Environment.ps1现在逐对象检查属性并先显式建ID数组，空列表记录为[]，只有存在真实设备ID才查询驱动。没有放松安装或音频门禁。

- Oreach 46275914051：源码签名全部通过，Windows Sunshine 构建失败于任务83新增 `validate_source_archive`。固定 MSYS2 cppdap 源码包 `mingw-w64-cppdap-1.65.r11.g6464cd7-1.src.tar.zst` SHA256=`17fa56879ba8a3a5d5467020c90f3a369d630793ebbe817aa14a5bc740ac4f4d`，含已打包上游 Git 裸镜像而非 `.git/objects` 或单独源码 tar。验证器现校验 PACK 头/对象数/pack摘要、v2 index摘要与HEAD ref对象并新增正反fixture；纯归档用例通过。修复提交 Oreach `c641a24`，新云端运行待验。
