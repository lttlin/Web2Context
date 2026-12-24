import test from 'node:test'
import assert from 'node:assert/strict'
import { extract, maxChars } from '../src/extractor/index.ts'
import { preview } from '../src/preview.ts'
import { decodeFile, filename } from '../src/files.ts'
import { cases, assess } from './cases.ts'

for (const item of cases) {
  test(item.path, () => {
    const a = assess(item)
    assert.deepEqual(a.kept, item.keep)
    assert.deepEqual(a.filtered, item.reject)
    assert.deepEqual(a.fields, item.metadata)
    assert.equal(a.warning, 1)
  })
}

test('untrusted resources, scripts and active schemes stay inert', () => {
  const result = extract(`<article><h1>测试 &amp; 标题</h1>
    <p onclick="void(0)">保留这段文字</p>
    <a href="java&#x09;script:alert(1)">普通标签</a>
    <a href="file:///private">文件</a>
    <img src="data:image/jpeg;base64,xyz" alt="无链接">
    <img src="https://example.org/a.jpg" alt="&quot; onload=&quot;alert">
    <iframe src="https://example.org/frame"></iframe><script>void(1)</script>
    <p>&lt;img src=x&gt; ![图片](file:bad)</p></article>`)
  assert.equal(result.title, '测试 & 标题')
  assert.equal(result.images, 1)
  assert.doesNotMatch(result.markdown, /void|\/frame|javascript|file:\/\/|base64/)
  assert.match(result.body, /普通标签/)
  const output = preview(result.body)
  assert.doesNotMatch(output, /<(?:img|iframe|script|a)\b|<[^>]*\sonload=/i)
  assert.match(output, /https:\/\/example.org\/a\.jpg/)
  assert.doesNotMatch(preview('<script>run()</script>\n![](https://example.org)'), /<(script|img)/)
})

test('manual page URL, base and lazy images, no network dependency', () => {
  const html = '<base href="../files/"><a href="./read?a=1&amp;b=2">入口</a><img data-original="a (1).png" src="loading">'
  const result = extract(html, { url: 'https://example.org/book/index' })
  assert.equal(result.body, '[入口](https://example.org/files/read?a=1&b=2)![](https://example.org/files/a%20%281%29.png)')
  assert.equal(extract('<img src="//example.org/x">').body, '![](https://example.org/x)')
  assert.equal(extract('<img src="photo.jpg">').body, '![](photo.jpg)')
})

test('metadata and link settings remove only optional parts', () => {
  const input = '<h1>标题</h1><span class="author">文静</span><time datetime="2026-2-6">今天</time><p><a href="more">正文</a><img src="p"></p>'
  const on = extract(input)
  assert.equal(on.author, '文静')
  assert.equal(on.date, '2026-02-06')
  assert.equal(on.markdown.split('标题').length, 2)
  assert.equal(extract(input, { metadata: false, links: false, images: false }).markdown, '# 标题\n\n正文\n')
})

test('visible text keeps literal Markdown characters and code whitespace', () => {
  const html = '<p>[示例] *星号* &lt;hello&gt; <code>a`b</code></p><pre><code class="language-md">```\n\n\n  缩进\n```</code></pre>'
  const result = extract(html)
  assert.ok(result.body.includes('\\[示例\\] \\*星号\\* \\<hello\\> ``a`b``'))
  assert.ok(result.body.endsWith('````md\n```\n\n\n  缩进\n```\n````'))
  assert.match(preview(result.body), /<code class="language-md">/)
})

test('uneven table with literal pipes and line breaks', () => {
  const { body } = extract('<table><caption>路线</caption><tr><th>甲|乙<th>丙<tr><td>上<br>下</table>')
  assert.equal(body, '路线\n\n| 甲\\|乙 | 丙 |\n| --- | --- |\n| 上 下 |  |')
  assert.match(preview(body), /<td>上 下<\/td>/)
})

test('short article detection ignores long destinations, title and generated Markdown', () => {
  const path = 'https://example.org/' + 'a'.repeat(100)
  const html = `<article><h1>${'标题'.repeat(35)}</h1><p>雪停了。<a href="${path}">小路</a></p><img src="${path}"></article>`
  assert.equal(extract(html).warning, 'short')
  assert.equal(extract(html, { links: false, images: false }).warning, 'short')
  assert.equal(extract('<pre><code>' + '例句。'.repeat(25) + '</code></pre>').warning, undefined)
})

