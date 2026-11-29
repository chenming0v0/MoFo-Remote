# 上游许可与源码交付核对

- 项目自有源码：AGPL-3.0，源文件 SPDX 与 crate/package license 一致；不得将 GPL 上游来源文件误标 AGPL。
- Moonlight / Sunshine：保留原有 GPLv3 许可、版权、修改说明；后续引入时记录具体 repository/revision、许可文本与补丁源码。
- miuix：按实际依赖版本的发布许可保留声明，不能把品牌/作者信息推断为许可证。
- Tailscale：BSD-3-Clause；当前未实现平台不得描述为已集成；引入时附对应 Go/Rust/FFI 依赖许可。
- 原生/JRE/JNA/Skiko 等运行依赖：发行 ZIP 保留各自 legal/license 文件；不能只从运行目录挑一个 EXE 分发。
- Release 必须同时提供对应源码和构建说明；跨仓依赖在构建元信息写入审核 commit，所有二进制能追溯到该版本。

校对依据：GNU GPLv3 section13 https://www.gnu.org/licenses/gpl-3.0.en.html#section13 与 AGPLv3 section13 https://www.gnu.org/licenses/agpl-3.0.en.html#section13 。
