import test from 'node:test'
import assert from 'node:assert/strict'
import { extract } from '../src/extractor/index.ts'
import { preview } from '../src/preview.ts'

const ref = (id: string, label = '注') => '<a role="doc-noteref" href="#' + id + '">' + label + '</a>'
const note = (id: string, value: string) => '<aside role="doc-footnote" id="' + id + '">' + value + '</aside>'

test('number the rendered article, not the document, metadata, or note list', () => {
  const r = extract('<header><h1>站点</h1>' + ref('extra') + '</header>' +
    '<article><h1>考据</h1><p>初见' + ref('乙', '9') + '，次见' + ref('甲', '8') +
    '，再见' + ref('%E4%B9%99', '9') + '。</p></article>' +
    '<footer>' + note('甲', '另一条') + note('乙', '<p>初版</p><p><em>重印</em>本</p>') +
    note('extra', '未引用'.repeat(200) + '<img src="banner">') + '</footer>')
  assert.equal(r.title, '考据')
  assert.equal(r.body, '初见[^1]，次见[^2]，再见[^1]。\n\n[^1]: 初版\n\n    *重印*本\n\n[^2]: 另一条')
  assert.equal(r.warning, 'short')
  assert.equal(r.images, 0)
  const html = preview(r.body)
  assert.equal(html.match(/<sup class="note-ref">/g)?.length, 3)
  assert.match(html, /<li><p>初版<\/p>\s*<p><em>重印<\/em>本<\/p>/)
  assert.match(html, /<li><p>另一条<\/p>/)
})

test('definitions before references, reciprocal lists and detached groups can coexist', () => {
  const r = extract(`<article>
    <ol><li id="entry">早期材料<a href="#from">↩</a></li><li>附录照录</li></ol>
    <p>先<sup id="from"><a href="#entry">[4]</a></sup>，又<sup><a href="#entry">4</a></sup>，
    后<a id="call" href="#local">[1]</a>，末<a href="#other"><sup>2</sup></a>。</p>
    <ul><li><a id="local" href="#call">返回正文</a>手稿</li></ul>
    <section role="doc-endnotes"><ol><li id="other">重排本</li><li id="unused">忽略</li></ol></section>
  </article>`)
  assert.equal(r.body, '1. 附录照录\n\n先[^1]，又[^1]，后[^2]，末[^3]。\n\n[^1]: 早期材料\n\n[^2]: 手稿\n\n[^3]: 重排本')
})

test('conventional ids, labelled references, endnotes, backlinks and table cells', () => {
  const r = extract(`<article>
    <table><tr><th>出处</th></tr><tr><td>初印<sup><a href="#fn:1">①</a></sup></td></tr></table>
    <p>补刻<a class="footnote-ref" href="#b">[2]</a>，批本<sup role="doc-noteref"><a href="#c">见注</a></sup>。</p>
    <ol><li id="fn:1">甲本<a href="#bad">↩</a></li></ol>
    <section class="footnotes"><p id="b">乙本<a role="doc-backlink" href="#broken">返回正文</a></p></section>
    <p id="c" role="doc-endnote">丙本<a class="footnote-backref" href="#x">回链</a></p>
  </article>`)
  assert.ok(r.body.includes('| 初印[^1] |'))
  assert.ok(r.body.endsWith('补刻[^2]，批本[^3]。\n\n[^1]: 甲本\n\n[^2]: 乙本\n\n[^3]: 丙本'))
  assert.match(preview(r.body), /<td>初印<sup class="note-ref">\[1\]<\/sup><\/td>/)
})

