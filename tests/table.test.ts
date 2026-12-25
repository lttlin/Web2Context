import test from 'node:test'
import assert from 'node:assert/strict'
import { extract } from '../src/extractor/index.ts'
import { preview } from '../src/preview.ts'

test('data labels must not drop table cells, shift numbers or remove totals', () => {
  const result = extract(`<article><h1>来源统计</h1>
    <p>相关推荐</p><div class="share">分享入口</div>
    <table>
      <tr><th>来源<th>占比<th>备注<th>人数
      <tr><td><span>广告</span><td class="share">12%<td class="comment">周日暂停<td>600
      <tr><td><p>相关推荐</p><td><span class="share">8%</span>
        <td><span class="comment">周五开放</span><div class="ad-slot">促销</div>
          <span hidden>隐藏字段</span><span class="hidden">隐藏字段</span>
          <span aria-hidden="true">隐藏字段</span><script>忽略脚本</script><td>400
      <tr class="ad-slot"><td colspan="4">付费推广</td></tr>
      <tfoot class="table-footer"><tr><th>小计<td>20%<td>两项<td>1000</tfoot>
    </table></article>`)
  assert.equal(result.body, [
    '| 来源 | 占比 | 备注 | 人数 |', '| --- | --- | --- | --- |',
    '| 广告 | 12% | 周日暂停 | 600 |',
    '| 相关推荐 | 8% | 周五开放 | 400 |',
    '| 小计 | 20% | 两项 | 1000 |',
  ].join('\n'))
})

test('three header levels collapse into full column paths without repeating rowspans', () => {
  const { body } = extract(`<table><caption>地面观测</caption>
    <thead>
      <tr><th rowspan="3">站名<th colspan="3">春季
      <tr><th rowspan="2">风向<th colspan="2">降水
      <tr><th>三月<th>四月
    </thead>
    <tbody><tr><th scope="row">白塔<td>西北<td>8<td>15</tbody>
  </table>`)
  assert.equal(body, [
    '地面观测', '',
    '| 站名 | 春季 / 风向 | 春季 / 降水 / 三月 | 春季 / 降水 / 四月 |',
    '| --- | --- | --- | --- |',
    '| 白塔 | 西北 | 8 | 15 |',
  ].join('\n'))
  const html = preview(body)
  assert.equal(html.match(/<th>/g)?.length, 4)
  assert.equal(html.match(/<td>/g)?.length, 4)
})

test('infer header bands, leave row headers and td-only tables readable', () => {
  const inferred = extract(`<table>
    <tr><td></td><th colspan="2">早市
    <tr><th>种类<th>数量<th>单位
    <tr><th scope=row>冬瓜<td>3<td>个
    <tr><th scope=row>香蕉<td>5<td>串
  </table>`)
  assert.match(inferred.body, /^\| 种类 \| 早市 \/ 数量 \| 早市 \/ 单位 \|/)
  assert.ok(inferred.body.includes('| 冬瓜 | 3 | 个 |'))
  assert.equal(extract('<table><tr><td>旧式<tr><td>首行作表头</table>').body,
    '| 旧式 |\n| --- |\n| 首行作表头 |')
  assert.equal(extract('<table><tr><th>品名<th>单价<tr><th>糖<th>3</table>').body,
    '| 品名 | 单价 |\n| --- | --- |\n| 糖 | 3 |')
})

test('span across both axes, stop at row groups and move an early tfoot to the end', () => {
  const result = extract(`<table><thead><tr><td>一<td>二<td>三</thead>
    <tfoot><tr><td colspan="2">共计<td>10</tfoot>
    <tbody><tr><td rowspan="0" colspan="2">甲<td>1<tr><td>2</tbody>
    <tbody><tr><td rowspan="999999999999">乙<td>丙<td>3<tr><td>丁<td>4</tbody>
  </table>`)
  assert.equal(result.body, [
    '| 一 | 二 | 三 |', '| --- | --- | --- |',
    '| 甲 | 甲 | 1 |', '| 甲 | 甲 | 2 |',
    '| 乙 | 丙 | 3 |', '| 乙 | 丁 | 4 |', '| 共计 | 共计 | 10 |',
  ].join('\n'))
})

