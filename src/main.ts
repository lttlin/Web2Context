import {
  createIcons, BookOpen, CalendarDays, ChevronDown, CircleCheck, CircleHelp,
  CodeXml, Copy, Download, Eye, FileCode2, FileText, FileUp, Maximize2, Minimize2,
  ListChecks, ListTree, Moon, ShieldCheck, SlidersHorizontal, Sun, Trash2, TriangleAlert, Upload,
  UserRound, WandSparkles, WrapText, X,
} from 'lucide'
import river from '../examples/river.html?raw'
import notes from '../examples/notes.html?raw'
import library from '../examples/library.html?raw'
import footnotes from '../examples/footnotes.html?raw'
import gauge from '../examples/outline.html?raw'
import verify from '../examples/verify.html?raw'
import photo from '../examples/river.webp'
import { decodeFile, filename } from './files.ts'
import { setupCombination } from './combination.ts'
import { setupOutline } from './navigation.ts'
import { paint } from './editor.ts'
import type { ExtractOptions } from './extractor/index.ts'
import { feedback } from './feedback.ts'
import type { Request, Response } from './worker.ts'

const demos = { river, notes, library, footnotes, outline: gauge, verify }
type Demo = keyof typeof demos

createIcons({ icons: {
  BookOpen, CalendarDays, ChevronDown, CircleCheck, CircleHelp, CodeXml, Copy, Download, Eye,
  FileCode2, FileText, FileUp, Maximize2, Minimize2, ListChecks, ListTree, Moon, ShieldCheck, SlidersHorizontal,
  Sun, Trash2, TriangleAlert, Upload, UserRound, WandSparkles, WrapText, X,
}, attrs: { 'aria-hidden': 'true' } })

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const source = $<HTMLTextAreaElement>('source')
const file = $<HTMLInputElement>('file')
const copy = $<HTMLButtonElement>('copy')
const download = $<HTMLButtonElement>('download')
const extract = $<HTMLButtonElement>('extract')
const form = $<HTMLFormElement>('options')
const prefs = $<HTMLDialogElement>('preferences')
const choices = $('choices')
const raw = $('raw')
const article = $('article')
const stats = $('stats')
const outline = setupOutline()
const combination = setupCombination(save)
const manual = $<HTMLDialogElement>('manual-copy')
const manualText = $<HTMLTextAreaElement>('manual-text')
manual.onclose = () => { manualText.value = '' }

// Only give horizontally scrollable preview tables a Tab stop. Recheck as
// the pane resizes or becomes visible after switching back from Markdown.
const tableOverflow = new ResizeObserver(entries => {
  for (const { target } of entries) {
    if (target.scrollWidth > target.clientWidth) target.setAttribute('tabindex', '0')
    else target.removeAttribute('tabindex')
  }
})

let demo: Demo | undefined
let result: Response | undefined
let options: ExtractOptions = {}
let showRaw = false
let toastTimer: number
let copyRequest = 0
let job: Worker | undefined
let deadline: number
let debounce: number
let pendingImport: symbol | undefined

function toast(message: string) {
  const toast = $('toast')
  toast.textContent = message
  toast.hidden = false
  clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => { toast.hidden = true }, 2400)
}

function status(state: 'ok' | 'warn' | 'idle', text: string) {
  $('status').dataset.state = state
  $('status').querySelector('span')!.textContent = text
}

function switchView(markdown: boolean) {
  showRaw = markdown
  $('markdown').setAttribute('aria-pressed', String(markdown))
  $('preview').setAttribute('aria-pressed', String(!markdown))
  raw.hidden = !result || !markdown
  article.hidden = !result || markdown
  $('placeholder').hidden = !!result
  outline.show(markdown)
}

function placeholder(title: string, message: string) {
  result = undefined
  outline.reset()
  combination.reset()
  if (manual.open) manual.close()
  $('toast').hidden = true
  copy.disabled = download.disabled = true
  $('placeholder').querySelector('h3')!.textContent = title
  $('placeholder').querySelector('p')!.textContent = message
  $('warning').hidden = true
  tableOverflow.disconnect()
  for (const element of [stats, raw, $('prose'), $('title'), $('author'), $('date')]) element.textContent = ''
  switchView(showRaw)
}

function failed(title: string, message: string) {
  status('warn', title)
  placeholder(title, message)
}

