# 对照组决定记录

## D001：工作隔离和发布（2026-11-29）
- 主目录及三个子仓均使用 main2 / dev2；不改 main/dev、默认分支、另一组的文件、标签或 Release。
- 初始快照标签 snapshot-control2-20261129；初始未提交的 .gitignore/scripts 内容保留。
- 所有应用编译、Rust 编译、打包和需编译的测试放到 GitHub Actions。允许本地 Python 做静态验证、产物校验与任务编排。
- 对照首版标识 v0.1.0-control2.1，以 prerelease 发布，避免替换另一组稳定版或 latest。
- artifacts/ 忽略入库；分别交付 Chenova-Oreach-app、Chenova-Oreach-exe、Chenova-Onexus、Chenova-Ornova；需要额外平台时单列。
- M0/M1 是首版关键路径，M2-M4 未实现部分必须明确记录，不能用占位成功伪装完成。

## 待探索后锁定
协议二进制格式、握手与原语；局域网发现；服务接口契约；依赖版本和云端编译矩阵。

## D002：许可边界
自有代码采用 AGPL-3.0；GPLv3 上游和修改部分继续 GPLv3，组合遵守网络源码提供条款。crate manifest、源码 SPDX、分发 NOTICE/许可证与源码归档必须一致。原文：https://www.gnu.org/licenses/gpl-3.0.en.html#section13 。此前 README 中“将上游 GPL 部分改为 AGPL”的说法已纠正。

## D003：后端接口以 OpenAPI 为单一契约
用户要求 cf-edge 与 Rust 后端共享开放格式 `Chenova-Onexus/openapi.yaml`；不重复维护手写对接文档。先独立规划，再锁定实现所需路径和数据类型，以 CI lint 和运行时响应校验防止漂移。规划中的未来路径不得伪装成已实现。
