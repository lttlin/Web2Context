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

// Recognize only numbered references with a matching exported definition.
// An inline rule leaves escaped text, code spans and fenced examples alone.
renderer.inline.ruler.before('link', 'note_ref', (state, silent) => {
  if (!state.env.noteCount || !state.src.startsWith('[^', state.pos)) return false
  const match = /^\[\^([1-9]\d*)\]/.exec(state.src.slice(state.pos, state.posMax))
  if (!match || Number(match[1]) > Number(state.env.noteCount)) return false
  if (!silent) state.push('note_ref', 'sup', 0).content = match[1]
  state.pos += match[0].length
  return true
})
renderer.renderer.rules.note_ref = (tokens, i) =>
  '<sup class="note-ref">[' + escape(tokens[i].content) + ']</sup>'

export function preview(body: string, illustrate = false) {
  // A Markdown parser without footnotes can swallow a short definition as
  // a link reference. Separate only the contiguous, numbered suffix we emit.
  const start = body.lastIndexOf('\n\n[^1]: ')
  if (start < 0) return renderer.render(body, { illustrate })
  const notes = body.slice(start + 2).split(/\n\n(?=\[\^\d+\]: )/)
  const items: string[] = []
  for (const [i, note] of notes.entries()) {
    const prefix = '[^' + (i + 1) + ']: '
    if (!note.startsWith(prefix) || /\n(?!\n|    )/.test(note)) return renderer.render(body, { illustrate })
    const value = note.slice(prefix.length).replace(/\n    /g, '\n')
    items.push('<li>' + renderer.render(value, { illustrate }) + '</li>')
  }
  const content = renderer.render(body.slice(0, start), { illustrate, noteCount: items.length })
  return content + '<section class="footnotes" aria-label="脚注"><h2>脚注</h2><ol>' + items.join('') + '</ol></section>'
}
