import { httpUrl } from './markdown.ts'
import { attr, isElement, plain, type Element, type Page } from './tree.ts'

const role = (el: Element) => attr(el, 'role').toLowerCase()
const noteId = /^(?:_?fn|_ftn|footnote|endnote|note|cite_note)(?:\d|[-_:])/i
const marker = /^(?:[\[【(（]?(?:注|註)?\s*(?:\d{1,6}|[一二三四五六七八九十]+|[a-z])[\]】)）]?|[※*†‡①-⑳]+)$/i
const targetTags = new Set(['li', 'aside', 'dd', 'p', 'div', 'section'])

function parent(el: Element) {
  const node = el.parentNode
  return node && 'tagName' in node ? node : undefined
}

function inside(el: Element, container: Element) {
  for (let p = parent(el); p; p = parent(p)) if (p === container) return true
  return false
}

// Compare before cleaning URLs. Two different documents can otherwise look
// identical after their queries are stripped. Never fetch a missing target.
function localId(href: string, source: string, base?: string) {
  const hash = href.indexOf('#')
  if (hash < 0 || hash === href.length - 1 || /[\\\u0000-\u001f]/.test(href)) return ''
  if (hash || base !== undefined) {
    if (!source || base === '' || httpUrl(href, base ?? source).split('#', 1)[0] !== source) return ''
  }
  try {
    const id = decodeURIComponent(href.slice(hash + 1))
    return /[\s\u0000-\u001f]/.test(id) ? '' : id
  } catch {
    return ''
  }
}

function backlink(el: Element) {
  return role(el) === 'doc-backlink' || /(?:^|\s)(?:footnote-back(?:ref|link)|reversefootnote)(?:\s|$)/i.test(attr(el, 'class'))
    || el.attrs.some(a => a.name === 'data-footnote-backref')
    || /^[↩↵↑⤴^][\ufe0e\ufe0f]?(?:\d+|[a-z])?$/i.test(plain(el))
}

function caller(a: Element) {
  const wrapper = parent(a)
  return wrapper && (wrapper.tagName === 'sup' || role(wrapper) === 'doc-noteref') ? wrapper : a
}

function definition(el: Element) {
  return /^doc-(?:footnote|endnote)$/.test(role(el))
}

// Some exports put the fragment id on the first backlink inside a list item.
function destination(el: Element) {
  const owner = parent(el)
  if (owner?.tagName === 'li' && (el.tagName === 'a' || el.tagName === 'span')
    && (!plain(el) || backlink(el) || /^(?:回到|返回|back)/i.test(plain(el)))) return owner
  return el
}

type Target = { node: Element; item?: Element }

// Index the sanitized tree before scoring. A return link can precede its
// citation, and a duplicate fragment id must never silently pick a winner.
function indexNotes({ body, margins }: Page) {
  const ids = new Map<string, Target | null>()
  const anchors: Element[] = []
  const candidates = new Set<Element>()
  const groups = new Map<Element, Element>()
  const detached = new Set<Element>()
  const back = new Set<Element>()

  function visit(el: Element, reading: boolean, group?: Element) {
    if (['pre', 'code', 'kbd'].includes(el.tagName)) return
    const id = attr(el, 'id')
    const container = ['section', 'ol', 'ul', 'div', 'footer'].includes(el.tagName)
    const list = role(el) === 'doc-endnotes'
      || (container && /(?:^|\s)(?:footnotes|endnotes|footnote-list)(?:\s|$)/i.test(attr(el, 'class')))
    // A section id alone is a hint. Keep it in the article until a match.
    const hint = container && /^(footnotes|endnotes)$/i.test(id)
    if (list || definition(el)) {
      detached.add(el)
      reading = false
    }
    if (list || hint) {
      group ||= el
      reading = false
    } else if (group && targetTags.has(el.tagName)) groups.set(el, group)

    const name = el.tagName === 'a' ? attr(el, 'name') : ''
    if (id || name) {
      // A fragment pointing to a whole group cannot select one of its items.
      const target = { node: el, item: list || hint ? undefined : destination(el) }
      if (id) ids.set(id, ids.has(id) ? null : target)
      if (name && name !== id) ids.set(name, ids.has(name) ? null : target)
    }
    if (el.tagName === 'a') {
      if (backlink(el)) back.add(el)
      else if (reading) candidates.add(el)
      if (attr(el, 'href').includes('#')) anchors.push(el)
    }
    for (const child of el.childNodes) if (isElement(child)) visit(child, reading, group)
  }
  visit(body, true)
  for (const root of margins) visit(root, false)
  return { ids, anchors, candidates, groups, detached, back }
}

