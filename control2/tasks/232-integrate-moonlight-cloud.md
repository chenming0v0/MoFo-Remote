# 232：月光解码集成与云端验证（主代理）

用户要求继续全部交接工作，优先直接复用固定 Moonlight 视频解码；原型以 C:/Users/HEI/Desktop/MoFo-Remote(3) 为准。读取 225/226/231 任务及报告，遵守 CLOUD-ONLY，禁止本机编译/应用/媒体运行，poor-* 保留。

## 当前证据和实施方案

1. 225 已完成并关闭：47abfa4856150103b7866fc16436d262d4b2a7de，39 路径，源码字节校验、JNI/分包静态核验通过。主代理已全文读报告并核对生产路径、生命周期、Gradle、Provider 和 JNI 差异。删除旧 AvcAccessUnit/CodecDecoder/CodecSelector；上游文件自身的尾随空白须保留，非 vendor 文件 LF。
2. 将 225 以 cherry-pick 集成 Oreach dev。集成前后计算当前未提交 UI 路径摘要并比较；只接纳明确提交中的平台文件。任务226仍在 .local/wt/win；任务231独占来源脚本，任务229独占Onexus，均等待完整报告后整合，不联系运行代理。
3. 补齐 JCodec 0.2.5 真实来源实体/许可和云端校验接线。现有完整源码归档已收录 engine、androidApp、scripts/media；231负责原样 vendor 许可/摘要门禁。主代理负责其范围外的来源锁与云端接线；若委派先单独落盘任务文件。
4. 完成后依次推 Onexus、更新 Oreach 固定后端 SHA、推 Oreach、更新主仓指针并推送。草稿 PR 已存在：Onexus#8/Oreach#8/Ornova#10/MoFo-Remote#9。
5. 在 GitHub-hosted media-control2 验证 Android debug/androidTest、release/R8、Windows 构建和真实呈现。检查 frames_decoded/frames_presented>0、恢复流程、旧 CORRUPTED/recovery 风暴，保留具体 run/SHA/产物证据。120fps 只按真实设备证据汇报。
6. UI 全量审计227仍运行，完成后按其有证据的差异拆任务修复，再跑云端截图对照；本机不启动应用。

## 云端接线补充方案

- 增加独立 moonlight-source-check job，执行225现有语法/JNI/原样vendor/生产AnnexB夹具校验；android-dependencies依赖此门禁。依赖固定 tree-sitter wheel，不在本机安装编译。
- 新 scripts/media/check_moonlight_apk.py 读取 apkanalyzer 导出的最终APK清单与 release R8 mapping，验证Provider及debug两个测试Activity保留，release反射依赖的真实字段和上游类均保持名称。android_app.sh 与 android-control2.yml 在实际构建后调用，同步归档检查JSON和清单。
- 本机临时文件夹具验证正常清单/mapping通过、Provider缺失/导出/authority错和R8字段改名失败；只Python。已有媒体运行门槛保持。

## Windows最终集成方案

226完整报告与bridge/video/wrapper关键实现已审阅并关闭代理，a2830f0合入为68682bf；43个UI摘要仍一致。通用engine静态检查先调用231逐文件hash校验，仅对已核验的44份原样上游实体跳过UTF-8/LF，自有源码保持原约束。moonlight-source-check增加Windows模块静态检查。实际cloud_checks夹具改为GOP60/bf0以符合新smoke的IDR/P帧要求，保留30秒/两轮/呈现音频门槛。
