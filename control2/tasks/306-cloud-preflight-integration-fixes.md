# 306：修复新候选的真实云端构建前检查

主代理执行。辰林已授权继续修复和推送dev。先核对当前源码与LF/diff，再修改，所有验证仅Python文件/内存；不本机编译。当前root b1e2848，Oreach96e7760，两个dev已远端保存。

1. Oreach Media Source run46715107408在SPDX检查失败：新增Windows reorder六个C++/header声明GPL-3.0-only，而check_spdx_coverage.py的WINDOWS_GPL_TEST_FILES仍只登记原四文件。六文件实际同renderer_smoke编入GPL客户端回归并复用生产bridge，原声明正确；在精确角色映射添加六个路径，保留目录内Python AGPL规则、vendor/hash/许可证检查，补一个新C++角色正反例。写集仅 tests/media/build/check_spdx_coverage.py、test_spdx_coverage.py。
2. root prototype run46715251576在38项Python门禁测试中1项失败：test_verify_domain.py完整XML夹具仍只有2个共享类，但295增加了PreviewFinalStateTest/PreviewObservationTest必需类。保留真实门禁要求，补齐完整夹具并增逐类缺失拒绝回归；写集仅design-preview/scripts/test_verify_domain.py。
3. 执行完整同scope Python检查、静态与diff，限定路径commit；Oreach先推，再固定root gitlink并推root。报告记录失败来源、修复和真实检查数。不能改必需类集合、实际测试结果、媒体门槛或许可证来绕过失败。
