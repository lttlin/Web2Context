import type { Warning } from './extractor/index.ts'

export const feedback: Record<Warning, [string, string]> = {
  verification: ['可能是验证页', '未提取验证页内容。请检查有权使用的本地 HTML 是否已包含正文。'],
  missing: ['未找到正文', '请提供含正文的 HTML 源码。仅有网址、加载占位符或需脚本渲染的页面无法提取。'],
  oversize: ['源码过长', '请将输入缩小到 2,097,152 个字符以内。'],
  complex: ['网页结构过于复杂', '表格展开范围过大或网页结构过于复杂，请拆分表格或只保留所需的正文片段。'],
  partial: ['正文可能不完整', '网页含有登录或订阅提示，结果可能仅包含部分正文。'],
  short: ['正文较短', '提取到的内容较少，请核对原网页是否完整。'],
}