test('short, empty and complex input are distinguished', () => {
  for (const empty of ['', '<nav>目录</nav>', '<h1>仅有标题</h1>', '<article>加载中...</article>', '<script>document.write(1)</script>']) {
    assert.equal(extract(empty).warning, 'missing')
  }
  assert.equal(extract('<p>一行短诗</p>').warning, 'short')
  assert.equal(extract('<div>'.repeat(200) + '内容').warning, 'complex')
  assert.equal(extract('文'.repeat(maxChars + 1)).warning, 'oversize')
  assert.equal(extract('<title>Just a moment...</title>').warning, 'verification')
  assert.notEqual(extract('<h1>验证码的由来</h1><p>这里讨论网站设计。</p>').warning, 'verification')
})

test('malformed HTML, heading, inline date and an unrelated footer', () => {
  const result = extract('<main><h1>日记</h1><p>在<time datetime="2023-01-01">元旦</time>拍照<p>在春节洗印</main><footer>底部</footer>')
  assert.equal(result.body, '在元旦拍照\n\n在春节洗印')
  assert.equal(result.date, '')
})

test('HTML decoding handles UTF-8, GBK with/without declarations, and UTF-16 BOM', () => {
  assert.equal(decodeFile(new TextEncoder().encode('旧站').buffer), '旧站')
  const gbk = [0xd6, 0xd0, 0xce, 0xc4]
  assert.equal(decodeFile(new Uint8Array(gbk).buffer), '中文')
  const meta = '<meta charset="gb2312">'
  assert.equal(decodeFile(new Uint8Array([...new TextEncoder().encode(meta), ...gbk]).buffer), meta + '中文')
  assert.equal(decodeFile(new Uint8Array([0xff, 0xfe, 0x2d, 0x4e]).buffer), '中')
})

test('download name removes reserved characters and control marks', () => {
  assert.equal(filename('../文:件?名\\\n\u202e'), '文件名.md')
  assert.equal(filename('...'), 'web2context.md')
  assert.ok(filename('文'.repeat(256)).length <= 73)
})


test('common plain and combined Chinese bylines', () => {
  for (const credit of [
    '<p>作者：小陆 发布时间：2024年6月1日</p>',
    '<span class="byline">小陆</span><p>发表于 2024年6月1日</p>',
    '<div class="meta">小陆 | 2024年6月1日</div>',
  ]) {
    const r = extract('<header>站点首页</header><h1>六月</h1>' + credit + '<p>正文</p>')
    assert.deepEqual([r.author, r.date, r.body], ['小陆', '2024-06-01', '正文'])
  }
})

test('prefer a local article heading over the site name, reject URL-only input', () => {
  const r = extract('<header><h1>站点名称</h1></header><article><h2>文章标题</h2><p>正文</p></article>')
  assert.equal(r.markdown, '# 文章标题\n\n正文\n')
  assert.equal(extract('https://example.org/page').warning, 'missing')
})

test('head JSON-LD is a metadata fallback only, even when a record includes a body', () => {
  const data = { '@graph': [{ '@type': 'WebSite' }, {
    '@type': ['NewsArticle'], headline: '春江', datePublished: '2024-03-06T11:00:00Z',
    author: [{ name: '河塘' }, '柳枝'], articleBody: '不可见段落',
  }] }
  const head = '<script type="application/ld+json">{bad}</script><script type="application/ld+json">' + JSON.stringify(data) + '</script>'
  const r = extract(head + '<article><p>一夜春雨。</p></article>')
  assert.deepEqual([r.title, r.author, r.date, r.body], ['春江', '河塘、柳枝', '2024-03-06', '一夜春雨。'])
  assert.equal(extract(head).warning, 'missing')
  assert.equal(extract(head + '<h1>另一个标题</h1><p>一段文字</p>').title, '另一个标题')
})