function display(data: Response) {
  if (!data.markdown) return failed(...feedback[data.warning || 'missing'])
  result = data
  outline.reset(data)
  combination.reset(data)
  copy.disabled = download.disabled = false
  const warning = data.warning && feedback[data.warning]
  const state = warning ? warning[0] : '提取成功'
  status(warning ? 'warn' : 'ok', data.cleanedLinks ? state + ' · 已清理 ' + data.cleanedLinks + ' 个链接' : state)
  $('warning').hidden = !warning
  $('warning').querySelector('span')!.textContent = warning?.[1] || ''
  raw.textContent = data.markdown
  $('title').textContent = data.title
  $('title').hidden = !data.title
  $('author').textContent = data.author
  $('date').textContent = data.date
  $('author').parentElement!.hidden = !data.author
  $('date').parentElement!.hidden = !data.date
  $('details').hidden = !(data.author || data.date)
  // Only the worker's HTML-disabled Markdown renderer supplies this markup.
  tableOverflow.disconnect()
  $('prose').innerHTML = data.preview
  $('prose').querySelectorAll('table').forEach(table => tableOverflow.observe(table))
  const picture = $('prose').querySelector('.illustration')
  if (picture) {
    const image = new Image()
    image.alt = picture.textContent || ''
    image.src = photo
    picture.replaceWith(image)
  }
  if (!data.preview) $('prose').textContent = data.body
  stats.textContent = data.markdown.trim().length.toLocaleString('zh-CN') + ' 字符　·　' + data.images + ' 张图片'
  switchView(showRaw)
  raw.scrollTop = article.scrollTop = 0
}

function cancel() {
  clearTimeout(debounce)
  clearTimeout(deadline)
  job?.terminate()
  job = undefined
}

function convert(explicit = false) {
  cancel()
  if (!source.value.trim()) return
  status('idle', '正在提取…')
  const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
  job = worker
  function fail() {
    if (job !== worker) return
    cancel()
    failed('提取失败', '解析超时或发生错误，请尝试更短的 HTML 片段。')
  }
  worker.onerror = fail
  deadline = window.setTimeout(fail, 10_000)
  worker.onmessage = (event: MessageEvent<Response>) => {
    if (job !== worker) return
    cancel()
    display(event.data)
    if (explicit) {
      $('input').classList.remove('expanded')
      resetExpand()
      if (matchMedia('(max-width: 790px)').matches) $('result').scrollIntoView()
      else if (result) toast('已重新提取正文')
    }
  }
  worker.postMessage({ html: source.value, options, illustrate: demo === 'river' } satisfies Request)
}

function update(immediate: boolean) {
  pendingImport = undefined
  cancel()
  paint()
  const html = source.value
  const empty = !html.trim()
  $('badge').hidden = !demo
  $('size').textContent = html.length.toLocaleString('zh-CN') + ' 字符'
  extract.disabled = empty
  $<HTMLButtonElement>('clear').disabled = !html
  if (empty) {
    status('idle', '等待输入')
    placeholder('等待提取正文', '在源码区粘贴 HTML，或导入本地网页文件。')
    return
  }
  placeholder('正在提取…', '')
  status('idle', '正在提取…')
  if (immediate) convert()
  else debounce = window.setTimeout(convert, 420)
}

function load(html: string, name: string, example?: Demo) {
  demo = example
  options.url = ''
  source.value = html
  $('name').textContent = name
  source.scrollTop = source.scrollLeft = 0
  update(true)
}

function loadDemo(key: Demo) {
  load(demos[key], key + '.html', key)
}

source.addEventListener('paste', () => {
  const full = source.selectionStart === 0 && source.selectionEnd === source.value.length
  if (demo || full) {
    if (demo) source.select()
    if (source.value) options.url = ''
    $('name').textContent = '粘贴的 HTML'
  }
})
source.addEventListener('input', () => {
  if (!source.value.trim()) {
    options.url = ''
    $('name').textContent = '未命名.html'
  } else if (demo) $('name').textContent = '编辑中的 HTML'
  demo = undefined
  update(false)
})
$('clear').onclick = () => {
  load('', '未命名.html')
  $('result').classList.remove('expanded')
  resetExpand()
  source.focus()
}
extract.onclick = () => convert(true)
$('preview').onclick = () => switchView(false)
$('markdown').onclick = () => switchView(true)
if (!/Mac|iPhone|iPad/.test(navigator.platform)) extract.querySelector('kbd')!.textContent = 'Ctrl ↵'

async function importFile(files: FileList | null) {
  if (!files?.length) return
  function rejectFile(message: string) {
    // A failed selection supersedes any earlier read. Restore the visible draft.
    if (pendingImport) update(true)
    toast(message)
  }
  if (files.length !== 1 || !/\.html?$/i.test(files[0].name)) return rejectFile('请选择一个 .html 或 .htm 文件')
  const item = files[0]
  if (item.size > 2 * 1024 * 1024) return rejectFile('文件超过 2 MiB，请导入较小的文件')

  const request = Symbol()
  pendingImport = request
  cancel()
  placeholder('正在读取文件…', '')
  status('idle', '正在读取文件…')
  extract.disabled = true
  $<HTMLButtonElement>('clear').disabled = false
  try {
    const bytes = await item.arrayBuffer()
    if (request !== pendingImport) return
    const html = decodeFile(bytes)
    if (!html.trim() || html.includes('\0')) return rejectFile('文件为空或无法识别，请检查内容')
    load(html, item.name)
    toast('已导入 HTML')
  } catch {
    if (request === pendingImport) rejectFile('无法读取文件，请尝试另存为 UTF-8 编码')
  }
}

