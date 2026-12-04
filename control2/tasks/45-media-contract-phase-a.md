# 45：媒体公共合同第一阶段

工作根 C:/Users/HEI/Desktop/MoFo-Remote(2)，Oreach子仓在该根下。用户已授权实现，请直接编辑但不得Git写、不得本地编译、不得调用子代理或联系运行中代理。所有shell只用fastctx on hei1491。禁止访问不带(2)的另一组。

首先读取 control2/tasks/37-media-00-contracts.md、reports/36-media-integration-plan.md 的公共接口和平台ABI、DECISIONS D008/D010/D011，以及当前engine调用风格。先确认现有源码与diff/行尾，然后完成可供并行平台实现消费的**固定合同**。

本阶段唯一可写范围：Chenova-Oreach/contracts/media-v1.md；Chenova-Oreach/engine/media-api/**；Chenova-Oreach/engine/native/include/oreach_media_v1.h；control2/reports/45-media-contract-phase-a.md。不得写core/ffi/Cargo根或UI，因为其他任务正在修改。不得改既有native/tsnet。

交付完整schema_version=1数据结构、Rust可消费traits/types、C ABI结构/回调/函数声明和所有权线程取消约束；接口要让37-01/03/04/05/06直接实现，不能只给概念草图。Rust异步可用boxed future避免强迫trait object不安全；公共类型无平台依赖。字段与媒体工作流要完整，包括认证lease、配对attempt/generation、六通道endpoint、native视频/音频sink、实际呈现回调、控制操作错误、平台注册句柄。对C/Rust结构大小/所有权给静态可检查合同，编译验证交云端。

本轮只冻结合同，不写整个集成管理器；完成后立即提交最终报告，后续集成单独派任务。务实原则：不重写密码/媒体协议，不造假能力，不为理论边角加不必要框架。报告给精确消费方法、后续写范围和云端验证需求。
