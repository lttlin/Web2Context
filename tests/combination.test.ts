import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createSelection } from '../src/combination.ts'
import { extractWithOutline } from '../src/extractor/index.ts'
import { combineSections, sectionMarkdown } from '../src/extractor/outline.ts'
import { filename } from '../src/files.ts'

const html = readFileSync('examples/outline.html', 'utf8')
const demo = extractWithOutline(html)

test('the water gauge example retains independent checkmarks when a parent is added and removed', () => {
  const choice = createSelection(demo)
  assert.equal(filename(choice.name), '所选小节-旧桥下的两把水尺.md')
  assert.equal(choice.snapshot().markdown, '')
  choice.set(4, true)
  const banks = choice.set(1, true)
  assert.equal(banks.range, '1.1 北岸、2.1 北岸')
  assert.equal(banks.markdown.match(/^### 北岸$/gm)?.length, 2)
  assert.ok(banks.markdown.indexOf('07:00') < banks.markdown.indexOf('铆钉'))
  assert.doesNotMatch(banks.markdown, /南岸|第一轮读数|退水后复测/)
  const parent = choice.set(0, true)
  assert.equal(parent.range, '1 第一轮读数（含 2 个子节）、2.1 北岸')
  assert.deepEqual(parent.roots, [0, 4])
  assert.deepEqual([parent.picked, parent.sectionCount, parent.noteCount], [3, 4, 2])
  assert.ok(parent.markdown.startsWith('## 第一轮读数\n\n'))
  assert.equal(parent.markdown.match(/\| 43 \| 45 \| 44 \| 44 \|/g)?.length, 1)
  assert.ok(parent.markdown.includes('```python\n# 取中间值\nreadings = [47, 46, 48]\nprint(sorted(readings)[1])\n```'))
  assert.equal(parent.markdown.match(/^\[\^2\]:/gm)?.length, 1)
  assert.equal(parent.markdown.match(/^\[\^1\]:/gm)?.length, 1)
  assert.ok(parent.markdown.includes('\n\n    三次读数都保留在原始记录中。\n\n[^1]: 测绘图'))
  assert.doesNotMatch(parent.markdown, /退水后复测|木尺的零点|桥北的石阶|作者：|utm_source/)
  assert.deepEqual(choice.set(0, false), banks)
  assert.equal(choice.set(1, false).markdown, sectionMarkdown(demo.body, demo.outline, 4))
  assert.deepEqual(choice.clear(), { roots: [], picked: 0, range: '', sectionCount: 0, noteCount: 0, markdown: '' })
  assert.deepEqual(choice.set(1, true).roots, [1])
})

test('all 64 combinations preserve original order and do not change the full document', () => {
  const { sections, references, definitions } = demo.outline
  const before = structuredClone(demo)
  for (let mask = 0; mask < 64; mask++) {
    const indices = sections.map((_, i) => i).filter(i => mask & (1 << i))
    // Independent oracle: slice each heading up to its very next heading,
    // then union those fragments for all checked subtrees.
    const fragments: string[] = []
    const refs = new Set<number>()
    for (const [i, s] of sections.entries()) {
      if (!indices.some(idx => s.start >= sections[idx].start && s.start < sections[idx].end)) continue
      const next = sections[i + 1]
      fragments.push(demo.body.slice(s.start, next ? next.start - 2 : s.end))
      for (const ref of references.slice(s.firstRef, next?.firstRef)) refs.add(ref)
    }
    const result = combineSections(demo.body, demo.outline, [...indices, ...indices].reverse())
    assert.equal(result.sectionCount, fragments.length)
    assert.equal(result.noteCount, refs.size)
    const expected = [...fragments, ...Array.from(refs, n => definitions[n - 1])]
    assert.equal(result.markdown, expected.length ? expected.join('\n\n') + '\n' : '', 'Combining mask ' + mask)
  }
  assert.deepEqual(demo, before)
})

test('shared citations across disjoint ranges are appended once, ignoring code and discarded sections', () => {
  const doc = extractWithOutline('<article><h1>札记</h1><p>引言<a href="#a" role="doc-noteref">1</a></p>' +
    '<h2>甲<a href="#b" role="doc-noteref">2</a></h2><pre><code>## 伪标题\n[^1]\n```</code></pre>' +
    '<h2>乙</h2><p>应跳过<a href="#c" role="doc-noteref">3</a></p>' +
    '<h2>丙</h2><table><tr><th>样本</th></tr><tr><td>实测<a href="#b" role="doc-noteref">2</a></td></tr></table>' +
    '</article><aside id="a" role="doc-footnote">引言注</aside>' +
    '<aside id="b" role="doc-footnote"><p>共用注</p><p>第二段</p></aside>' +
    '<aside id="c" role="doc-footnote">被略去的注</aside>')
  const result = combineSections(doc.body, doc.outline, [2, 0])
  assert.equal(result.noteCount, 1)
  assert.equal(result.markdown, '## 甲[^2]\n\n````\n## 伪标题\n[^1]\n```\n````\n\n## 丙\n\n' +
    '| 样本 |\n| --- |\n| 实测[^2] |\n\n[^2]: 共用注\n\n    第二段\n')
})

test('skipped levels, empty sections and Unicode use positions, not labels or a Markdown pattern', () => {
  const doc = extractWithOutline('<h1>长文</h1><h2>同名</h2><h4>同名</h4><h6>甲</h6>🌱' +
    '<h3>乙</h3>第二段<h2>同名</h2>省略<h2>同名</h2>尾声')
  const choice = createSelection(doc)
  for (const index of [5, 2, 1, 0]) choice.set(index, true)
  const selected = choice.snapshot()
  assert.deepEqual(selected.roots, [0, 5])
  assert.equal(selected.sectionCount, 5)
  assert.equal(selected.markdown, '## 同名\n\n#### 同名\n\n###### 甲\n\n🌱\n\n### 乙\n\n第二段\n\n## 同名\n\n尾声\n')
  assert.deepEqual(choice.set(0, false).roots, [1, 5])
  assert.deepEqual(choice.set(1, false).roots, [2, 5])
  assert.equal(choice.set(2, false).markdown, '## 同名\n\n尾声\n')
})

test('empty, unavailable and stale indices never fall back to exporting the entire body', () => {
  const invalid = [NaN, -1, 0.5, Infinity, 6, 42]
  assert.equal(combineSections(demo.body, demo.outline, invalid).markdown, '')
  const previous = createSelection(demo)
  previous.set(0, true)
  for (const source of ['', '<h1>安全验证</h1><p>请先登录</p>', '<h1>短文</h1>无标题正文', html]) {
    const fresh = createSelection(extractWithOutline(source))
    for (const index of invalid) fresh.set(index, true)
    assert.equal(fresh.snapshot().picked, 0)
    assert.equal(fresh.snapshot().markdown, '')
  }
  assert.equal(previous.snapshot().picked, 1)
})

test('combined content inherits cleaning settings and never interprets markup as selection controls', () => {
  const input = '<article><h1>标题</h1><h2>&lt;input checked&gt;</h2>' +
    '<a href="next?id=8&amp;utm_source=demo#read">内容</a><script>bad()</script>' +
    '<h2>插图</h2><img src="view.jpg?spm=ref&amp;size=2" alt="河岸"></article>'
  const exportWith = (options: Parameters<typeof extractWithOutline>[1]) => {
    const doc = extractWithOutline(input, options)
    return combineSections(doc.body, doc.outline, [1, 0]).markdown
  }
  const normal = exportWith({})
  assert.match(normal, /next\?id=8#read/)
  assert.match(normal, /view\.jpg\?size=2/)
  assert.ok(normal.startsWith('## \\<input checked\\>'))
  assert.doesNotMatch(normal, /bad\(\)|utm_source|spm=/)
  assert.equal(exportWith({ stripParams: true }), '## \\<input checked\\>\n\n[内容](next)\n\n## 插图\n\n![河岸](view.jpg)\n')
  assert.equal(exportWith({ links: false, images: false }), '## \\<input checked\\>\n\n内容\n\n## 插图\n')
})

test('a large plain-text article and thousands of repeated headings keep only requested slices', () => {
  const doc = extractWithOutline('<article><h1>大纲</h1>' + Array.from({ length: 1800 }, (_, i) =>
    '<h2>同名</h2><p>段' + i + '，' + '正文'.repeat(50) + '</p>').join('') + '</article>')
  assert.ok(doc.body.length > 160_000)
  const out = combineSections(doc.body, doc.outline, [1799, 2, 399, 2])
  assert.deepEqual(out.roots, [2, 399, 1799])
  assert.deepEqual(out.markdown.match(/段\d+，/g), ['段2，', '段399，', '段1799，'])
})
