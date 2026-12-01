# 423：正式Compose Web的Disabled映射修复

状态ACTIVE；用户授权持续实现/temp代理。独立执行，不派生或联系任何代理。先全文读任务，压缩后重读。
R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。
根执行树WR=R/.temp/agent-worktrees/root-423-web-disabled，分支codex/compose-web-disabled，根固定基线2bf4b6ebe302f317b23628bf372eb635288da898；Oreach执行树WO=R/.temp/agent-worktrees/oreach-423-web-disabled，分支codex/compose-disabled-source，从416最终13105f6fe89e733fb8cf165cb1cd6ce7a99abc37创建。后者含组件语义修正，但没有420当前流新代码；不得改其共享domain/integration/session/phone/desktop。

## 已证实问题

全文读R/control2/reports/416-prototype-production-gaps.md及375报告、CLOUD-ONLY、root实际Gradle/Compose挂载和对应Oreach版本。416已目视37图，312静态/模型，组件真实Disabled与OnClick更新修好，但固定Compose1.12.2的ComposeWebSemanticsListener.kt（commit5f017375d926c73f1937408601b6cb28c12a8812）syncNode230–284未导出Disabled→aria-disabled，只有初次创建缓存OnClick。两轮7+7实际toBeDisabled失败。详见416报告54–63及scratch C:/Users/HEI/.fastctx/world/conversations/codex-7530105f/scratch/replay_416_semantics.py及对应上游源码/ARIA。
目标是修复真实Compose Web语义映射，保持原7项禁用断言与实际Canvas行为。优先已固定、已核源码包含正确映射的兼容依赖版本；没有合适版本则最小正式平台语义适配/有来源校验的上游补丁接线。不要仅停留在研究建议，提供可集成补丁和云端验证入口。
禁止改QA定位器/断言、跳过测试、降低像素阈值、通过QA专用DOM脚本按按钮文字伪造disabled属性。映射必须读取正式SemanticsProperties.Disabled，并随真实语义更新同时支持禁用/重新启用及缓存点击最新状态；输入不可执行与无障碍状态一致。

## 写集、执行与交付

只写WO/gradle/libs.versions.toml及必要正式Compose依赖/平台来源补丁/构建脚本和专用回归；WR/design-preview/build.gradle.kts、settings.gradle.kts及必要独立平台可访问性装配/专用测试。421独占根Demo批准夹具和DemoPreconnectApprovalTest，不能写Demo*文件；父420独占公共controller/input/shared session，不能修改。根QA测试、workflow、像素/清单/原型、其他媒体路径禁止写。跨仓两份独立提交，不能更新gitlink。父仓只写R/control2/reports/423-compose-web-disabled.md，不提交。
先在报告落实施方案、Git基线与CRLF，再改代码。写集如有无法在以上范围解决的技术阻断，报告准确最小增量，不侵占其他代理。不push/dispatch/cancel，父集成统一云端。临时源/下载/脚本放自己的fastctx scratch。
本机仅Git/GitHub与Python文件/归档/hash/静态mock/既有PNG查看；所有编译、Gradle/Kotlin/Java/Node/npm/Cargo/rustfmt/C++、浏览器/应用/媒体/OCR禁止，不能伪造CI环境。上游信息按实际固定SHA文件取证，不靠版本号推断修复。
编写临时Python源码绑定复现和前后语义映射模型，新增真实云端Kotlin/Wasm或适配模块回归（按实际改动必要性）；检查禁用→启用→禁用、动态回调、按键/焦点及现有测试回归，保留其他无障碍映射。只报现实会影响改动的问题。
全部UTF-8/LF，小模块。精确git add与commit --only，英文前缀/专业中文标题详细正文，代码注释中文。完整报告提交SHA、准确文件/来源哈希、已执行静态和待验真实云端分开、根构建与required类接线delta。不得clean/reset--hard/rm-rf。最后直接最终回复，不联系其他代理。
