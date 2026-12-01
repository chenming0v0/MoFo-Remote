# 425：手机空态/离线缩略图与桌面服务器列表对齐

状态ACTIVE；用户授权继续实现temp独占和多代理。独立执行，不派生或联系任何代理，压缩重读任务。
R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。W=R/.temp/agent-worktrees/oreach-425-prototype-remaining，分支codex/prototype-remaining-layout，固定基线b17192d（先记录完整SHA），含416及父修正、420默认关闭公共controller。
先全文读CLOUD-ONLY、reports/416-prototype-production-gaps.md、375报告/现有云端PNG索引、实际原型CSS/页面及对应正式源码。先在报告写方案、固定基线和diff/LF，再改。P严格只读。

## 可定位的交付

416报告140–147列有未在其写集的三个明确差异：
1. PhoneDevicesPage.kt离线缩略图外层缺原型.dev-thumb #0a1230底色，整层alpha0.5与浅色surface混合为灰；按原型区分固定底层与图像opacity，不能重复叠暗伪装修复。
2. 同文件手机空态87–93额外深色遮罩/硬编码蓝渐变应对照P/css/pages.css:225的模糊玻璃；416已实现可复用PrototypeEmptyGlassBackground，保持原图同裁切坐标、blur22/saturate160%、文字按钮不模糊，确保phone/landscape深浅尺寸。
3. DesktopServersPage.kt独占1dp分隔及LoginRow/ServerRow文字行高导致末端累计约18px并紧凑屏裁切。按原型真实行高/间距/叠加分隔修正，保留真实账号/登录/已授权密码/诊断/刷新能力。

独占写集仅W/app/src/commonMain/.../ui/phone/PhoneDevicesPage.kt、ui/desktop/DesktopServersPage.kt，必要各自专用小辅助文件及专用commonTest；复用theme/PrototypeImages.kt但不改它或全局Text/Components默认值，不影响其他页面。其他phone/desktop/domain、420输入/session、423依赖/平台映射、rootQA/阈值/清单/原型均禁写。需要辅助函数优先局部职责模块。
先目视已有375云端原PNG并比对原型源码，写临时Python复现实际尺寸/颜色/裁切来源；只修现实存在的问题，不揪理论边角。必要新测试验证实际投影/参数，禁止无意义数量堆砌。新截图和真正Kotlin/Compose/Wasm运行仅云端，本机不能为比图启动浏览器/应用。

## 执行和报告

本机只Git/Python文件/hash/归档/静态模型/已有PNG查看，禁止Gradle/Kotlin/Java/Node/npm/Cargo/rustfmt/C++/FFmpeg/媒体/OCR/服务/浏览器。不得push/dispatch/cancel。不要伪造CI环境。
临时放自己的fastctx scratch；父仓只写R/control2/reports/425-prototype-remaining-layout.md且不提交。小提交、UTF-8/LF、精确git add/commit --only，英文前缀专业中文标题详细正文，注释中文；不要clean/reset--hard/rm-rf。
最终完整提交SHA、精确写集、原图与参考源码路径/哈希、验证结果、必须追加的required类、待云端实际审图。保留D019密码显隐/D025明确批准/真实系统能力不可用。没有新截图不能声称pixel100；最终给可整合补丁，不只给建议。