test('ordinary links, exponents, headings, code and unrelated lists stay readable', () => {
  const r = extract(`<article><p>面积 m<sup>2</sup>。<a href="#fn1">索引</a>
    <sup><a href="#sec">2</a></sup><sup><a href="#plain">1</a></sup></p>
    <h2 id="sec">正文第二节</h2>
    <div id="footnotes"><ol><li id="fn1">原有索引</li></ol></div>
    <ol><li id="plain">普通条目</li><li>尾声</li></ol>
    <pre>样本<a role="doc-noteref" href="#q">7</a></pre>
  </article>` + note('q', '代码中提到'))
  assert.match(r.body, /面积 m2。.*\[索引\]\(#fn1\)/)
  assert.match(r.body, /\[2\]\(#sec\)\[1\]\(#plain\)/)
  assert.match(r.body, /## 正文第二节\n\n1\. 原有索引\n\n1\. 普通条目\n2\. 尾声/)
  assert.match(r.body, /样本7/)
  assert.doesNotMatch(r.body, /\[\^|代码中提到/)
})

test('unresolved, hidden, ambiguous, empty or malformed targets do not consume numbers', () => {
  const r = extract('<article><p>' + ref('missing', '缺') + ref('x', '重') + ref('bad%2', '误') +
    ref('empty', '空') + ref('hidden', '隐') + ref('media', '图') +
    '<a role="doc-noteref" href="#" aria-label="无编号"></a>' + ref('ok') + '</p></article>' +
    note('x', '第一版') + note('x', '第二版') + note('bad%2', '不可信') +
    note('empty', '<a role="doc-backlink">返回</a>') + note('media', '<img src="data:image/gif,ABC">') +
    '<div hidden>' + note('hidden', '隐藏') + '</div>' + note('ok', '可信'), { links: false })
  assert.equal(r.body, '缺重误空隐图无编号[^1]\n\n[^1]: 可信')
})

test('prove same-document identity before stripping query parameters and fragments', () => {
  const url = 'https://example.org/book/page?id=2'
  const input = '<article>资料' +
    ['page?id=2', url, '?id=1', '//other.example.org/book/page?id=2', 'javascript:void(0)', ''].map(
      (path, i) => '<a role="doc-noteref" href="' + path + '#n">' + i + '</a>').join('') +
    '</article>' + note('n', '同页')
  assert.equal(extract(input, { url, stripParams: true, links: false }).body, '资料[^1][^1]234[^1]\n\n[^1]: 同页')
  assert.equal(extract(input, { links: false }).body, '资料01234[^1]\n\n[^1]: 同页')
  const other = '<base href="https://other.example.org/">' + ref('n', '远处') + note('n', '本地')
  assert.equal(extract(other, { url, links: false }).body, '远处')
  assert.equal(extract('<base href="javascript:void(0)">' + ref('n', '异常') + note('n', '本地'), { url, links: false }).body, '异常')
})

test('note content follows formatting, link and image options once per definition', () => {
  const html = '<article>记录' + ref('n') + ref('n') + '</article>' +
    note('n', '<p><span class="author">撰者</span>在<time>2020年4月1日</time>抄录</p>' +
      '<p><a href="book?id=3&amp;utm_source=note#q">底本</a>与<img data-src="map.jpg?w=8&amp;spm=ad" alt="图"></p>')
  const url = 'https://example.org/'
  const r = extract(html, { url })
  assert.deepEqual([r.author, r.date, r.images, r.cleanedLinks], ['', '', 1, 2])
  assert.equal(r.body, '记录[^1][^1]\n\n[^1]: 撰者在2020年4月1日抄录\n\n    [底本](https://example.org/book?id=3#q)与![图](https://example.org/map.jpg?w=8)')
  const strict = extract(html, { stripParams: true })
  assert.ok(strict.body.endsWith('[底本](book)与![图](map.jpg)'))
  const text = extract(html, { images: false, links: false })
  assert.equal(text.body, '记录[^1][^1]\n\n[^1]: 撰者在2020年4月1日抄录\n\n    底本与')
  assert.equal(text.images, 0)
  assert.match(extract(html, { cleanLinks: false }).body, /utm_source=note/)
})

test('scripts, navigation, nested references and note-shaped code never become active or recursive', () => {
  const html = '<article>字面 [^1] 和 <code>[^1]</code> 然后' + ref('a') + '</article>' +
    note('a', '<script>bad()</script><iframe src="/file">框架</iframe><nav>导航</nav>' +
      '<a href="javascript:bad()">保留文字</a>' + ref('a', '自身') + ref('b', '他注') +
      '<img src="https://example.org/image" onerror="bad()" alt="图片">' +
      '<pre>片段\n\n[^1]: 测试</pre>') + note('b', '未直接引用')
  const r = extract(html)
  assert.doesNotMatch(r.markdown, /bad|javascript|导航|框架|未直接引用/)
  assert.match(r.body, /保留文字.*自身.*他注/)
  const output = preview(r.body)
  assert.equal(output.match(/class="note-ref"/g)?.length, 1)
  assert.match(output, /字面 \[\^1\] 和 <code>\[\^1\]<\/code>/)
  assert.match(output, /<pre><code>片段\n\n\[\^1\]: 测试/)
  assert.doesNotMatch(output, /<(?:script|img|a|iframe)\b|onerror/)
})

test('nested targets have separate definitions and do not duplicate each other', () => {
  const result = extract('<p>' + ref('fn1') + ref('fn2') + '</p><ol><li id="fn1">外层<ol><li id="fn2">内层</li></ol></li></ol>')
  assert.equal(result.body, '[^1][^2]\n\n[^1]: 外层\n\n[^2]: 内层')
})

test('a list as a whole is not a citation target and gated navigation never produces a note', () => {
  const html = '<article><p>总表<sup><a href="#fn-list">3</a></sup>，隐藏' + ref('s', '4') +
    '</p></article><section id="fn-list" role="doc-endnotes"><ol><li id="one">无关</li></ol></section>' +
    '<nav>' + note('s', '导航里的文字') + '</nav>'
  assert.equal(extract(html, { links: false }).body, '总表3，隐藏4')
  assert.equal(extract('<h1>安全验证</h1>' + ref('long') + note('long', '说明'.repeat(1000))).warning, 'verification')
})

test('plain lists, repeated bracket citations and marked return links', () => {
  const html = '<p>原文<a href="#one" id="one_a">[1]</a>再引<a href="#one">[1]</a>。</p>' +
    '<ol><li id="one">解释<a href="#one_a">↩</a></li></ol>' +
    '<p><sup id="r"><a href="#fn2">2</a></sup>: 章首</p>' +
    '<ol><li id="fn2">释义<a href="#r">跳回本文</a></li><li id="fn3">未引用</li><li>保留项</li></ol>'
  const result = extract(html)
  assert.equal(result.body, '原文[^1]再引[^1]。\n\n[^2]\\: 章首\n\n1. 保留项\n\n[^1]: 解释\n\n[^2]: 释义')
  assert.match(preview(result.body), /<sup class="note-ref">\[2\]<\/sup>: 章首/)
})

test('only confirmed items can be recovered from sanitized sidebars and footers', () => {
  const html = '<article><p>校勘<a id="ref" role="doc-noteref" href="#memo">8</a>' + ref('printed') + '</p></article>' +
    '<div class="footer">其他材料<p id="memo">初稿<a role="doc-backlink" href="#ref">回看</a></p></div>' +
    '<aside id="printed" class="sidebar" role="doc-footnote">印本<script>bad()</script><div class="ad">广告词</div></aside>' +
    '<ol class="footnotes"><li id="unused">无关文字</li></ol>'
  assert.equal(extract(html).body, '校勘[^1][^2]\n\n[^1]: 初稿\n\n[^2]: 印本')
})

test('tables in notes have a separate layout queue and share the article expansion limit', () => {
  const html = '<table><tr><td>正文' + ref('t') + '</td></tr></table>' +
    note('t', '<table><tr><td>附表</td></tr></table>')
  const result = extract(html)
  assert.equal(result.body, '| 正文[^1] |\n| --- |\n\n[^1]: | 附表 |\n    | --- |')
  assert.equal(preview(result.body).match(/<table>/g)?.length, 2)
  const wide = (s: string) => '<table><tr><td colspan="1000">' + s + '</td></tr>' + '<tr><td>格</td></tr>'.repeat(50) + '</table>'
  assert.equal(extract(wide(ref('t')) + note('t', wide('附表'))).warning, 'complex')
})

test('notes emptied by options keep the visible label and leave no gap', () => {
  const source = '<article>图' + ref('map', '甲') + '文' + ref('memo', '乙') + '</article>' +
    note('map', '<img src="plate.jpg" alt="图版">') + note('memo', '补记')
  assert.equal(extract(source).images, 1)
  assert.equal(extract(source, { links: false, images: false }).body, '图甲文[^1]\n\n[^1]: 补记')
})
