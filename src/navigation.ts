import { sectionMarkdown, type Section } from './extractor/outline.ts'
import type { Response } from './worker.ts'

/** One selected section persists across views, never across extractions. */
export function setupOutline() {
  const get = (id: string) => document.getElementById(id)!
  const bar = get('outline-bar')
  const toggle = get('outline-toggle') as HTMLButtonElement
  const list = get('outline')
  const hint = get('outline-hint')
  const article = get('article')
  const prose = get('prose')
  const raw = get('raw')
  const label = get('section-label')
  let doc: Response | undefined
  let selected = -1
  let mode = false
  let active: HTMLElement | undefined

  function controls(section?: Section) {
    get('section-info').hidden = get('section-actions').hidden = !section
    for (const button of get('section-actions').querySelectorAll('button')) button.disabled = !section
    hint.hidden = !!section
    label.textContent = label.title = section ? section.number + '　' + section.label : ''
    get('section-scope').textContent = section?.descendants ? '含 ' + section.descendants + ' 个子节' : ''
  }

  function close() {
    if (list.hidden) return false
    list.hidden = true
    toggle.setAttribute('aria-expanded', 'false')
    if (list.contains(document.activeElement)) toggle.focus()
    return true
  }

  function reset(data?: Response) {
    close()
    doc = data
    selected = -1
    active = undefined
    controls()
    list.replaceChildren()
    const count = doc?.outline.sections.length ?? 0
    bar.hidden = !doc
    toggle.disabled = !count
    get('outline-count').textContent = count ? String(count) : ''
    hint.textContent = count ? '选择标题，定位并导出小节' : '正文没有小节标题'
    prose.classList.toggle('plain', !!data && !data.preview)
  }

  function clearHighlight() {
    if (!active) return
    active.classList.remove('current-heading')
    active.removeAttribute('tabindex')
    if (active.tagName === 'SPAN') active.replaceWith(active.textContent!)
    active = undefined
  }

  function locate(focus: boolean) {
    clearHighlight()
    const section = doc?.outline.sections[selected]
    if (!doc || !section) return
    const pane = mode ? raw : article
    if (mode || !doc.preview) {
      // Split only at the chosen line. textContent remains byte-for-byte
      // identical to the export even when titles repeat or lines wrap.
      const text = mode ? doc.markdown : doc.body
      const offset = mode ? text.length - doc.body.length - 1 : 0
      const start = offset + section.start
      const newline = text.indexOf('\n', start)
      const end = newline < 0 ? text.length : newline
      active = document.createElement('span')
      active.dataset.section = String(selected)
      active.textContent = text.slice(start, end)
      const container = mode ? raw : prose
      container.replaceChildren(text.slice(0, start), active, text.slice(end))
    } else {
      active = prose.querySelector<HTMLElement>('[data-section="' + selected + '"]') ?? undefined
    }
    if (!active) return
    active.classList.add('current-heading')
    active.tabIndex = -1
    if (focus) {
      active.focus({ preventScroll: true })
      get('result').scrollIntoView({ block: 'nearest' })
    }
    pane.scrollTop += active.getBoundingClientRect().top - pane.getBoundingClientRect().top - 18
  }

  function select(index: number) {
    const section = doc?.outline.sections[index]
    if (!section) return
    list.children[selected]?.removeAttribute('aria-current')
    selected = index
    list.children[index].setAttribute('aria-current', 'location')
    close()
    controls(section)
    locate(true)
  }

  toggle.onclick = () => {
    if (close() || !doc || toggle.disabled) return
    if (!list.childElementCount) {
      const fragment = document.createDocumentFragment()
      for (const [index, section] of doc.outline.sections.entries()) {
        const button = document.createElement('button')
        button.dataset.index = String(index)
        button.style.paddingInlineStart = 12 + 16 * (section.number.split('.').length - 1) + 'px'
        const number = document.createElement('span')
        number.textContent = section.number
        const title = document.createElement('span')
        title.textContent = button.title = section.label
        button.append(number, title)
        fragment.append(button)
      }
      list.append(fragment)
    }
    list.hidden = false
    toggle.setAttribute('aria-expanded', 'true')
    const entry = list.children[Math.max(0, selected)] as HTMLElement
    entry.focus()
  }
  list.onclick = event => {
    const button = (event.target as Element).closest('button')
    if (button) select(Number(button.dataset.index))
  }
  list.onkeydown = event => {
    const current = Number((event.target as HTMLElement).dataset.index)
    const last = list.childElementCount - 1
    const index = event.key === 'ArrowDown' ? Math.min(last, current + 1)
      : event.key === 'ArrowUp' ? Math.max(0, current - 1)
        : event.key === 'Home' ? 0 : event.key === 'End' ? last : -1
    if (index === -1) return
    event.preventDefault()
    const button = list.children[index] as HTMLElement
    button.focus()
  }
  get('section-reset').onclick = () => {
    close()
    clearHighlight()
    list.children[selected]?.removeAttribute('aria-current')
    selected = -1
    controls()
    article.scrollTop = raw.scrollTop = 0
    toggle.focus()
  }

  return {
    reset,
    close,
    show(markdown: boolean) {
      mode = markdown
      locate(false)
    },
    selection() {
      return doc?.outline.sections[selected]
    },
    markdown() {
      return doc ? sectionMarkdown(doc.body, doc.outline, selected) : ''
    },
  }
}
