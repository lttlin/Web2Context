# Security and privacy

Web2Context requires no API keys to run locally. Keep secrets outside the project directory. Anything placed in browser code, public assets or a client build may be visible to others.

Vite is configured to skip `.env` files and to expose no prefixed environment variables to the client. The build disables automatic copying of the `public/` folder. Reference only assets intended for publication.

Use minimal, synthetic HTML to report extraction bugs. Saved pages and exported links can carry personal data, hidden form values or signed URLs. Check the Markdown before sharing it or rendering external images.

## Reporting a problem

For sensitive findings, use **Security → Report a vulnerability** if available. Otherwise, ask the maintainer for a private channel without posting details. Use synthetic samples and redact access tokens, personal paths and account details from logs. If a real credential was exposed, revoke it at the provider and replace it promptly.

## 安全与隐私

Web2Context 在本地运行无需 API 密钥。请把密钥保存在项目目录以外。浏览器代码、公开素材和前端构建文件中的信息可能对他人可见。

Vite 跳过 `.env` 文件，也不向前端暴露带前缀的环境变量。构建已关闭 `public/` 目录的自动复制，只应在代码中引用允许公开的资源。

请用精简的虚构 HTML 复现提取问题。已保存的网页和导出的链接可能带有个人信息、隐藏表单值或签名网址。分享 Markdown 或加载外部图片前，请先检查内容。

如发现敏感问题，请优先使用 GitHub 的私密漏洞报告功能。若该功能未开启，请先联系维护者获取私密沟通渠道，不要公开细节。请使用虚构样例，并从日志中移除访问令牌、个人路径和账号信息。若真实凭据曾经公开，请及时在服务商处撤销并更换。
