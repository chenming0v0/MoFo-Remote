# 410：Sunshine实际C++构建string_view不匹配修复

用户已授权继续、temp工作树和子代理。父集成正处理独立v2合同/CI，本任务为互斥的Windows host受控补丁构建失败。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先全文读CLOUD-ONLY、reports/360/377、tasks/377、实际Windows受控补丁/应用脚本/hash锁/catalog，先在R/control2/reports/410-sunshine-string-view-build-fix.md写方案/owner/基线/写集/LF。独占树R/.temp/agent-worktrees/oreach-410-sunshine-build，分支codex/sunshine-string-view-build-fix，固定基线b498fa0（先从O git rev-parse解析完整SHA并记录，不随dev漂移）。

实际新失败：Oreach56cbaae80a43895fd6259bc86fea5be226d44dd7/media run46753400524/attempt1/windows-sunshine job143029287479已completed failure，整体run仍在进行。原job API日志已由父下载到C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/403-sunshine56-failed.log，3059行后明确固定src/video.cpp:2721 encoder.name为const std::string_view，传给src/oreach_stream_modes.h:80 configured_stream第8参数const std::string&不允许隐式转换。源码许可和包长已成功，不能把这次错当已修的旧catalog。

写集仅engine/host/windows/upstream/0001-oreach-controlled-host.patch、必要apply_patch.py/patch-hashes.json/stage.py和该新观察头生成源（依实际文件），相关Windows host纯Python回归；允许同步third_party/media/upstreams.lock.json中本受控patch的真实hash及source-archive-catalog.json或当前catalog实际所在路径的lock_sha256，精确范围参377。此时没有其他owner写公共来源锁/catalog，你可独占完成必要来源链，不更换固定上游revision或归档，不写Ornova依赖/Cargo.lock/Android/407Windows client/公共v2/UI/workflow。

按真实类型最小修复，可在调用点显式std::string(encoder.name)或让观察只读参数接受string_view并调整其消费者，选择影响最小且保持现有真实encoder/backend字符串与五档配置观察语义的实现。检查同函数其他string_view调用，避免再出现同类直接编译错误；不改算法、码率、fps/IDR验收门槛。补丁必须能对固定原始Sunshine738edb6归档准确应用，before/after/hash/stage marker/锁/catalog全部一致。原媒体ABI/vendor不动。

必须临时Python脚本复现原patch应用所得调用与类型不匹配的源码条件，修后核签名/调用、固定归档hash、patch前后hash和catalog绑定。纯文件生成/归档操作可做，禁止编译或设置假GITHUB_ACTIONS绕过guard；build/test_integration有云端guard，必要时仅选择其可纯文件mock的用例，不执行编译路径。针对性验证，不重复全部媒体或下载无关36包；复用现有只读档案，必要文件到自己scratch。

CLOUD-ONLY：本机只Git/GitHub读取、Python文件/hash/归档/静态/mock，禁C++/Cargo/rustfmt/FFmpeg/Node/Java/Gradle/浏览器/媒体/应用。无push/dispatch/cancel，无代理派生或联系，无clean/reset--hard/rm-rf。精确git add/commit --only，英文前缀专业中文正文/注释，UTF-8/LF。父仓只指定报告不提交。交完整SHA/文件/真实错误与最小修复/全部新hash/纯文件验证/同SHA云端编译待验；父集成推送后继续完整验证。压缩后重读。
