# 236：同步已验收后端并隔离双端场景证据（主代理）

已授权继续工作。遵守 CLOUD-ONLY，本机仅 Python 文件/AST/hash 和 Git/GitHub 操作，不运行应用、媒体或编译工具。禁止 clean/reset，保留 UI WIP。

## 已确认依据

Onexus 9c4bc8d992998c99af17c0fcadffca99b9d02c54 的 Rust run46631863509 已完整成功（Windows、Linux、隔离标准 TURN）；CF也成功。Oreach relay 仍固定17ec396，Android host-pair与onexus-pin-lock仍固定97058ed。verify_checkout会同时核对JSON固定版本和manifest/lock，必须一并更新。

media-control2.yml run_case 当前以 case_name 作为输出目录，同名静音/音频两轮互相覆盖。最终汇总也重复读同一目录，必须按 case_name/audio 分目录并同步消费逻辑。任务234只修改云端UI测试滚动，主代理独占workflow；不能降低七项场景及所有媒体门槛。

## 实施方案

1. 更新 relay EXPECTED_BACKEND_SHA、engine workflow checkout和两处参数；media workflow Onexus checkout、tests/media/app/android/onexus-pin-lock.json、对应测试和README固定版本同步到已验收SHA。
2. case_root 改为 $root/$case_name/audio-$audio；汇总按同样规则读取 status、SHA256SUMS、所有hash文件。确认下游artifact扫描兼容递归目录。
3. 先核对实际源码及LF/diff。执行已有纯文件 relay合同和onexus_ephemeral测试；临时Python抽取工作流汇总代码，以七组独立JSON/hash夹具验证全部成功、静音失败不会被有声覆盖、文件损坏被拒绝。禁止伪造云端变量启动guarded测试。
4. 显式提交范围，等待当前媒体run46634068043的关键首次编译结果后统一推送，避免连续取消耗时云端任务。记录实际新run结果。
