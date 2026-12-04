# 399：Moonlight 正式配置、固定 OCR 与 Android 就绪修复集成

主代理任务，承接387、388、389（由398独立复审后交付）。基线Oreach56cbaae80a43895fd6259bc86fea5be226d44dd7、根81983ef79371b30640b1cc26b57f1fdf9eb6212e。CLOUD-ONLY约束和原型只读保持；保留根261/265两个既有WIP。

方案：先全文读取三个完成报告并关闭原owner，核对代码实际逻辑、diff及LF；389交398独占复审，本地不重复修改其写集。先检查388固定来源/下载鉴权/图片hash/两次OCR和工作流触发，18项Python mock通过后按两个独立提交各push一次，保留[skip ci]防无关全媒体启动并使新独立workflow真正触发。然后复核387正式非testOnly初始化/Pacer目标、bridge生命周期、构建封装、producer及same-run证据链，按1b0fd1a→57f77c3顺序拣选，运行相关纯Python回归和静态检查；保留383 live及Android所有最新逻辑。398完成后全文读最终报告、关闭、复审并整合。

核对真实GitHub run状态/产物，按同SHA/run/attempt记录成功或具体失败。若OCR对照失败，依据原结果安排独立后续；若成功，仍需正式完整live重新运行。所有必要Oreach变更先推dev，根精确更新gitlink/本任务及已完成报告后推dev；保持四仓草稿PR，不合main。原型375/391及S1合同394仍由各owner负责，不联系运行owner，不提前提交其报告。

本机仅Git/GitHub、Python文件/hash/归档/静态/mock。禁止编译/应用/媒体/浏览器/ADB/Tesseract及本机伪造云环境；没有持续120FPS或新双端通过证据则明确待验。每次提交精确路径，专业中文正文与英文前缀，UTF-8/LF；禁clean/reset--hard/rm-rf。
