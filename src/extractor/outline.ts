export interface Section {
  level: number
  label: string
  number: string
  start: number
  end: number
  descendants: number
  firstRef: number
  afterRefs: number
}

// Offsets refer to the final Markdown body, without its optional title/byline.
// Keep only offsets and citation numbers, never a copy of every subtree.
export interface Outline {
  sections: Section[]
  references: number[]
  definitions: string[]
}

export function finishOutline(outline: Outline, contentLength: number) {
  const { sections, references } = outline
  const stack: number[] = []
  const counters: number[] = []
  for (let i = 0; i <= sections.length; i++) {
    const next = sections[i]
    while (stack.length && (!next || sections[stack.at(-1)!].level >= next.level)) {
      const index = stack.pop()!
      const item = sections[index]
      item.end = next ? next.start - 2 : contentLength
      item.afterRefs = next ? next.firstRef : references.length
      item.descendants = i - index - 1
    }
    if (!next) break
    const depth = stack.length
    counters.length = depth + 1
    counters[depth] = (counters[depth] || 0) + 1
    next.number = counters.join('.')
    stack.push(i)
  }
}

export function sectionMarkdown(body: string, outline: Outline, index: number) {
  const section = outline.sections[index]
  if (!section) return ''
  const parts = [body.slice(section.start, section.end)]
  const used = new Set(outline.references.slice(section.firstRef, section.afterRefs))
  for (const n of used) parts.push(outline.definitions[n - 1])
  return parts.join('\n\n') + '\n'
}
