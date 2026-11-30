# 任务165：修复 catalog 与真实 source-lock 归档 index 的许可字节漂移

任务163已复现 P2：同步修改 licenses/media/upstream 中 NVIDIA header 副本和 catalog SHA，会通过任务160及 verify_patch_license_archive，而从独立 source tree 生成的 licenses/index.json 摘要不同。接续任务160/163的明确修复，不重新做全面许可探索。

读 tasks/reports 152/159/160/163、Chenova-Oreach/scripts/media 下 source lock、许可 collector、归档 verifier，及 tests/media/build/test_integration.py。通过 rg 定位具体模块。独占写范围：许可归档 verifier 所在 Python 模块、相应 tests/media/build Python 测试、本任务和 report165。不要改上游文件、source lock、catalog真实数据、SPDX scanner、workflow或app。

在归档校验中把 catalog 与已验证来源、source-lock驱动生成的 licenses/index.json 按 package集合/id/license/revision/精确许可相对路径集合/SHA-256 比较。正确处理 catalog 前缀和 index source 路径，不依赖两个相同可变副本互相作证。保留归档正例，添加163实际绕过的负例：独立 source fixture不变，改catalog-side许可字节并重算SHA，必须拒绝。覆盖元数据错配和真实35包/74文件/20 NVIDIA许可头合同，不给上游头补SPDX。运行限定纯Python回归及 diff --check。最终 report `control2/reports/165-media-license-archive-index-binding.md`。

## 共同约束与交接

工作根只允许 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，四仓当前 `dev2`；禁止另一组目录以及 main/dev/main2 的写入。不提交、推送、merge、发布、dispatch，不派生或联系其他代理。父代理负责 Git 与 CI 整合。先读 `PLAN.md`、`control2/CLOUD-ONLY.md`、`control2/STATE.md`、`control2/TODO.md` 及本任务指定报告。先写实施/审查方案，确认源码逻辑、当前 staged/unstaged diff 和目标行尾，再动授权范围。保留已有改动。所有 shell 通过 fastctx run；实际 tool command 须以 on hei1491 开始，可把 exec 输出注释放入 heredoc。本机仅静态解析、纯 Python 文件/归档/hash fixture、GitHub只读编排；禁止 Cargo/Gradle/Node应用构建、程序/驱动/ADB/AVD/Sunshine/Moonlight 的运行与安装。禁止 rm -rf，不读输出签名私钥或账号秘密。

只报现实中可复现且影响这次需求的问题，编写临时 Python 验证脚本复现真实逻辑；Kotlin/Rust/系统行为必须区分静态与 hosted 待验。不要反复做没有新增信息的审查。完成时写指定 report，列准确路径、复现/回归结果、云端证据 SHA/run/attempt、明确剩余阻断。只修改独占授权文件；如需越界，写报告由父代理接续。
