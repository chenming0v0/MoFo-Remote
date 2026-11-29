# 94：接手91 Android正式声音与API34+输入

先读共同要求、task91、report67/75/85/86、当前PLAN和media-v1。91旧代理已停止，报告91尚未生成；Android源码已有未提交录音/投屏/无障碍/DisplayInputGeometry改动，先完整审查并保留有效工作。当前Oreach dev2基线905133a，以实际git确认。

独占`Chenova-Oreach/androidApp/src/**`、`engine/ffi/src/android_assembly/**`、`engine/host/android/**`、`engine/client/android/**`、`tests/media/android/**`。不改common、desktop、ffi/lib.rs/trusted.rs、manifest/lock/workflow/scripts/media/source lock、core或Ornova。需要公共接线交报告精确建议。

继续实现真实系统播放采集/Opus/AudioTrack链路，允许权限时stereo、拒绝时明确静音并可观看；复用Sunshine/Moonlight路径。API34+使用官方MediaProjectionConfig/完整显示来源、onCapturedContentResize/旋转尺寸与Accessibility坐标映射，完整屏幕且可精确映射时开放输入，单应用捕获不错误注入。保护Projection通知/系统stop/锁屏/权限撤销/cancel与busy owner回收。保留85/86 TS同Engine长期owner和late callback防护。新增针对API24/33/37的真实能力/OS反馈云端测试源码，不能本机运行。

report94先方案后实施结果，精确ABI/导出/字段/来源hash变动与共享UI新入口建议，指出需主代理集成的公共补丁。必须完成可审查实现，不能只列计划等待动手。
