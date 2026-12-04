# 对照预览签名

Android 使用独立固定预览证书，私钥仅保存在被忽略的本机 .local/control2-signing 与 Oreach GitHub Actions secrets。不同于另一组签名和应用 ID。工作流通过四个 CONTROL2_ 前缀 secret 获取，不输出密钥。

证书 SHA256：`b899ca78accd28bbc7f6881a334fe13157819b472802266cf59f43ee342354bd`。

Windows 首版未购买 Authenticode 证书；安装 EXE 以 SHA256 和 GitHub Release 来源验收，实际签名状态写入交付报告。
