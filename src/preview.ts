import MarkdownIt from 'markdown-it'

const renderer = new MarkdownIt({ html: false, linkify: false, typographer: false })
const escape = renderer.utils.escapeHtml

// No URL from the input becomes an addressable DOM resource or a clickable link.
renderer.renderer.rules.link_open = (tokens, i) =>
  '<span class="link" title="' + escape(String(tokens[i].attrGet('href') || '')) + '">'
renderer.renderer.rules.link_close = () => '</span>'
renderer.renderer.rules.image = (tokens, i, opts, env, output) => {
  const token = tokens[i]
  const src = String(token.attrGet('src') || '')
  const label = escape(output.renderInlineAsText(token.children || [], opts, env) || '图片')
  if (env?.illustrate && src === 'river.webp') return '<span class="illustration">' + label + '</span>'
  return '<span class="image">' + label + ' · ' + escape(src) + '</span>'
}

export function preview(body: string, illustrate = false) {
  return renderer.render(body, { illustrate })
}
