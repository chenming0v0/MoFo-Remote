# Oreach 云端完整归档集成

主代理仅修改未被子代理占用的两平台workflow、scripts/windows-verify.py及新增scripts/package-cloud.py。Windows补run_attempt；APK和EXE构建在原有校验后生成完整dist ZIP，独立正式资产与ZIP同run上传。原始dist上传显式保留隐藏文件。实际发布归档仅CI可执行。

纯Python临时格式样本确认隐藏.gitkeep被保留、原清单逐文件校验、字节篡改被拒绝；YAML解析和git diff --check通过。真实APK/EXE打包待标准传输依赖统一后云端运行。本机没有编译或创建真实发布包。其他仓和原型的打包仍按41任务逐项完成。
