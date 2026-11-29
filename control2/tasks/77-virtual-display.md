# 77：Windows虚拟显示器与手机副屏组件

工作根C:/Users/HEI/Desktop/MoFo-Remote(2)。先读PLAN.md、CLOUD-ONLY.md、UI-REQUIREMENTS.md、FEATURE-ACCEPTANCE.md及Oreach现有host/client/FFI媒体合同。用户授权实施手机副屏，所有驱动/应用编译安装调试必须云端；本机仅源码编辑、静态解析、原始包hash/许可审计，绝不安装启动驱动、Sunshine、Moonlight或本机runner。

先方案、核对源码/行尾/diff，再在独占范围直接实现：Chenova-Oreach/virtual-display/**（目录当前尚不存在，可创建）；Chenova-Oreach/.github/workflows/virtual-display-control2.yml；control2/reports/77-virtual-display.md。不改Cargo workspace/锁、engine、desktopApp、AndroidApp、shared app、原生媒体workflow/scripts或其他代理文件。不Git写入，不联系/派遣代理。

目标：基于成熟开源Windows IddCx虚拟显示器实现，可审查固定来源/版本/完整对应源码、SPDX许可、构建/包验证；提供真实扩展显示器的枚举、创建、选择分辨率/刷新率、扩展桌面、撤销和恢复。遵从上游已有驱动协议/系统API，不重造显示驱动。先查官方仓库、官方发行/签名支持、许可，明确可再分发条件，用真实链接和hash。禁止签名失败后静默启用测试签名/禁用安全启动，禁止把未经签名驱动说成可安装正式包。

平台现状：Windows用受控Sunshine子进程采集，手机client用Moonlight/MediaCodec。需要为Windows host输出实际monitor identifier与恢复句柄，供指定虚拟屏采集；仅输出配置建议不算组件实现。提供可编译独立helper/API（优先系统原生API与已存在依赖），接口与集成补丁建议交主代理，不能越过owner改engine/UI。副屏交互/选择作为后续共享入口。

实现云端构建+签名/INF/CAT/驱动架构/源码hash核验；真实设备安装/扩展/像素/移除恢复测试脚本仅云端runner，缺签名或云端管理员设备明确失败/待验，不skip装成功。完整失败证据和资产输出，绝不在本机执行。必要时可依官方已签名发布包做验证性集成，记录实际签名证书和许可，不能下载即宣称信任。

务实审查实际功能/退出恢复/多显示器原配置保护，写临时验证脚本可做文件检查，实际Win32/驱动用例仅云端。报告必须含精确文件、选型决策及Issue文本、适用限制、构建/测试命令、完整源码与许可证资产要求、主代理后续接线，不声称端到端副屏已验收。不得停止于调研，完成范围内组件和构建入口。
