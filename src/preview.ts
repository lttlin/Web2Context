import MarkdownIt from 'markdown-it'
import type { Section } from './extractor/outline.ts'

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

type HeadingMap = Map<number, { section: Section; index: number }>

// Use emitted source positions, never heading text or ids from the input.
renderer.renderer.rules.heading_open = (tokens, i, opts, env, output) => {
  const token = tokens[i]
  const line = token.map?.[0]
  const headings = env?.headings
  const entry = headings instanceof Map && headings.get(line)
  if (entry && token.level === 0 && token.tag === 'h' + entry.section.level) {
    headings.delete(line)
    token.attrSet('data-section', String(entry.index))
    const text = output.renderInlineAsText(tokens[i + 1].children ?? [], opts, env)
    if (text.trim()) entry.section.label = text.trim()
  }
  return output.renderToken(tokens, i, opts)
}

export function preview(body: string, illustrate = false, sections: Section[] = []) {
  const headings: HeadingMap = new Map()
  let line = 0, cursor = 0
  for (const [index, section] of sections.entries()) {
    while (cursor < section.start) {
      const c = body[cursor++]
      if (c === '\n' || (c === '\r' && body[cursor] !== '\n')) line++
    }
    headings.set(line, { index, section })
  }
  const html = renderBody(body, illustrate, headings)
  // A malformed multiline code span can swallow later headings. In that case
  // the plain view can still navigate to the exact emitted Markdown offsets.
  return headings.size ? '' : html
}

function renderBody(body: string, illustrate: boolean, headings: HeadingMap) {
  // A Markdown parser without footnotes can swallow a short definition as
  // a link reference. Separate only the contiguous, numbered suffix we emit.
  const start = body.lastIndexOf('\n\n[^1]: ')
  if (start < 0) return renderer.render(body, { illustrate, headings })
  const notes = body.slice(start + 2).split(/\n\n(?=\[\^\d+\]: )/)
  const items: string[] = []
  for (const [i, note] of notes.entries()) {
    const prefix = '[^' + (i + 1) + ']: '
    if (!note.startsWith(prefix) || /\n(?!\n|    )/.test(note)) return renderer.render(body, { illustrate, headings })
    const value = note.slice(prefix.length).replace(/\n    /g, '\n')
    items.push('<li>' + renderer.render(value, { illustrate }) + '</li>')
  }
  const content = renderer.render(body.slice(0, start), { illustrate, headings, noteCount: items.length })
  return content + '<section class="footnotes" aria-label="脚注"><h2>脚注</h2><ol>' + items.join('') + '</ol></section>'
}
