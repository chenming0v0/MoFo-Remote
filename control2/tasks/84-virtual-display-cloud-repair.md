# 84：副屏真实云端构建与签名策略

工作根C:/Users/HEI/Desktop/MoFo-Remote(2)，只Oreach/dev2。先完整读CLOUD-ONLY、报告77及virtual-display/docs。用户已授权修复；先写方案读源码/diff/CRLF。不得Git写入、联系/派遣代理；禁止本机应用/驱动/模拟器/runner/任何编译或设备调试，全部运行只真正云端。

真实run46266005059与46265999771源043db66，失败日志.local/control2-ci/vdd-46266005059.log。
- helper missing CoCreateGuid/StringFromGUID2；主代理已在未提交common.cpp加<objbase.h>，必须保留。
- driver CMake源路径D:\a...导致\a转义；主代理已在未提交ci/driver-build/CMakeLists.txt用file(TO_CMAKE_PATH)归一4个输入，保留核对。
- 官方包Authenticode与CAT checks后signtool /kp失败：Signing Cert does not chain to a Microsoft Root Cert。不能关闭安全/导入根/自签；需查UMDF/IddCx真实适用安装策略和官方文档，判断/kp是否对用户模式驱动误用。若确实必须微软签名，找成熟正式签名且源/许可对应的组件或维持失败并提出具体可行路径，不能仅移除检查宣称安装可用。

目标：修确定源码编译/链接，准确判断生产安装策略，将专用实际测试从空缺selfhosted改为真正github-hosted Windows可行路径（已有session2 interactive=true/DISPLAY1 1024x768实际证据），要实际执行pnputil/SwDevice/扩展/像素/恢复才能成功，禁止伪造云端变量、本机替代。若hosted系统策略拒绝就保留真实失败供后续处理。不要求代理直接dispatch未提交代码。

独占Oreach virtual-display/**及.github/workflows/virtual-display-control2.yml、report84。其他文件只读，尤其FFI/UI/host接线由后续任务负责。源与许可实体已经固定，非必要不更换。检查独立helper实际系统行为与Windows API声明，不需要为了理论风险过度扩展。完整报告源码改动、官方依据、云端命令、仍待验，所有相关原始日志保留。不要发上游Issue，用户授权Issues主代理集中发自仓决策。