test('column alignment takes the first single-column data hint, then leaf header, col and merged hints', () => {
  const { body } = extract(`<table>
    <colgroup align="left"><col span="2"><col align="center"></colgroup>
    <thead><tr><th colspan="4" align="right">测量
      <tr><th align=right>位置<th style="TEXT-ALIGN: center !important">日期<th>时段<th>数量</thead>
    <tbody><tr><td align=center style="text-align: left">中段<td>周一<td>上午<td>3
    <tr><td align=right>南段<td>周二<td>下午<td>6</tbody>
  </table>`)
  assert.equal(body.split('\n')[1], '| :--- | :---: | :---: | ---: |')
  assert.match(preview(body), /<td style="text-align:right">3<\/td>/)
  const inherited = extract('<table><tr><th>甲<th>乙<tbody align="center"><tr><td>北<td style="text-align:right">9</table>')
  assert.equal(inherited.body.split('\n')[1], '| :---: | ---: |')
})

test('literal pipes, escaped pipes, code, line breaks and sanitized links stay inside cells', () => {
  const html = '<table><tr><th>甲&#124;乙<th>说明<th>资料' +
    '<tr><td>左\\\\|右<br>下行<td><code>a|b</code> 和 <code>c\\|d</code>' +
    '<td><a href="page?q=a|b&amp;utm_source=test">甲|乙</a></table>'
  const { body, cleanedLinks } = extract(html)
  const output = preview(body)
  assert.equal(cleanedLinks, 1)
  assert.ok(body.includes('[甲\\|乙](page?q=a%7Cb)'))
  assert.equal(output.match(/<td>/g)?.length, 3)
  assert.ok(output.includes('<th>甲|乙</th>'))
  assert.ok(output.includes('<td>左\\\\|右 下行</td>'))
  assert.ok(output.includes('<code>a|b</code> 和 <code>c\\|d</code>'))
  assert.ok(output.includes('>甲|乙</span>'))
})

test('expanded links and images are cleaned and counted once, without inflating text length', () => {
  const html = `<table><tr><th colspan="4">示意
    <tr><td colspan="4" rowspan="3">
      <a href="read?id=3&amp;utm_source=demo">原文链接</a>
      <img src="plan.png?size=16&amp;spm=demo" alt="北|南">
    <tr></tr><tr></tr></table>`
  const r = extract(html)
  assert.equal(r.images, 1)
  assert.equal(r.cleanedLinks, 2)
  assert.equal(r.warning, 'short')
  assert.equal(r.body.split('[原文链接](read?id=3)').length - 1, 12)
  assert.equal(r.body.split('![北\\|南](plan.png?size=16)').length - 1, 12)
  assert.doesNotMatch(preview(r.body), /<(?:img|a)\b|utm_source|spm=/)
  const strict = extract(html, { stripParams: true })
  assert.doesNotMatch(strict.body, /\?|\bdemo\b/)
  assert.equal(strict.cleanedLinks, 2)
  const plain = extract(html, { images: false, links: false })
  assert.equal(plain.cleanedLinks, 0)
  assert.equal(plain.images, 0)
  assert.ok(plain.body.endsWith('| 原文链接 | 原文链接 | 原文链接 | 原文链接 |'))
})

test('nested tables are separate blocks with unique references across levels and siblings', () => {
  const { body } = extract(`<table><tr><th>位置<th>内容<tr><td>北侧<td>
    <table><tr><th>器具<tr><td>竹筒
      <table><tr><th>尺寸<tr><td>三寸</table>
    </table>表后文字</table>
    <table><tr><th>位置<tr><td>南侧<table><tr><th>日期<tr><td><time>周二</time></table></table>`)
  assert.ok(body.includes('| 北侧 | 〔子表 1〕 表后文字 |'))
  assert.ok(body.includes('| 竹筒 〔子表 2〕 |'))
  assert.ok(body.includes('| 南侧 〔子表 3〕 |'))
  assert.equal(preview(body).match(/<table>/g)?.length, 5)
  for (const text of ['三寸', '竹筒', '周二', '表后文字']) assert.equal(body.split(text).length, 2)
})

