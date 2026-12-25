import { parse, type DefaultTreeAdapterTypes as Tree } from 'parse5'

export type Element = Tree.Element
export type Node = Tree.ChildNode

export function isElement(node: Node): node is Element {
  return 'tagName' in node
}

export function attr(node: Element, name: string): string {
  return node.attrs.find(a => a.name === name)?.value.trim() ?? ''
}

export function labels(node: Element) {
  return [attr(node, 'id'), attr(node, 'class'), attr(node, 'itemprop')]
    .join(' ').replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()
}

export function text(node: Node): string {
  if ('value' in node) return node.value
  if (!isElement(node)) return ''
  if (node.tagName === 'br') return '\n'
  return node.childNodes.map(text).join('')
}

export const compact = (s: string) => s.replace(/[\s\u200b]+/g, ' ').trim()
export const plain = (node: Node) => compact(text(node))

const excluded = new Set([
  'script', 'style', 'noscript', 'template', 'svg', 'math', 'canvas', 'iframe',
  'object', 'embed', 'video', 'audio', 'link', 'meta', 'base', 'title',
  'form', 'button', 'select', 'input', 'textarea', 'dialog', 'nav',
])
const noise = /(?:^|[\s_-])(?:ads?\d*|advert(?:isement|ising)?|sponsored|promotion|nav(?:igation|bar)?|menu|breadcrumb[s]?|site-header|masthead|logo|toolbar|social|share|sharing|like-btn|comments?|related|recommend(?:ation|ed)?s?|hot-list|pagination|pager|copyright|cookie[s]?|popup|subscribe|qrcode|qr-code|read-more|more-links|hidden)(?:$|[\s_-])/
const noiseText = /^(?:(?:点击|扫码)?(?:关注我们|分享至|阅读原文|展开全文|返回顶部)|广告|相关推荐|猜你喜欢|上一篇|下一篇|打开APP阅读)[：: >»…]*$/i

const margin = /(?:^|[\s_-])(?:sidebar|footer)(?:$|[\s_-])/

function noisyLabel(el: Element, tableData: boolean) {
  const names = labels(el)
  if (!tableData) return noise.test(names)
  // Removing a cell shifts later values into the wrong columns. A table-footer
  // is often the totals row, and share/comment can label ordinary data fields.
  if (el.tagName === 'th' || el.tagName === 'td' || el.tagName === 'tfoot') {
    return /(?:^|[\s_-])hidden(?:$|[\s_-])/.test(names)
  }
  return margin.test(names) || noise.test(names.replace(/(?:^|\s)(?:share|comments?)(?=\s|$)/g, ' '))
}

function skip(el: Element, tableData: boolean) {
  const style = attr(el, 'style')
  return excluded.has(el.tagName)
    || el.attrs.some(a => a.name === 'hidden' || a.name === 'inert')
    || attr(el, 'aria-hidden') === 'true'
    || /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/i.test(style)
    || /^(navigation|banner|dialog|advertisement)$/.test(attr(el, 'role'))
    || noisyLabel(el, tableData)
}

export function parsePage(html: string) {
  const doc = parse(html)
  const root = doc.childNodes.filter(isElement)[0]
  const head = root.childNodes.find(n => isElement(n) && n.tagName === 'head') as Element
  const body = root.childNodes.find(n => isElement(n) && n.tagName === 'body') as Element | undefined
  if (!body) return
  const margins: Element[] = []
  let count = 0
  function clean(el: Element, depth: number, inTable = false) {
    if (depth > 180 || ++count > 100_000) throw new RangeError('Page structure too complex')
    const tableData = inTable || el.tagName === 'table'
    el.childNodes = el.childNodes.filter(child => {
      if ('value' in child) return true
      if (!isElement(child) || skip(child, tableData)) return false
      if (el.tagName === 'body' && child.tagName === 'header'
        && !child.childNodes.some(n => isElement(n) && ['h1', 'h2', 'time'].includes(n.tagName))) return false
      if (!tableData && ['a', 'p', 'span', 'div'].includes(child.tagName)
        && child.childNodes.length === 1 && 'value' in child.childNodes[0]
        && noiseText.test(plain(child))) return false
      clean(child, depth + 1, tableData)
      // Footnotes can live in an aside or a footer. Keep those fragments
      // sanitized and searchable, out of article scoring and metadata.
      if (child.tagName === 'aside' || child.tagName === 'footer'
        || /^(complementary|contentinfo)$/.test(attr(child, 'role')) || (!tableData && margin.test(labels(child)))) {
        margins.push(child)
        return false
      }
      return true
    })
  }
  clean(body, 0)
  return { body, head, margins }
}

export type Page = NonNullable<ReturnType<typeof parsePage>>

export function selectArticle(body: Element, notes: Set<Element>) {
  const elements: Element[] = []
  const stats = new Map<Element, { length: number; links: number; blocks: number }>()
  function measure(el: Element, inTable = false) {
    // Cell data is never a candidate for article selection or metadata.
    const tableData = inTable || el.tagName === 'table'
    if (!tableData) elements.push(el)
    let length = 0, links = 0, blocks = 0
    if (notes.size) el.childNodes = el.childNodes.filter(n => !isElement(n) || !notes.has(n))
    for (const child of el.childNodes) {
      if ('value' in child) length += compact(child.value).length
      else if (isElement(child)) {
        const sub = measure(child, tableData)
        length += sub.length
        links += sub.links
        blocks += sub.blocks
      }
    }
    if (el.tagName === 'a') links = length
    if (['p', 'table', 'pre', 'blockquote', 'li'].includes(el.tagName)) blocks++
    const metric = { length, links, blocks }
    stats.set(el, metric)
    return metric
  }
  measure(body)

  // Score a whole container so siblings such as tables and figures stay together.
  let best = -Infinity
  let article = body
  for (const el of elements) {
    const tag = el.tagName
    if (!['main', 'article', 'div', 'section', 'body'].includes(tag)) continue
    const { length, links, blocks } = stats.get(el)!
    if (length === 0) continue
    const hint = /(?:^|\s)(?:(?:article|post|entry|story|news|rich_media)[_-]?(?:body|content|text)|js_content|正文)(?:\s|$)/.test(labels(el))
    const semantic = hint || tag === 'article' ? 120 : tag === 'main' || attr(el, 'role') === 'main' ? 80 : 0
    if (!semantic && !blocks && length < 80) continue
    const score = semantic + Math.min(120, Math.sqrt(length - links) * 4)
      + Math.min(24, blocks) * 5 - 100 * links / length - (tag === 'body' ? 2 : 0)
    if (score > best) {
      article = el
      best = score
    }
  }
  return { article, elements }
}

export type Selection = ReturnType<typeof selectArticle>
