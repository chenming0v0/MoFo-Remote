# 任务159：Moonlight/Sunshine GPLv3与多语言SPDX门禁独立复审

## 目标

独立复审任务135/136/142/152的 media source license scanner、source lock、四个 GPL integration patch、代码包复制集合、许可证正文与 hosted `source-license` gate。任务152修复了将固定 GPL patch source lock component/target/license、SPDX头和hash同步篡改为AGPL时 scanner误放行的问题；审查修复是否只堵住该现实路径，并检查此前计入的498源码路径是否完整。

## 路径与权限

只读工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach` `dev2`。读取 tasks/reports 130/135/136/139/142/152、root `UPSTREAM-LICENSES.md`、`third_party/media/upstreams.lock.json`、所有patch/source docs/LICENSE/catalog、`scripts/media/source_lock.py`、scanner/fixture、`package_sources.py`、`media-source-control2.yml`和最终media gate。只写根task159、report159和 `.local/control2-ci/review159/**`；不改源码、测试、workflow、许可证catalog或其它文件；不提交推送、不派生/联系代理。

## 审查步骤

1. 从当前实际媒体源码归档复制规则独立生成预期源文件路径，与 scanner覆盖路径集合对比；确认 source-root内部 `build/` 路径逻辑既包含真实 `tests/media/build` 源码，又排除源码根内嵌生成树。
2. 验证 Windows/Android Moonlight与Sunshine源角色、四个补丁固定组件/revision/target/source-license/patch SPDX/hash；确认 scanner从固定代码预期绑定读取角色且无容易误用的可编辑 lock自证；检查common上游源码包许可证文本及媒体源码 zip清单。
3. 通过临时fixture独立重放15类正负合同，新增对source lock+patch头+hash同时错标、patch移路径/组件/目标树、源包实体缺失和源码目录漏扫的测试。
4. 检查`media-source-control2` job真正调用scanner、输出failure log/artifact、media final gate依赖该workflow成功，证据绑定source SHA。不得将fixture称hosted通过。
5. 允许Python标准库测试/AST/JSON/YAML/Bash静态与diff行尾检查；禁止Cargo/Gradle/应用/媒体/Sunshine/Moonlight运行。
6. 只读审查，不修复；严重现实问题列出最小精确建议和文件位置，交下一修复波次。

## 务实原则

只追踪实际上随当前分发包发布的源码和补丁；不把未使用源/理论许可解释分歧当成当前scanner缺陷，也不声称这份代码审计替代法律意见。

## 最终报告

列路径集合计数/diff、fixture正负输出、CI接线和SHA状态、真实hosted待新SHA边界；只读，不改实现。
