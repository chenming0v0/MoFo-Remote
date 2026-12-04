# 259：OCR 版本与固定模型检查

Oreach提交 `60e6690`。真实media run46650942639（SHA6569c34）的交互准备已成功解包并找到唯一OCR程序，desktop/audio成功；失败为版本或语言校验，旧脚本没有保存两条探测输出，无法仅凭旧产物确定具体字段。精确下载17.7MB交互证据并核对61项manifest全部成功。

修复将版本/语言探测集中到ocr.py，先写stdout/stderr/退出码再断言。实际版本严格接受5.5.0与上游Windows固定发布形式的v前缀/20241111后缀，固定下载hash保持不变。英语模型目录写入tooling清单，运行阶段重新核验实际模型文件hash，并在语言查询和画面OCR中显式指定相同目录与eng。上游固定源码的configure.ac使用git describe作为版本字符串来源。

七种替代subprocess的文件夹具通过（标准/发布版本、错误版本、缺语言、非零、空输出），四个Python源码AST/LF与git diff通过。本机未执行OCR；真实版本输出、模型加载与完整Sunshine回环须由下一云端确认，未宣称此项已验收。