$('import').onclick = () => file.click()
file.onchange = () => {
  void importFile(file.files)
  file.value = ''
}
window.addEventListener('dragover', event => {
  if (!event.dataTransfer?.types.includes('Files')) return
  event.preventDefault()
  $('drop').hidden = false
})
window.addEventListener('dragleave', event => {
  if (!event.relatedTarget) $('drop').hidden = true
})
window.addEventListener('drop', event => {
  if (!event.dataTransfer?.types.includes('Files')) return
  event.preventDefault()
  $('drop').hidden = true
  void importFile(event.dataTransfer.files)
})

async function copyMarkdown(sectionOnly: boolean) {
  const current = result
  const selection = outline.selection()
  const section = sectionOnly ? selection : undefined
  if (!current || (sectionOnly && !section)) return
  const text = section ? outline.markdown() : current.markdown
  const request = ++copyRequest
  const valid = () => request === copyRequest && current === result && selection === outline.selection()
  try {
    await navigator.clipboard.writeText(text)
    if (valid()) toast(section ? '已复制第 ' + section.number + ' 节 Markdown' : '已复制 Markdown')
  } catch {
    if (!valid()) return
    if (section) {
      manualText.value = text
      manual.showModal()
      manualText.focus()
      manualText.select()
    } else {
      switchView(true)
      window.getSelection()?.selectAllChildren(raw)
      toast('已选中 Markdown，请按 ⌘ / Ctrl + C 复制')
    }
  }
}

function save(markdown: string, title: string) {
  if (!markdown) return
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown;charset=utf-8' }))
  link.download = filename(title)
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}
copy.onclick = () => copyMarkdown(false)
$('copy-section').onclick = () => copyMarkdown(true)
download.onclick = () => {
  if (result) save(result.markdown, result.title)
}
$('download-section').onclick = () => {
  const section = outline.selection()
  if (section) save(outline.markdown(), section.number + ' ' + section.label)
}
$('combine-open').onclick = () => {
  copyRequest++
  $('toast').hidden = true
  outline.close()
  combination.show()
}

function menu(open: boolean) {
  choices.hidden = !open
  $('sample').setAttribute('aria-expanded', String(open))
}
$('sample').onclick = () => menu(!!choices.hidden)
choices.querySelectorAll('button').forEach(button => {
  button.onclick = () => {
    loadDemo(button.dataset.demo as Demo)
    menu(false)
    $('sample').focus()
  }
})
document.addEventListener('click', event => {
  if (!(event.target as Element).closest('.samples')) menu(false)
})
document.addEventListener('focusin', event => {
  if (!(event.target as Element).closest('.samples')) menu(false)
})

const keys = ['metadata', 'images', 'links', 'cleanLinks'] as const
function syncCleaning() {
  form.cleanLinks.disabled = form.stripParams.checked
}
form.stripParams.onchange = syncCleaning
form.onreset = () => { form.cleanLinks.disabled = false }
$('settings').onclick = () => {
  for (const key of keys) form[key].checked = options[key] !== false
  form.stripParams.checked = !!options.stripParams
  syncCleaning()
  form.url.value = options.url || ''
  prefs.showModal()
}
form.onsubmit = event => {
  event.preventDefault()
  for (const key of keys) options[key] = form[key].checked
  options.stripParams = form.stripParams.checked
  options.url = form.url.value.trim()
  prefs.close()
  if (!pendingImport) update(true)
}
$('help').onclick = () => $<HTMLDialogElement>('guide').showModal()
document.querySelectorAll<HTMLDialogElement>('dialog').forEach(dialog => {
  dialog.querySelector<HTMLButtonElement>('.close')!.onclick = () => dialog.close()
  dialog.onclick = event => {
    if (event.target === dialog && !dialog.matches(':hover')) dialog.close()
  }
})
$('theme').onclick = () => {
  const dark = document.documentElement.classList.toggle('dark')
  $('theme').title = dark ? '切换浅色模式' : '切换深色模式'
  $('theme').setAttribute('aria-label', $('theme').title)
}

const expanders = document.querySelectorAll<HTMLButtonElement>('.expand')
function resetExpand() {
  expanders.forEach(button => {
    const pane = button.closest('section')!
    const expanded = pane.classList.contains('expanded')
    button.title = (expanded ? '还原' : '展开') + (pane.id === 'input' ? '源码' : '结果')
    button.setAttribute('aria-label', button.title)
    button.setAttribute('aria-pressed', String(expanded))
  })
}
expanders.forEach(button => {
  button.onclick = () => {
    button.closest('section')!.classList.toggle('expanded')
    resetExpand()
  }
})
window.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]')) return
  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
    event.preventDefault()
    extract.click()
  }
  if (event.key === 'Escape') {
    if (!choices.hidden) {
      menu(false)
      $('sample').focus()
    } else if (!outline.close()) {
      document.querySelector('.expanded')?.classList.remove('expanded')
      resetExpand()
    }
  }
})

loadDemo('river')
