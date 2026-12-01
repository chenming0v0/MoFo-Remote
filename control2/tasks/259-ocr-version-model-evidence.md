# 259：OCR 版本与英语模型真实校验

主代理执行。最新媒体 run46650942639 SHA6569c34 的精确交互证据已下载到 C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/258-interactive。7zip 解包返回0并找到唯一 tesseract.exe，desktop/audio通过；失败为版本或英语模型验证，旧脚本丢弃两条命令输出。

先读固定源归档与实际prepare/交互OCR调用。修复版本标识兼容、明确固定tessdata目录且贯穿实际OCR调用；必须保留真实5.5.0、固定模型hash、语言eng、回环和来源门槛，保存两条命令stdout/stderr/退出码再断言。先写方案、检查行尾和diff；仅Python文件/归档/内存夹具，不本机运行OCR、安装器、媒体、编译或runner。限定主Oreach scripts/media/hosted_desktop/ocr.py、prepare.py及实际OCR消费脚本的必要修正；按真实证据写报告并显式提交。
