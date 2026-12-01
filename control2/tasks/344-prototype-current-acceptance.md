# 344：跟进根订阅修复后的完整原型验收并修正实际差异

辰林明确要求高保真原型100%对照、继续开temp工作树/子代理；父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，参考原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先读CLOUD-ONLY、288/310/333/334/339报告、STATE末尾、当前preview合同与148/111/64清单。先写父仓control2/reports/344-prototype-current-acceptance.md记录方案/HEAD/写集/行尾，再操作。

当前关键云端来源：root7dfa21abdbfa941c014e5c1b58c19bd49dd4cdc5、Oreach0d2521723432a8b215d7d31fcf81f1d227b0beda的prototype push46729564900仍在实际页面/截图步骤（job142936979732）。同源PR46729580407两次均Kotlin插件获取失败，不要再无限重跑。新root777ceea4（完整SHA自查）固定Oreach fdd9536b97dc97475e9ff99575ced00ec7916f7a/Onexus012538b，push46734326522 pending，PR46734344393在队列。根prototype已cancel-in-progress:false保留运行中轮次，pending可能被新候选替换；以实际API source为准。主代理将继续合入339独立根回归workflow/云端Rust格式，不能把不同候选图混用。

从当前父仓dev建立 .temp/agent-worktrees/root-344-prototype，分支codex/prototype-current-acceptance。若云端证据证明正式UI需要修正，可从当前Oreach dev另建父仓.temp/agent-worktrees/oreach-344-prototype，分支codex/prototype-visual-fix。禁止修改主checkout或历史WIP。先跟完46729564900并下载精确artifact，核API digest、CRC、root/gitlink/source manifest及测试XML；没有新来源图时保留具体状态，不从旧310的0图外推。

独立任务：复核根订阅修复是否令双快照/实际页面更新；核对148交互、111业务图、64三联（按真实矩阵逐组），从实际失败日志/ARIA/原图定位修复。允许直接修改root工作树design-preview/qa、必要preview adapter/scripts的真实故障；若为原型样式/正式UI缺陷，可修改Oreach工作树app/commonMain/ui/{phone,desktop,theme}必要文件及对应commonTest，先在报告列精确文件/证据。新根状态订阅必须保留立即.value；不改UiFormalRemoteMount、RemoteSessionContract、平台媒体/PiP、engine/decoder/ABI、认证domain、339的workflow和脚本；不改原型/图片baseline/manifest/像素门槛/必需测试类来获取绿灯。合同/gitlink由主代理最终更新，不得降低148/111/64或虚构数据。

要用云端生成原图进行目视，记录具体尺寸/主题/页面及参考路径；本机仅fastctx view/图片读取，不启动浏览器/应用/截图程序。若对比引出另一个产品协议能力缺口，记录准确范围给主代理，不越界实现。D019/D025批准的密码显隐与明确审批差异保留。

每次真实修复先确认源码逻辑和LF/diff，再精确变更。编写临时Python脚本对原artifact/状态/几何/源manifest做可复现验证，不拿内存结果当云端截图通过。本机禁止Gradle/Kotlin/Node/npm/浏览器/应用/模拟器/媒体/编译。可以只读GitHub状态/下载产物，轮询间隔至少3分钟，主代理统一推送/dispatch；不要因等待日志未发布改走本机。

不派生或联系任何代理，不推送/dispatch/合PR，不clean/reset--hard/rm-rf。有修复时直接在独占工作树精确路径commit --only（英文前缀中文专业正文），完整报告SHA/路径/每项来源与实际结果。无可证实修复就交精确证据，不造改动。用户要100%，未通过项继续逐项报告，不能用单一粗略百分比掩盖运行缺口。
