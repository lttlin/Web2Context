import { attr, compact, isElement, type Element } from './tree.ts'

const maxColumns = 1024
type Alignment = 'left' | 'center' | 'right' | ''
const divider = { left: ':---', center: ':---:', right: '---:', '': '---' }
type Cell = { value: string; align: Alignment; wide: boolean }
type Row = { cells: Cell[]; columnHeaders: boolean; explicitHead: boolean }
type Group = { element: Element; rows: Element[] }
type Content = (element: Element) => string

// Keep limits per article, including every nested table. A grid can be small
// yet expand a single long cell into gigabytes of Markdown.
type Budget = { slots: number; characters: number }

function span(el: Element, name: 'rowspan' | 'colspan' | 'span') {
  const raw = attr(el, name)
  if (!/^\+?\d+$/.test(raw)) return 1
  const n = Number(raw)
  // Only rowspan=0 has a special meaning. Clamp it to the group in layout().
  if (name === 'rowspan') return n || Infinity
  if (n > maxColumns) throw new RangeError('Table too wide')
  return n || 1
}

function alignment(el: Element): Alignment {
  const styles = attr(el, 'style').toLowerCase().split(';')
  for (const rule of styles.reverse()) {
    const match = rule.match(/^\s*text-align\s*:\s*(left|center|right)\s*(?:!\s*important)?\s*$/)
    if (match) return match[1] as Alignment
  }
  const align = attr(el, 'align').toLowerCase()
  return align === 'left' || align === 'right' || align === 'center' ? align : ''
}

function columns(group: Element, result: Alignment[]) {
  const cols = group.childNodes.filter(isElement).filter(c => c.tagName === 'col')
  const inherited = alignment(group)
  for (const col of cols.length ? cols : [group]) {
    const width = span(col, 'span')
    if (result.length + width > maxColumns) throw new RangeError('Table too wide')
    const align = alignment(col) || inherited
    for (let i = 0; i < width; i++) result.push(align)
  }
}

function layout(groups: Group[], content: Content, budget: Budget) {
  const height = groups.reduce((total, group) => total + group.rows.length, 0)
  if (!height) return { rows: [], width: 0 }
  const widthLimit = Math.min(maxColumns, Math.floor(budget.slots / height))
  const rows: Row[] = []
  let width = 0

  for (const { element, rows: source } of groups) {
    const explicitHead = element.tagName === 'thead'
    const groupAlign = alignment(element)
    const grid: Cell[][] = source.map(() => [])
    for (const [y, tr] of source.entries()) {
      const cells = grid[y]
      const rowAlign = alignment(tr) || groupAlign
      let cursor = 0
      let columnHeaders = true
      let hasHeader = false
      for (const el of tr.childNodes.filter(isElement)) {
        if (el.tagName !== 'td' && el.tagName !== 'th') continue
        const across = span(el, 'colspan')
        const down = Math.min(span(el, 'rowspan'), source.length - y)
        // A malformed colspan might straddle an earlier rowspan. Look for a
        // contiguous free run instead of overwriting or splitting either cell.
        let free = 0
        while (free < across) {
          if (cursor >= widthLimit) throw new RangeError('Table grid too large')
          free = cells[cursor++] ? 0 : free + 1
        }

        // Render and sanitize exactly once, before duplicating references.
        const value = compact(content(el)).replace(/\|/g, '\\|')
        budget.characters -= value.length * across * down
        if (budget.characters < 0) throw new RangeError('Expanded table text too large')
        const cell = { value, align: alignment(el) || rowAlign, wide: across > 1 }
        for (let j = y; j < y + down; j++) {
          for (let x = cursor - across; x < cursor; x++) grid[j][x] = cell
        }
        const scope = attr(el, 'scope').toLowerCase()
        if (scope === 'row' || scope === 'rowgroup') columnHeaders = false
        else if (el.tagName === 'th') hasHeader = true
        else if (value) columnHeaders = false
      }
      width = Math.max(width, cells.length)
      if (cells.length) rows.push({ cells, columnHeaders: columnHeaders && hasHeader, explicitHead })
    }
  }
  // Rendering a citation inside a cell may have spent part of this budget.
  budget.slots -= width * height
  if (budget.slots < 0) throw new RangeError('Table grid too large')
  return { rows, width }
}

function serialize(rows: Row[], width: number, cols: Alignment[]) {
  // With no explicit headers, preserve the first-row convention for td-only tables.
  let depth = 0
  if (rows[0].explicitHead) {
    while (rows[depth]?.explicitHead) depth++
  } else {
    while (rows[depth]?.columnHeaders) depth++
    // Some exports use th for every cell, including numeric values.
    if (!depth || (depth === rows.length && !rows[0].cells.some(c => c.wide))) depth = 1
  }

  const headings: string[] = []
  const markers: string[] = []
  for (let x = 0; x < width; x++) {
    const path: string[] = []
    let head: Alignment = ''
    let body: Alignment = ''
    let merged: Alignment = ''
    for (const [i, row] of rows.entries()) {
      const cell = row.cells[x]
      if (!cell) continue
      if (i < depth && cell.value && cell.value !== path.at(-1)) path.push(cell.value)
      if (!cell.align) continue
      if (cell.wide) merged ||= cell.align
      else if (i < depth) head = cell.align
      else body ||= cell.align
    }
    headings.push(path.join(' / '))
    markers.push(divider[body || head || cols[x] || merged])
  }
  const line = (values: string[]) => '| ' + values.join(' | ') + ' |'
  const lines = [line(headings), line(markers)]
  for (const { cells } of rows.slice(depth)) {
    lines.push(line(Array.from({ length: width }, (_, x) => cells[x]?.value ?? '')))
  }
  return lines.join('\n')
}

function renderOne(table: Element, content: Content, budget: Budget) {
  const groups: Group[] = []
  const cols: Alignment[] = []
  let caption = ''
  for (const el of table.childNodes.filter(isElement)) {
    if (el.tagName === 'caption') caption = content(el)
    if (el.tagName === 'colgroup' || el.tagName === 'col') columns(el, cols)
    // parse5 inserts a tbody around rows without an explicit group.
    if (['thead', 'tbody', 'tfoot'].includes(el.tagName)) {
      groups.push({ element: el, rows: el.childNodes.filter(isElement).filter(c => c.tagName === 'tr') })
    }
  }
  const rank = (group: Group) => group.element.tagName === 'thead' ? 0 : group.element.tagName === 'tfoot' ? 2 : 1
  groups.sort((a, b) => rank(a) - rank(b))
  const { rows, width } = layout(groups, content, budget)
  if (!width) return caption
  return (caption ? caption + '\n\n' : '') + serialize(rows, width, cols)
}

export function tableBudget() {
  return { slots: 100_000, characters: 4 * 1024 * 1024, serial: 0 }
}

export function createTableRenderer(content: Content, budget = tableBudget()): Content {
  // GFM cannot nest tables in a cell. Queue them as sibling blocks, with a
  // matching reference in the parent. Their delimiters never enter its grid.
  let pending: { element: Element; number: number }[] | undefined
  return table => {
    if (pending) {
      pending.push({ element: table, number: ++budget.serial })
      return '〔子表 ' + budget.serial + '〕'
    }
    pending = []
    const parts = [renderOne(table, content, budget)]
    for (const { element, number } of pending) {
      parts.push('**子表 ' + number + '**', renderOne(element, content, budget))
    }
    pending = undefined
    return parts.filter(Boolean).join('\n\n')
  }
}