export function footnotes(page: Page, source: string, base?: string) {
  const address = source.split('#', 1)[0]
  const { ids, anchors, candidates, groups, detached, back } = indexNotes(page)
  const links = new Map<Element, Target>()
  const pairs = new Map<Element, Set<Element>>()
  for (const a of anchors) {
    const to = ids.get(localId(attr(a, 'href'), address, base))
    if (!to || to.node === a) continue
    links.set(a, to)
    const ref = to.node
    if (ref.tagName !== 'a' && ref.tagName !== 'sup' && role(ref) !== 'doc-noteref') continue
    const marked = back.has(a) || /^(?:回到|返回|back)/i.test(plain(a))
    if (!marked && ref.tagName !== 'sup' && caller(ref).tagName !== 'sup') continue
    for (let p = parent(a); p; p = parent(p)) {
      if (p.tagName !== 'li' && !(marked && targetTags.has(p.tagName) && attr(p, 'id'))) continue
      if (!pairs.has(ref)) pairs.set(ref, new Set())
      pairs.get(ref)!.add(p)
      break
    }
  }

  const references = new Map<Element, Element>()
  const confirmed = new Set<Element>()
  for (const a of candidates) {
    const to = links.get(a)
    if (!to?.item) continue
    const target = to.item
    const semantic = definition(target)
    if (!semantic && !targetTags.has(target.tagName)) continue
    if (inside(a, target) || inside(target, a)) continue
    const ref = caller(a)
    const explicit = role(a) === 'doc-noteref' || role(ref) === 'doc-noteref'
      || /(?:^|\s)(?:footnote-ref|footnote|noteref)(?:\s|$)/i.test(attr(a, 'class'))
      || a.attrs.some(n => n.name === 'data-footnote-ref')
    const sup = ref.tagName === 'sup' || a.childNodes.some(n => isElement(n) && n.tagName === 'sup')
    const paired = pairs.get(a)?.has(target) || pairs.get(ref)?.has(target)
    const short = marker.test(plain(a))
    const citation = sup && (short || semantic || paired || groups.has(target))
    if (!explicit && !citation && !short) continue
    references.set(a, target)
    const identified = noteId.test(attr(to.node, 'id') || attr(to.node, 'name'))
      || /(?:^|\s)(?:footnote|endnote)(?:\s|$)/i.test(attr(target, 'class'))
    if (semantic || paired || ((explicit || citation) && (groups.has(target) || identified))
      || (explicit && (target.tagName === 'li' || target.tagName === 'aside'))) confirmed.add(target)
  }

  // A second citation of the same note often has no backlink of its own.
  const callers = new Set<Element>()
  for (const [a, target] of references) {
    if (!confirmed.has(target)) {
      references.delete(a)
      continue
    }
    callers.add(a)
    callers.add(caller(a))
  }
  for (const [a, to] of links) if (callers.has(to.node)) back.add(a)

  // A pasted fragment may consist of paragraphs followed by a bare ol.
  // Hide unused sibling notes only when their own ids identify them as notes.
  const lists = new Set<Element>()
  for (const item of confirmed) {
    detached.add(item)
    const group = groups.get(item)
    if (group) detached.add(group)
    const list = parent(item)
    if (item.tagName === 'li' && list && noteId.test(attr(item, 'id'))) lists.add(list)
  }
  for (const list of lists) {
    for (const item of list.childNodes) {
      if (isElement(item) && item.tagName === 'li' && noteId.test(attr(item, 'id'))) detached.add(item)
    }
  }
  return { detached, references, back }
}

export type Footnotes = ReturnType<typeof footnotes>
