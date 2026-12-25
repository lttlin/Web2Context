import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { extract, extractWithOutline } from '../src/extractor/index.ts'
import { sectionMarkdown } from '../src/extractor/outline.ts'
import { preview } from '../src/preview.ts'
import { cases } from './cases.ts'

const demo = readFileSync('examples/outline.html', 'utf8')
const section = (result: ReturnType<typeof extractWithOutline>, index: number) =>
  sectionMarkdown(result.body, result.outline, index)

test('collecting the outline leaves the independent extractor and CLI payload unchanged', () => {
  for (const html of [demo, ...cases.map(item => readFileSync(item.path, 'utf8'))]) {
    for (const options of [{}, { links: false, images: false, metadata: false }, { stripParams: true }]) {
      const { outline, ...result } = extractWithOutline(html, options)
      assert.deepEqual(result, extract(html, options))
      const formatted = preview(result.body, false, outline.sections)
      assert.equal(formatted.match(/ data-section="/g)?.length ?? 0, outline.sections.length)
      for (const item of outline.sections) {
        assert.equal(result.body.slice(item.start, item.start + item.level + 1), '#'.repeat(item.level) + ' ')
      }
    }
  }
})

test('parent export keeps subheadings, complete tables and fenced code, with one used definition', () => {
  const result = extractWithOutline(demo)
  assert.deepEqual(result.outline.sections.map(s => [s.number, s.label, s.descendants]), [
    ['1', '第一轮读数', 2], ['1.1', '北岸', 0], ['1.2', '南岸', 0],
    ['2', '退水后复测', 2], ['2.1', '北岸', 0], ['2.2', '南岸', 0],
  ])
  const first = section(result, 0)
  assert.ok(first.startsWith('## 第一轮读数\n\n'))
  assert.ok(first.includes('### 北岸') && first.includes('### 南岸'))
  assert.ok(first.includes('| 07:00 | 07:01 | 07:02 | 中间值[^2] |\n| --- | --- | --- | --- |\n| 43 | 45 | 44 | 44 |'))
  assert.ok(first.includes('```python\n# 取中间值\nreadings = [47, 46, 48]\nprint(sorted(readings)[1])\n```'))
  assert.ok(first.endsWith('[^2]: 中间值指按大小排序后的第二个读数。\n\n    三次读数都保留在原始记录中。\n'))
  assert.equal(first.match(/\[\^2\]:/g)?.length, 1)
  assert.ok(first.includes('log?day=8)'))
  assert.doesNotMatch(first, /旧桥下|作者：|测绘图|退水后复测|utm_source|\[\^1\]/)
  assert.doesNotMatch(section(result, 1), /### 南岸|退水后复测|测绘图/)
  assert.doesNotMatch(section(result, 2), /中间值指|\[\^2\]/)
  assert.ok(section(result, 4).includes('[^1]: 测绘图'))
  assert.doesNotMatch(section(result, 4), /07:00|### 南岸|\[\^2\]/)
  assert.doesNotMatch(section(result, 5), /\[\^/)
  assert.ok(!section(extractWithOutline(demo, { stripParams: true }), 0).includes('day='))
  assert.ok(!section(extractWithOutline(demo, { links: false }), 0).includes('https:'))
})

test('skipped levels, empty sections, wrapped blocks, repeated names and UTF-16 offsets', () => {
  const html = '<article><h1>题</h1>前言🌱<section>甲<h2>同名</h2><div><h5>深</h5><h4>中</h4>字</div>尾</section>' +
    '<h2>同名</h2><h2>同名</h2>末篇<h6>后记</h6></article>'
  const result = extractWithOutline(html)
  assert.deepEqual(result.outline.sections.map(s => s.number), ['1', '1.1', '1.2', '2', '3', '3.1'])
  assert.equal(section(result, 0), '## 同名\n\n##### 深\n\n#### 中\n\n字\n\n尾\n')
  assert.equal(section(result, 1), '##### 深\n')
  assert.equal(section(result, 3), '## 同名\n')
  assert.equal(section(result, 4), '## 同名\n\n末篇\n\n###### 后记\n')
  assert.equal(section(result, 5), '###### 后记\n')
})

test('generated heading references count, escaped examples, quoted headings and nested fences do not', () => {
  const html = '<article><h1>正题</h1><a role="doc-noteref" href="#a">甲</a>: 序' +
    '<h2><em>章名</em><a role="doc-noteref" href="#b">乙</a></h2>' +
    '<pre><code class="language-md">## 假标题\n```\n[^1]: 字面示例</code></pre>' +
    '<p>[^1] <code>[^1]</code></p><blockquote><h2>引用的标题</h2>引用</blockquote>' +
    '<ul><li><h2>列表内</h2></li></ul><table><tr><td><h2>单元格</h2></td></tr></table>' +
    '<h2>下章</h2>尾段</article><aside role="doc-footnote" id="a">序注</aside>' +
    '<aside role="doc-footnote" id="b"><h3>注内标题</h3>本章注</aside>'
  const result = extractWithOutline(html)
  const formatted = preview(result.body, false, result.outline.sections)
  assert.deepEqual(result.outline.sections.map(s => s.label), ['章名', '下章'])
  assert.equal(formatted.match(/data-section=/g)?.length, 2)
  const first = section(result, 0)
  assert.ok(first.startsWith('## *章名*[^2]\n\n````md\n## 假标题\n```\n[^1]: 字面示例\n````'))
  assert.ok(first.endsWith('[^2]: ### 注内标题\n\n    本章注\n'))
  assert.doesNotMatch(first, /序注|下章/)
  assert.equal(section(result, 1), '## 下章\n\n尾段\n')
})

test('no section for a page title alone, hidden content, empty inputs or blocked extractions', () => {
  for (const html of ['<h1>题</h1><p>无分节</p>', '<article><h2>作为标题</h2>正文</article>',
    '<nav><h2>导航</h2></nav><section hidden><h2>隐藏</h2></section>文字', '<h1>安全验证</h1><h2>不可用</h2>', '',
    '<article><h1>题</h1><h2>小节</h2><table><tr><td colspan="999999">错误</table></article>']) {
    const result = extractWithOutline(html)
    assert.deepEqual(result.outline, { sections: [], references: [], definitions: [] })
    assert.equal(section(result, 0), '')
  }
})

test('large plain-text preview still has precise section boundaries without parsing Markdown', () => {
  const repeated = '长段文字'.repeat(45000)
  const result = extractWithOutline('<h1>正文</h1><h2>甲</h2><p>' + repeated + '</p><h2>乙</h2>终')
  assert.equal(section(result, 0), '## 甲\n\n' + repeated + '\n')
  assert.equal(section(result, 1), '## 乙\n\n终\n')
  assert.equal(section(result, -1), '')
  assert.equal(section(result, 2), '')
})

test('escaped carriage returns keep line maps aligned, malformed fences use plain navigation', () => {
  const result = extractWithOutline('<h1>长文</h1><pre>a&#13;b&#13;c</pre><h2>第一节</h2>说明')
  assert.match(preview(result.body, false, result.outline.sections), /<h2 data-section="0">第一节/)
  const malformed = extractWithOutline('<h1>长文</h1><p>行内<code>一\n\n```\n\n二</code></p><h2>第一节</h2>说明')
  assert.equal(preview(malformed.body, false, malformed.outline.sections), '')
  assert.equal(section(malformed, 0), '## 第一节\n\n说明\n')
})

test('outline titles follow cleaned labels and cannot supply markup or target attributes', () => {
  const r = extractWithOutline('<h1>文章</h1><h2 data-section="99" onclick="bad()"><a href="map?id=1&amp;utm_source=test">' +
    '图册</a> &lt;img src=x&gt;</h2><p>甲</p>')
  const html = preview(r.body, false, r.outline.sections)
  assert.equal(r.outline.sections[0].label, '图册 <img src=x>')
  assert.doesNotMatch(html, /<img|<a |onclick|99|utm_source/)
  assert.match(html, /<h2 data-section="0">/)
  assert.match(section(r, 0), /\[图册\]\(map\?id=1\)/)
})
