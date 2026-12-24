import { cleanDestination } from './links.ts'
import { attr, compact, isElement, text, type Element } from './tree.ts'

export interface ExtractOptions {
  /** Absolute HTTP(S) address of the saved page, for resolving relative references only. */
  url?: string
  metadata?: boolean
  images?: boolean
  links?: boolean
  /** Strip common tracking and sensitive URL parameters by default. */
  cleanLinks?: boolean
  /** Remove every query and fragment. Takes precedence over cleanLinks. */
  stripParams?: boolean
}

export function httpUrl(value: string, base?: string): string {
  if (!value || /[\\\u0000-\u001f]/.test(value)) return ''
  try {
    const url = new URL(value, base || undefined)
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return ''
    return url.href
  } catch {
    return ''
  }
}

function resolve(value: string, base: string) {
  if (!value || /[\\\u0000-\u001f]/.test(value)) return ''
  let url = httpUrl(value, base)
  if (!url && !base) {
    if (value.startsWith('//')) url = httpUrl('https:' + value)
    else if (!/^[^/?#]*:/.test(value)) url = value
  }
  return url
}

function encodeDestination(url: string) {
  return url.replace(/[\s`()<>[\]"|]/gu, c => '%' + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0'))
    .replace(/&(?=#?\w+;)/g, '&amp;')
}

export function escapeText(value: string) {
  return value.replace(/&(?=#?\w+;)/g, '&amp;')
    .replace(/[\\`*_[\]~<>]/g, '\\$&')
    .replace(/^(\s*)(#{1,6}|[-+]|=+)(?=\s|$)/, '$1\\$2')
    .replace(/^(\s*\d+)([.)])(?=\s)/, '$1\\$2')
}

function inlineText(value: string) {
  const joined = value.replace(/(?<=[\p{Script=Han}，。！？：；])\s+(?=\p{Script=Han})/gu,
    whitespace => whitespace.includes('\n') ? '' : ' ')
  return escapeText(joined.replace(/\s+/g, ' '))
}

function fence(value: string, min: number) {
  let size = min
  for (const run of value.matchAll(/`+/g)) size = Math.max(size, run[0].length + 1)
  return '`'.repeat(size)
}

const blocks = new Set([
  'article', 'main', 'section', 'div', 'p', 'header', 'address', 'figure', 'figcaption',
  'summary', 'details', 'dl', 'dt', 'dd', 'tr', 'table', 'pre', 'blockquote', 'ol', 'ul',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'center',
])

export function render(article: Element, omit: Set<Element>, base: string, options: ExtractOptions) {
  let images = 0
  let cleanedLinks = 0
  // Measure article text before inserting Markdown, URLs or image destinations.
  let textLength = 0
  function filter(url: string) {
    if (options.stripParams) return url.split(/[?#]/, 1)[0]
    return options.cleanLinks === false ? url : cleanDestination(url)
  }
  function destination(raw: string, label: string, include: boolean) {
    const url = resolve(raw, base)
    const clean = filter(url)
    // Saved pages often repeat a URL in the anchor text or image description.
    // Only change a label that is an exact copy, never surrounding prose.
    let display = label
    if (label && raw && (options.stripParams || options.cleanLinks !== false)) {
      if (label === escapeText(raw)) {
        const invalidHttp = !url && /^(?:https?:)?\/\//i.test(raw)
        display = invalidHttp ? '' : escapeText(filter(raw))
      } else if (url && label === escapeText(url)) display = escapeText(clean)
    }
    return { href: include ? encodeDestination(clean) : '', display, changed: (include && url !== clean) || label !== display }
  }
  function children(el: Element): string {
    // Join block boundaries here; never normalize whitespace across a code block.
    const parts: string[] = []
    let inline = ''
    function flush() {
      const value = inline.trim()
      if (value) parts.push(value)
      inline = ''
    }
    for (const node of el.childNodes) {
      if ('value' in node) {
        textLength += compact(node.value).length
        inline += inlineText(node.value)
      } else if (isElement(node) && !omit.has(node)) {
        const value = format(node)
        if (!value) continue
        if (blocks.has(node.tagName)) {
          flush()
          parts.push(value)
        } else {
          inline += value
        }
      }
    }
    flush()
    return parts.join('\n\n')
  }

  function table(el: Element) {
    const rows: string[][] = []
    let caption = ''
    function read(row: Element) {
      for (const child of row.childNodes.filter(isElement)) {
        if (child.tagName === 'caption') caption = children(child)
        if (['tbody', 'thead', 'tfoot'].includes(child.tagName)) read(child)
        if (child.tagName !== 'tr') continue
        const cells = child.childNodes.filter(isElement).filter(c => ['td', 'th'].includes(c.tagName))
        rows.push(cells.map(c => compact(children(c)).replace(/\|/g, '\\|')))
      }
    }
    read(el)
    if (!rows.length) return caption
    const width = rows.reduce((max, row) => Math.max(max, row.length), 0)
    if (width * rows.length > 100_000) throw new RangeError('Table too large')
    rows.splice(1, 0, Array(width).fill('---'))
    const grid = rows.map(row => '| ' + Array.from({ length: width }, (_, i) => row[i] ?? '').join(' | ') + ' |')
    return (caption ? caption + '\n\n' : '') + grid.join('\n')
  }

  function format(el: Element): string {
    const tag = el.tagName
    if (tag === 'br') return '  \n'
    if (tag === 'hr') return '---'
    if (tag === 'pre') {
      const code = el.childNodes.filter(isElement).find(n => n.tagName === 'code') || el
      const language = (attr(code, 'class') + ' ' + attr(el, 'class')).match(/(?:^|\s)lang(?:uage)?-([\w#+.-]+)/i)?.[1] || ''
      const raw = text(el).replace(/^\n|\n$/g, '')
      textLength += compact(raw).length
      const mark = fence(raw, 3)
      return mark + language + '\n' + raw + '\n' + mark
    }
    if (tag === 'code' || tag === 'kbd') {
      const raw = text(el)
      textLength += compact(raw).length
      const mark = fence(raw, 1)
      const pad = /^`|`$/.test(raw) ? ' ' : ''
      return mark + pad + raw + pad + mark
    }
    if (tag === 'img') {
      if (options.images === false) return ''
      let alt = escapeText(compact(attr(el, 'alt')))
      const candidates = ['data-src', 'data-original', 'data-lazy-src', 'data-url', 'src'].map(name => attr(el, name))
      candidates.push(attr(el, 'srcset').split(/[\s,]/)[0])
      let changed = false
      for (const raw of candidates) {
        if (!raw) continue
        const result = destination(raw, alt, true)
        alt = result.display
        changed ||= result.changed
        if (!result.href) continue
        if (changed) cleanedLinks++
        images++
        return '![' + alt + '](' + result.href + ')'
      }
      if (changed) cleanedLinks++
      return alt
    }
    if (tag === 'table') return table(el)
    if (tag === 'ul' || tag === 'ol') {
      let index = Number.parseInt(attr(el, 'start')) || 1
      return el.childNodes.filter(isElement).filter(c => c.tagName === 'li').map(li => {
        const bullet = tag === 'ul' ? '- ' : index++ + '. '
        return bullet + children(li).replace(/\n/g, '\n' + ' '.repeat(bullet.length))
      }).join('\n')
    }
    const value = children(el)
    if (!value) return ''
    if (/^h[1-6]$/.test(tag)) return '#'.repeat(Number(tag[1])) + ' ' + compact(value)
    if (tag === 'blockquote') return value.split('\n').map(line => '> ' + line).join('\n')
    if (tag === 'a') {
      const label = compact(value)
      const { href, display, changed } = destination(attr(el, 'href'), label, options.links !== false)
      if (changed) cleanedLinks++
      if (href) return '[' + (display || '链接') + '](' + href + ')'
      return display === label ? value : display
    }
    if (tag === 'strong' || tag === 'b') return '**' + value + '**'
    if (tag === 'em' || tag === 'i' || tag === 'figcaption') return '*' + value + '*'
    if (tag === 'del' || tag === 's') return '~~' + value + '~~'
    return value
  }

  const body = children(article)
  return { body, images, cleanedLinks, textLength }
}
