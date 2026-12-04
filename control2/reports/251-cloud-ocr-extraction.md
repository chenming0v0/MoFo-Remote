# 251：固定 OCR 云端解包修复

最新run46641935931 / attempt1 / SHA60e95cc的interactive已通过真实桌面像素与签名音频准备，仍失败于固定OCR安装：安装器退出0、日志空、请求目录没有tesseract.exe。固定5.5.0上游NSIS脚本使用MultiUser初始化并读取安装目录；当前产物未记录最终安装位置，不能把返回0当成功。

改为云端7-Zip直接解包已校验size/SHA256的官方NSIS归档到全新RUNNER_TEMP隔离目录，保留DLL和许可；不寻找系统现有OCR。新ocr.py单独记录解包stdout/stderr和返回码，继续要求唯一tesseract.exe。prepare.py仍执行实际5.5.0版本及英语模型校验、公开证据manifest及后续真实图像OCR门禁。GitHub Windows2022官方镜像清单包含7zip。

本地Python文件夹具调用实际extract_ocr函数并替换进程调用，验证含空格路径、成功、缺文件、重复文件、非零退出、缺工具、旧目录六分支；未运行任何外部程序或媒体。两文件AST/LF通过，来源哈希、hosted环境检查和版本/语言断言保留。实际解包与回环等待新SHA云端运行。

参考：[GitHub Windows2022镜像清单](https://github.com/actions/runner-images/blob/main/images/windows/Windows2022-Readme.md)、[NSIS MultiUser](https://nsis.sourceforge.io/Docs/MultiUser/Readme.html)。
