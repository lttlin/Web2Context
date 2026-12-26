import { combineSections, type Outline } from './extractor/outline.ts'

type DocumentSource = { body: string; title: string; outline: Outline }

// Keep explicit choices independent of the sections covered by each parent.
// Unchecking a parent restores exactly the children the reader had marked.
export function createSelection(source: DocumentSource) {
  const { outline, body, title } = source
  const checked = new Set<number>()
  function snapshot() {
    const result = combineSections(body, outline, checked)
    const range = result.roots.map(index => {
      const section = outline.sections[index]
      const children = section.descendants ? '（含 ' + section.descendants + ' 个子节）' : ''
      return section.number + ' ' + section.label + children
    }).join('、')
    return { ...result, range, picked: checked.size }
  }
  return {
    sections: outline.sections,
    name: '所选小节-' + (title || '未命名'),
    snapshot,
    set(index: number, value: boolean) {
      if (Number.isInteger(index) && outline.sections[index]) {
        if (value) checked.add(index)
        else checked.delete(index)
      }
      return snapshot()
    },
    clear() {
      checked.clear()
      return snapshot()
    },
  }
}

export function setupCombination(save: (text: string, title: string) => void) {
  const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
  const open = get<HTMLButtonElement>('combine-open')
  const dialog = get<HTMLDialogElement>('combine-dialog')
  const list = get('combine-list')
  const preview = get<HTMLTextAreaElement>('combine-preview')
  const range = get('combine-range')
  const feedback = get('combine-feedback')
  const clear = get<HTMLButtonElement>('combine-clear')
  const copy = get<HTMLButtonElement>('copy-selection')
  const download = get<HTMLButtonElement>('download-selection')
  type Selection = ReturnType<typeof createSelection>
  let selection: Selection | undefined
  let output: ReturnType<Selection['snapshot']> | undefined
  let request = 0
  let cursor = 0
  const inputs: HTMLInputElement[] = []

  function checkRange() {
    range.tabIndex = range.scrollHeight > range.clientHeight ? 0 : -1
  }
  new ResizeObserver(checkRange).observe(range)

  function buildList(sections: Outline['sections']) {
    const fragment = document.createDocumentFragment()
    for (const [index, section] of sections.entries()) {
      const row = document.createElement('label')
      row.style.setProperty('--depth', String(section.number.split('.').length - 1))
      const input = document.createElement('input')
      input.type = 'checkbox'
      input.dataset.index = String(index)
      input.tabIndex = index === 0 ? 0 : -1
      const scope = document.createElement('small')
      scope.id = 'combine-scope-' + index
      input.setAttribute('aria-label', section.number + ' ' + section.label)
      input.setAttribute('aria-describedby', scope.id)
      const number = document.createElement('span')
      number.textContent = section.number
      const name = document.createElement('span')
      name.textContent = section.label
      row.append(input, number, name, scope)
      inputs.push(input)
      fragment.append(row)
    }
    list.append(fragment)
  }

  function render(next?: ReturnType<Selection['snapshot']>) {
    request++
    output = next
    feedback.textContent = ''
    const count = next?.picked ?? 0
    const badge = get('combine-count')
    badge.textContent = count ? String(count) : ''
    badge.hidden = !count
    open.setAttribute('aria-label', count ? '组合小节，已选 ' + count + ' 项' : '组合小节')
    get('combine-picked').textContent = '已选 ' + count + ' 项'
    clear.disabled = copy.disabled = download.disabled = !count
    get('combine-summary').textContent = count && next
      ? '导出 ' + next.roots.length + ' 段 · 共 ' + next.sectionCount + ' 节 · ' + next.noteCount + ' 条脚注'
      : '尚未选择小节'
    const text = next?.markdown ?? ''
    if (preview.value !== text) {
      preview.value = text
      preview.setSelectionRange(0, 0)
      preview.scrollTop = 0
    }
    get('combine-size').textContent = text ? text.trimEnd().length.toLocaleString('zh-CN') + ' 字符' : ''
    const description = next?.range ?? ''
    if (range.textContent !== description) {
      range.textContent = description
      range.scrollTop = 0
    }
    range.hidden = !count
    if (count) checkRange()

    if (!selection || !next) return
    const sections = selection.sections
    let parent = -1, root = 0
    for (const [index, input] of inputs.entries()) {
      if (index === next.roots[root]) parent = next.roots[root++]
      const covered = parent >= 0 && index > parent && index <= parent + sections[parent].descendants
      const row = input.parentElement!
      const scope = row.lastElementChild!
      const sub = sections[index].descendants
      const caption = covered ? '随 ' + sections[parent].number + ' 导出' : sub ? '含 ' + sub + ' 个子节' : ''
      if (scope.textContent !== caption) scope.textContent = caption
      row.classList.toggle('covered', covered)
    }
  }

  function move(index: number) {
    inputs[cursor].tabIndex = -1
    cursor = index
    inputs[cursor].tabIndex = 0
  }
  list.addEventListener('focusin', event => {
    if (event.target instanceof HTMLInputElement) move(Number(event.target.dataset.index))
  })
  list.onkeydown = event => {
    if (!(event.target instanceof HTMLInputElement)) return
    const last = inputs.length - 1
    const index = event.key === 'ArrowDown' ? Math.min(cursor + 1, last)
      : event.key === 'ArrowUp' ? Math.max(cursor - 1, 0)
        : event.key === 'Home' ? 0 : event.key === 'End' ? last : -1
    if (index === -1) return
    event.preventDefault()
    inputs[index].focus()
  }
  list.onchange = event => {
    const input = event.target
    if (!selection || !(input instanceof HTMLInputElement)) return
    move(Number(input.dataset.index))
    render(selection.set(cursor, input.checked))
  }
  clear.onclick = () => {
    if (!selection) return
    for (const input of inputs) input.checked = false
    render(selection.clear())
    inputs[0].focus()
  }

  copy.onclick = async () => {
    if (!output?.markdown || !dialog.open) return
    const current = ++request
    try {
      await navigator.clipboard.writeText(output.markdown)
      if (dialog.open && current === request) feedback.textContent = '已复制所选 Markdown'
    } catch {
      if (!dialog.open || current !== request) return
      preview.focus()
      preview.select()
      feedback.textContent = '已选中预览，请使用系统复制或按 ⌘ / Ctrl + C'
    }
  }
  download.onclick = () => {
    if (!selection || !output?.markdown || !dialog.open) return
    request++
    save(output.markdown, selection.name)
    feedback.textContent = '已生成 Markdown 文件'
  }
  dialog.onclose = () => {
    if (dialog.open) return
    request++
    if (inputs.length) open.focus({ preventScroll: true })
  }

  return {
    reset(source?: DocumentSource) {
      if (dialog.open) dialog.close()
      selection = source?.outline.sections.length ? createSelection(source) : undefined
      open.disabled = open.hidden = !selection
      list.replaceChildren()
      inputs.length = 0
      cursor = 0
      render()
    },
    show() {
      if (!selection || dialog.open) return
      request++
      if (!inputs.length) {
        buildList(selection.sections)
        render(selection.snapshot())
      }
      feedback.textContent = ''
      dialog.showModal()
      inputs[cursor].focus()
    },
  }
}
