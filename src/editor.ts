const source = document.querySelector<HTMLTextAreaElement>('#source')!
const editor = document.querySelector<HTMLElement>('#editor')!
const highlight = document.querySelector<HTMLElement>('#highlight')!
const overlay = document.querySelector<HTMLElement>('#overlay')!
const wrap = document.querySelector<HTMLButtonElement>('#wrap')!

function escape(s: string) {
  return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

// This is only syntax coloring. Escape all input fragments, including incomplete tags.
function color(line: string) {
  const parts: string[] = []
  let end = 0
  for (const m of line.matchAll(/<!--.*?-->|<\/?[a-z!][^<>]*>/ig)) {
    const tag = m[0]
    parts.push(escape(line.slice(end, m.index)))
    if (tag.startsWith('<!--')) {
      parts.push('<b class="comment">' + escape(tag) + '</b>')
    } else {
      const head = tag.match(/^<\/?[^\s>]+/)![0]
      parts.push('<b>' + escape(head) + '</b>')
      const tail = tag.slice(head.length, -1)
      for (const part of tail.match(/"[^"]*"|'[^']*'|[\w:-]+|./gu) ?? []) {
        const safe = escape(part)
        if (/^["']/.test(part)) parts.push('<i>' + safe + '</i>')
        else if (/^\w/.test(part)) parts.push('<em>' + safe + '</em>')
        else parts.push(safe)
      }
      parts.push('<b>&gt;</b>')
    }
    end = m.index + tag.length
  }
  parts.push(escape(line.slice(end)))
  return '<span>' + parts.join('') + '</span>'
}

function sync() {
  overlay.scrollTop = source.scrollTop
  overlay.scrollLeft = source.scrollLeft
}

export function paint() {
  const html = source.value
  const plain = !html || html.length > 60_000 || html.split('\n', 2001).length > 2000
  editor.classList.toggle('plain', plain)
  highlight.innerHTML = plain ? '' : html.split('\n').map(color).join('')
  sync()
}

new ResizeObserver(() => {
  overlay.style.width = source.clientWidth + 'px'
  overlay.style.height = source.clientHeight + 'px'
  sync()
}).observe(source)
source.addEventListener('scroll', sync)
wrap.onclick = () => {
  const off = editor.classList.toggle('nowrap')
  wrap.setAttribute('aria-pressed', String(!off))
  source.wrap = off ? 'off' : 'soft'
  sync()
}
