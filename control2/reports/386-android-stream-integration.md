# 386：Android首次协商配置及HTTPS修复整合

Oreach dev与origin/dev已推送至 `f0e76a14ca2ba02813cda5e985ea3d4d840595e2`。352/374及378报告全文复审，交付代理已关闭；主集成核对关键生产源码、生命周期、JNI、输入几何和workflow差异后整合。

| 内容 | 原提交 | dev提交 |
|---|---|---|
| HTTPS主机就绪验收与精确单项日志 | b4206380cd57d25404f31e35f6aed91c994843a9 | 5b7cf5f7ad9cdc421943d5c1251876de5fb75955 |
| 352 Android首次配置 | 842216ecf7f180f248471384624299d21364e8d2 | 4e9e9c9 |
| 374复审与设备验收接线 | 932cdfbfa6d68ceed346d317b5416472a6033f18 | c71777f |
| 精确云端Rust格式回填 | run46750694872/attempt1 | f0e76a1 |

Android客户端在首次await前冻结偏好；host首次RTSP取归一后码率，在同capture/Projection/VD内配置编码器，输入暂停/旧drain回收/新Surface附着/几何revision/系统撤销保持串行语义。readVideo的私有long[3]传递配置revision，冻结C ABI、上游Moonlight/Sunshine来源未改。

整合后的61项Python回归通过。Android host静态完成70文件、45棵语法树、10导出、固定补丁应用及14项配置合同；Moonlight8vendor/8字段/9Annex-B源码夹具检查通过。首次客户端静态命令缺tree_sitter依赖退出，使用已存在的352 scratch/pydeps后通过，没有安装或运行编译器。

对照整合前后YAML，只有android-client和android-host-pair两job改变；Windows、scan、最终gate及其余顶层配置逐对象一致。源码清单准确发现13类59项，原46项保留；双端保留原13轮并追加正式8000→新批准14000的muted/stereo及真实MediaProjection.stop三场景，真实设备运行仍待同SHA完整media。

HTTPS格式来源为5b7cf5f的run46750694872/attempt1、artifact15540964143，159910 bytes，ZIP SHA `8c8c4cedf4cf01632b786451407396dcb08f6dc42e1362f808bd2832e70ab136`。CRC、BUILD-INFO及rustfmt.diff摘要 `6221dd2b8f8f8b5db12457ebac1e666811b8ad122276263662e298e2f1e2395b` 匹配，仅回填一处assert_eq换行；Cargo.lock.diff为空。

旧71a/run46735646567已终态失败：382精确核ABI与单端46项成功，双端冷启动null-root/缺XML导致13轮未开始，且emulator日志在seal后追加；389独立修复。Windows interactive精确artifact15541757614（21221028 bytes，ZIP SHA `61eec952833657973c0999c6a4ef4a360afad281b85c98b47eb234a11ad23c5c`）显示真实OS输入通过，但OCR exit0/空stdout，live首轮未通过。原图SHA `5adfe104168265f0976de25326ce556e06cb50c476593a58b26b1622a337d624` 已目视，确有nonce与文本，388将以固定版本云端对照测试布局模式。原图和失败结果保持原件，不能记为媒体闭环成功。

379新目标FPS配置接缝已交付41ec0caf但尚未合dev；387独立复审并接真实构建/同源DLL与独立probe。383继续完整live AUTO取证。原型375仍跟旧候选，381新用户路径已交给主代理另行整合。S1同批准动态切换/实际回执与持续120FPS尚未完成。本机仅源码/Git/Python文件静态/归档与GitHub编排。