test('verify requests do not become article exports', () => {
  for (const body of ['系统检测到访问环境异常', '请通过滑块验证后继续阅读', '访问过于频繁']) {
    assert.equal(extract('<main>' + body + '</main>').warning, 'verification')
  }
})

test('clean common private parameters without changing other query values or anchors', () => {
  const input = '<a href="read?id=2&amp;utm_source=demo&amp;id=3&amp;title=x%20y+z&amp;%54oKeN=sample#p2">文章</a>' +
    '<img data-src="pic.png?size=32&amp;FBCLID=demo" src="ignored?utm_source=fallback">'
  const result = extract(input)
  assert.equal(result.body, '[文章](read?id=2&id=3&title=x%20y+z#p2)![](pic.png?size=32)')
  assert.equal(result.cleanedLinks, 2)
  const raw = extract(input, { cleanLinks: false })
  assert.match(raw.body, /utm_source=demo/)
  assert.match(raw.body, /FBCLID=demo/)
  assert.equal(raw.cleanedLinks, 0)
  assert.equal(extract(input, { images: false, links: false }).cleanedLinks, 0)
})

test('clean signed image URLs, fragment parameters and inherited query strings', () => {
  const html = '<img src="//example.org/photo?size=4&amp;X-Amz-Signature=demo">' +
    '<a href="#section">位置</a><a href="page#access_token=sample">入口</a>'
  const result = extract(html, { url: 'https://example.org/index?id=1&session_id=sample' })
  assert.equal(result.body, '![](https://example.org/photo)[位置](https://example.org/index?id=1#section)[入口](https://example.org/page)')
  assert.equal(result.cleanedLinks, 3)
  assert.equal(extract('<a href="?token=sample">正文</a>').body, '正文')
  assert.equal(extract('<a href="page?%gh=one&amp;utm_medium=news">链接</a>').body, '[链接](page?%gh=one)')
})

test('clean visible copies of destinations once, including alt text and text-only exports', () => {
  const target = 'https://example.org/p?id=17&amp;utm_source=demo&amp;ticketToken=sample#section'
  const input = '<a href="' + target + '">' + target + '</a><img src="' + target + '" alt="' + target + '">'
  const safe = 'https://example.org/p?id=17#section'
  const result = extract(input)
  assert.equal(result.body, '[' + safe + '](' + safe + ')![' + safe + '](' + safe + ')')
  assert.equal(result.cleanedLinks, 2)
  const plain = extract(input, { links: false, images: false })
  assert.equal(plain.body, safe)
  assert.equal(plain.cleanedLinks, 1)
  assert.match(extract(input, { cleanLinks: false }).body, /ticketToken=sample/)
})

test('nested redirects and sensitive fields are removed without re-encoding ordinary parameters', () => {
  const unsafe = encodeURIComponent('https://example.org/auth?clientSecret=demo')
  const safe = encodeURIComponent('https://example.org?id=2#chapter')
  for (const next of [unsafe, encodeURIComponent(unsafe)]) {
    const html = '<a href="read?next=' + next + '&amp;id=2&amp;id=3&amp;user%5Btoken%5D=demo&amp;url=' + safe +
      '&amp;temp=7;sessionId=demo&amp;title=x%20y+z#p">链接</a>'
    assert.equal(extract(html).body, '[链接](read?id=2&id=3&url=' + safe + '&title=x%20y+z#p)')
  }
})

test('strict cleanup takes precedence and leaves ordinary prose and code alone', () => {
  const input = '<article><p>保留这段示例 ?id=2 与 <code>#part</code>。</p>' +
    '<a href="book?id=2#part">下一页</a><img src="pic.png?size=2#crop"><a href="#end">文末</a></article>'
  const result = extract(input, { cleanLinks: false, stripParams: true })
  assert.ok(result.body.includes('保留这段示例 ?id=2'))
  assert.ok(result.body.includes('[下一页](book)![](pic.png)文末'))
  assert.equal(result.cleanedLinks, 3)
  assert.equal(extract('<a href="#end">文末</a>', { url:'https://example.org/p?id=5', stripParams:true }).body, '[文末](https://example.org/p)')
  assert.equal(extract('<img data-src="?token=demo" src="fallback.jpg">').body, '![](fallback.jpg)')
})
