import { attr, isElement, labels, plain, text, type Element, type Selection } from './tree.ts'

const authorLabel = /(?:^|[\s_-])(?:author|writer|editor-name|js_name|nickname)(?:$|[\s_-])/
const dateLabel = /(?:^|[\s_-])(?:date|time|publish_time|published|pubdate|date-published)(?:$|[\s_-])/
const metaLabel = /(?:^|[\s_-])(?:byline|meta|post-info|article-info|rich_media_meta_list)(?:$|[\s_-])/
const datePattern = /(?:19|20)\d{2}\s*[-./年]\s*\d{1,2}\s*[-./月]\s*\d{1,2}日?/
const creditPrefix = /^(?:(?:作者|记者|撰文|文)\s*[:：/／]\s*|by\s+)/i
const published = /^(?:发[布表](?:时间|日期|于)?|刊登于|日期)\s*[:：]?\s*/

function authorOnly(value: string) {
  const candidate = value.replace(creditPrefix, '').split(datePattern)[0]
    .split(/[·|｜，,。]|发[布表](?:时间|日期|于)?|来源[:：]|编辑[:：]/)[0].trim()
  return candidate.length <= 50 && !published.test(candidate) ? candidate : ''
}

function dateOnly(value: string) {
  const date = value.match(datePattern)?.[0]
  if (!date) return ''
  const [year, month, day] = date.split(/\D+/)
  return [year, month.padStart(2, '0'), day.padStart(2, '0')].join('-')
}

type RecordValue = Record<string, unknown>

function isRecord(value: unknown): value is RecordValue {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

const asList = (value: unknown): unknown[] => Array.isArray(value) ? value : [value]
const asText = (value: unknown) => typeof value === 'string' ? value.trim() : ''

// Only read a small set of descriptive fields. Never reconstruct the body from scripts.
function structuredMetadata(head: Element) {
  for (const el of head.childNodes.filter(isElement)) {
    if (el.tagName !== 'script' || attr(el, 'type').toLowerCase() !== 'application/ld+json') continue
    let data: unknown
    try {
      data = JSON.parse(text(el))
    } catch {
      continue
    }
    const records = isRecord(data) && data['@graph'] ? data['@graph'] : data
    for (const item of asList(records)) {
      if (!isRecord(item) || !asList(item['@type']).some(type =>
        /^(?:Article|NewsArticle|BlogPosting|TechArticle)$/i.test(asText(type)))) continue
      const names = asList(item.author).map(a => asText(isRecord(a) ? a.name : a))
      return {
        title: asText(item.headline),
        author: names.filter(Boolean).join('、'),
        date: dateOnly(asText(item.datePublished)),
      }
    }
  }
}

export function headMetadata(head: Element) {
  const structured = structuredMetadata(head)
  const tags = new Map<string, string>()
  let canonical = '', base = ''
  for (const el of head.childNodes.filter(isElement)) {
    if (el.tagName === 'meta') {
      const key = attr(el, 'property') || attr(el, 'name') || attr(el, 'itemprop')
      tags.set(key.toLowerCase(), attr(el, 'content'))
    }
    if (el.tagName === 'title') tags.set('title', plain(el))
    if (el.tagName === 'link' && attr(el, 'rel') === 'canonical') canonical = attr(el, 'href')
    if (el.tagName === 'base') base = attr(el, 'href')
  }
  const get = (...keys: string[]) => keys.map(k => tags.get(k)).find(Boolean) ?? ''
  return { get, structured, base, canonical: canonical || get('og:url') }
}

export function metadata({ article, elements }: Selection, { get, structured }: ReturnType<typeof headMetadata>) {
  const inside = new Set<Element>()
  function visit(el: Element) {
    if (el.tagName === 'table') return
    inside.add(el)
    el.childNodes.filter(isElement).forEach(visit)
  }
  visit(article)
  const ordered = [...inside, ...elements.filter(el => !inside.has(el))]
  const first = article.childNodes.filter(isElement)[0]
  const heading = (el: Element) => el.tagName === 'h1' && plain(el)
  const headline = [...inside].find(heading)
    ?? ordered.find(el => /(?:^|\s)(?:article-title|post-title|activity-name|rich_media_title|headline)(?:$|\s)/.test(labels(el)))
    ?? (article.tagName === 'article' && first?.tagName === 'h2' ? first : undefined)
    ?? ordered.find(heading)
  const title = (headline && plain(headline)) || get('og:title', 'twitter:title')
    || structured?.title || get('title').split(/\s+[|｜–—-]\s+/)[0]
  let author = get('author', 'article:author', 'og:article:author', 'byline')
  let date = dateOnly(get('article:published_time', 'og:release_date', 'datepublished', 'pubdate', 'publishdate', 'date'))
  const omit = new Set<Element>()
  if (headline) omit.add(headline)

  for (const el of ordered) {
    if (el === article || el.tagName === 'body') continue
    const label = labels(el)
    const by = authorLabel.test(label) || attr(el, 'rel') === 'author'
    const when = dateLabel.test(label) || el.tagName === 'time'
    const meta = metaLabel.test(label)
    const simple = ['div', 'p', 'span'].includes(el.tagName) && el.childNodes.length === 1
    if (!(by || when || meta || simple)) continue
    const value = plain(el)
    if (value.length > 160) continue
    const credited = simple && creditPrefix.test(value) && value.length <= 80
    const dated = simple && published.test(value) && datePattern.test(value) && value.length <= 38
    const parent = el.parentNode
    const inlineDate = el.tagName === 'time' && parent && 'tagName' in parent
      && parent.tagName === 'p' && plain(parent) !== value && !published.test(plain(parent))
    const singleByline = meta && simple && (label.includes('byline') || datePattern.test(value))
    if (by || credited || singleByline || (meta && creditPrefix.test(value))) author ||= authorOnly(value)
    if ((when || meta || credited || dated) && !inlineDate) date ||= dateOnly(attr(el, 'datetime') || value)
    if (by || meta || credited || dated || (when && !inlineDate)) omit.add(el)
  }
  author ||= structured?.author || ''
  date ||= structured?.date || ''
  return { title, author, date, omit }
}
