# 447：当前整合候选云端门禁修复

已提交到父Oreach dev：444修复为e74912ddff4f5bd5c60b26621cbbb7cef9fa2613，447三个入口修复为bd3da55。随后446正式Kotlin云端回归已拣选为91f382479f1686ee037034e2a64adbc6d8a19af3。父已先将91f3824推至dev验证现有修复，448双进程接线完成后再整合下一批。

## 实际失败与处理

| 来源 | 原因 | 修复与保留要求 |
|---|---|---|
| media run46779059867 / SHA08fc7ff / job143113557035 | test_delivery仍断言旧80项，源码现96项 | 保留旧26流配置及新增6当前流、8队列、2Mapper，精确95普通通过＋1原条件项；对新增16项同样验证缺失/失败/跳过拒绝 |
| 同run / job143114843038 | windows_sunshine.py来源摘要仍为integration=2版本 | 相对0fbcc7c逐字确认唯一变化是标记2→3，只重绑该真实摘要；其余固定来源及包长合同不变 |
| engine run46778309869 / SHAc2e50e4 / job143109530148 | 普通--lib单测unwrap专用OREACH_ACK_TEST_DIRECTORY | 环境存在时保留原证据；普通入口随机独占临时目录，仅回收自己创建两文件和空目录；原dropped=2/count=1/failed封存断言不变 |

444已完成全文报告和6源hash对Git blob复核后关闭并集成。其SDL失败EVENTS回收和原生libtest多行解析保留原1+1+12、完整五档probe及renderer/stereo门槛。

## 实际允许验证

- 定向Python文件/mock共54项：delivery7、mode_probe17、restart11、MTU7、cloud12，全部通过。
- 临时脚本`C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/verify_447.py`从6个固定上游归档读取46份原始源码，再执行正式check_sources，对22份生产文件及3组补丁实际输出重审通过。输出447-source-review.json保留完整证明。
- engine静态446文件、manager静态76源文件、UTF-8/LF、git diff --check通过。
- 446原始artifact15556338881/22434bytes/SHA256 452a871862150b30d36e713177d78e6ec51f5dd610fa6de38fdb3c18d0f71602已父重新核API、ZIP CRC、XML10/0失败/0错误/0跳过及完整命令返回码。59份源/build记录逐Git blob和当前父源码一致；父核验447前后生产client/domain未变。独立原云run46780826226，不冒充新整合候选已跑。

未执行本机编译或媒体。最新08fc完整媒体中x86_64 NDK依赖已成功；arm64及Sunshine仍在原云端构建。新整合候选仍需Windows原生重验、两平台真实媒体、完整同批准双切、UI最终原型对照及硬件高帧率证据。

原始失败日志、固定上游、核验脚本和JSON保存在父scratch：C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch。446父复核为446-parent-verified.json。旧261/265报告WIP保留。

## 同父候选新增真实云端证据

91f382479f1686ee037034e2a64adbc6d8a19af3：Current stream manager run46782029794及Desktop input Kotlin run46782029993均成功。父已下载原始产物，重核API size/digest/全部ZIP CRC、源码Git blob、逐方法日志、两份原始认证ACK和失败封存；具体数量与源码清单见同名JSON current_candidate_cloud。输入10项再次真实通过。manager验证核心流协商/认证/队列，media_executed=false；完整平台媒体仍待当前候选执行。
