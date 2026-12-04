# 278：Android远控pinch与指针捕获

实现必须在独立 worktree `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-278-20261202` 中进行；该树基于已完成277的 Oreach `c41a72c58caa03883eae1d3b2c394399f4d0b8c2`，分支为 `codex/oreach-android-pointer-pinch`。不要编辑主 Oreach checkout 或其它 `.local/wt`。在该 worktree 内提交到任务分支，完成后由主代理审阅并 cherry-pick 到 `dev`。

依据 `control2/reports/270-prototype-remaining-capabilities.md` T3/C02/C03。必须等276和277实现审阅后，独立重读最新源码和本任务；与Android媒体视图、平台挂载、UiRemotePlatform或输入映射器同文件的前任务先合入再实施。原型只读。

先核当前冻结C ABI触控事件与真实host平台的可用字段、原始尺寸/旋转/缩放映射，以及Android Pointer Capture系统回调；不得假设协议具备能力。任务仅实现真实可用范围：双指pinch驱动本地画面缩放/平移并将点击按逆变换映射；Android pointer capture进入/退出/丢失焦点、系统取消时有真实状态回填并释放全部远端按键/触点。若需要但ABI没有主机接触点/生命周期合同，则保留tablet disabled，报告可验证缺口给主代理，不能私改冻结ABI或只亮开关。

开始先写方案和独占路径、LF/diff/源码行为。静态几何内存复现覆盖旋转、letterbox、非均匀屏幕比例、平移缩放和边界；检查用户缩放设置持久化/重建。平台系统输入、焦点丢失/退出/stop时不得留下pressed。定向Android instrumentation覆盖pinch二指、第三指拒绝/处理合同、捕获成功/拒绝/异常退出、相同媒体会话与清理。全部运行仅云端，不本机编译/设备/adb。

完成后写 `control2/reports/278-android-pointer-and-pinch.md`，记录实际ABI/host能力、路径、证据与待验。commit --only精确Oreach路径，不推送、不改变上游锁；等待主代理统一触发真实Android cloud测试。务实只修复现行可复现问题。