test('overlapping spans find contiguous space, invalid spans default to one and gaps are padded', () => {
  const { body } = extract(`<table><caption>试排</caption>
    <tr></tr><tr><th>甲<th>乙<th>丙<th>丁
    <tr><td rowspan="-5">一<td rowspan="2">二
    <tr><td colspan="2">三
    <tr><td colspan="0">四<td colspan="2.5">五<td colspan="2px">六<td rowspan="bad">七
  </table>`)
  assert.equal(body, [
    '试排', '', '| 甲 | 乙 | 丙 | 丁 |', '| --- | --- | --- | --- |',
    '| 一 | 二 |  |  |', '|  | 二 | 三 | 三 |', '| 四 | 五 | 六 | 七 |',
  ].join('\n'))
  assert.equal(extract('<table><caption>无记录</caption><tr></tr></table>').body, '无记录')
})

test('reject excessive widths, cumulative padded area and expanded text before duplication', () => {
  const rectangle = '<table><tr><td colspan="600" rowspan="0">值' + '<tr></tr>'.repeat(99) + '</table>'
  const huge = '9'.repeat(500)
  for (const html of [
    '<table><tr><td colspan="' + huge + '">过宽</table>',
    '<table><colgroup span="' + huge + '"></colgroup><tr><td>列</table>',
    '<table><tr><td colspan="1024">宽<td>溢出</table>',
    '<table><tr><td colspan="1024" rowspan="0">面积' + '<tr></tr>'.repeat(99) + '</table>',
    rectangle + rectangle,
    '<table><tr><td colspan="1000">' + '字'.repeat(5000) + '</table>',
    '<table><tr><td colspan="1000" rowspan="0">' + '字'.repeat(80_000) + '<tr></tr>'.repeat(90) + '</table>',
  ]) {
    const r = extract(html)
    assert.equal(r.warning, 'complex')
    assert.equal(r.markdown, '')
  }
  assert.equal(extract('<table><tr><td rowspan="' + huge + '">甲<tr><td>乙</table>').body,
    '| 甲 |  |\n| --- | --- |\n| 甲 | 乙 |')
})

test('mixed spans reconstruct 500 deterministic rectangular grids', () => {
  // Start with the expected coordinates, then encode disjoint rectangles as HTML.
  let seed = 712
  const pick = (limit: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed % limit
  }
  for (let i = 0; i < 500; i++) {
    const height = 1 + pick(12), width = 1 + pick(12)
    const expected = Array.from({ length: height }, () => Array<string>(width).fill(''))
    const headers = expected[0].map((_, x) => '<th>列' + x + '</th>').join('')
    let html = '<table><thead><tr>' + headers + '</tr></thead><tbody>'
    for (const [y, row] of expected.entries()) {
      html += '<tr>'
      for (let x = 0; x < width; x++) {
        if (row[x]) continue
        const next = row.findIndex((v, j) => j > x && !!v)
        const across = 1 + pick((next < 0 ? width : next) - x)
        const down = 1 + pick(height - y)
        const value = '行' + y + '列' + x
        const span = y + down === height && pick(2) === 0 ? 0 : down
        html += '<td rowspan="' + span + '" colspan="' + across + '">' + value + '</td>'
        for (let j = y; j < y + down; j++) expected[j].fill(value, x, x + across)
      }
      html += '</tr>'
    }
    const { body } = extract(html + '</tbody></table>')
    const actual = body.split('\n').slice(2).map(line => line.slice(2, -2).split(' | '))
    assert.deepEqual(actual, expected, 'grid ' + i)
  }
})
