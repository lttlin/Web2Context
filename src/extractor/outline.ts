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

/** Materialize only the outermost selected ranges, in document order. */
export function combineSections(body: string, outline: Outline, indices: Iterable<number>) {
  const { sections, references, definitions } = outline
  const ordered = Array.from(new Set(indices))
    .filter(i => Number.isInteger(i) && i >= 0 && i < sections.length)
    .sort((a, b) => a - b)
  const roots: number[] = []
  const parts: string[] = []
  const notes = new Set<number>()
  let sectionCount = 0
  let coveredThrough = -1
  for (const index of ordered) {
    if (index <= coveredThrough) continue
    const section = sections[index]
    roots.push(index)
    coveredThrough = index + section.descendants
    sectionCount += section.descendants + 1
    parts.push(body.slice(section.start, section.end))
    // Only the extractor knows which [^n] came from real references, as
    // opposed to literal examples or code. Keep the original numbers.
    for (let i = section.firstRef; i < section.afterRefs; i++) notes.add(references[i])
  }
  for (const n of notes) parts.push(definitions[n - 1])
  const markdown = parts.length ? parts.join('\n\n') + '\n' : ''
  return { roots, sectionCount, noteCount: notes.size, markdown }
}

export function sectionMarkdown(body: string, outline: Outline, index: number) {
  return combineSections(body, outline, [index]).markdown
}
