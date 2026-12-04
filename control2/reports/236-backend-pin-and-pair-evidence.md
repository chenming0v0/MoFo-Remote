# 236：已验收后端与双端证据修复

Oreach 本地提交 `7d7339c`，尚未推送。

Onexus 来源 `9c4bc8d992998c99af17c0fcadffca99b9d02c54` 的 Rust run `46631863509` 全部成功；CF run `46631863583` 成功。relay EXPECTED_BACKEND_SHA、engine checkout/两处参数、media checkout、onexus-pin-lock.json、测试与README现已统一。

Android host-pair 同名静音/有声场景原来都写 `$root/$case_name`，234证据证明首轮被覆盖。现在按 `$root/$case_name/audio-$audio` 分目录；汇总按同一路径读取状态、哈希，并核对 case/audio_requested 身份。七轮场景和媒体阈值保留。

验证：7项relay文件合同、11项onexus_ephemeral文件夹具通过；实际Onexus checkout、manifest和Cargo.lock匹配。临时 `C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/236-evidence-fixtures.py` 抽取真实workflow汇总代码：七轮全部成功通过；静音失败、有声错放到静音目录、哈希破坏、缺少静音状态四组负例全部拒绝。artifact审计使用递归rglob，兼容新增子目录。非vendor文件LF与git diff --check通过。

本机没有运行应用或构建；七轮实际系统效果仍需新SHA云端验收。
