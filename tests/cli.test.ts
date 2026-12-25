import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { extract } from '../src/extractor/index.ts'

const input = '<article><h1>初雪</h1><p>站台边，<a href="north?id=2&amp;utm_source=example">北风</a>正从山头吹来。</p><img src="pic.png" alt="雪地"></article>'

function run(args: string[], source: string | Buffer = '') {
  return spawnSync(process.execPath, ['scripts/extract.ts', ...args], {
    input: source, encoding: 'utf8', timeout: 10_000,
  })
}

test('saved articles match the browser engine byte for byte', () => {
  const source = readFileSync('examples/river.html', 'utf8')
  const result = run(['examples/river.html'])
  assert.equal(result.status, 0)
  assert.equal(result.stdout, extract(source).markdown)
  assert.equal(run(['-'], Buffer.from('\ufeff' + source, 'utf16le')).stdout, result.stdout)
})

test('relative links resolve locally and tracking is removed', () => {
  const result = run(['--base', 'https://example.org/story/', '--json'], input)
  assert.equal(result.status, 0)
  const row = JSON.parse(result.stdout)
  assert.ok(row.markdown.includes('[北风](https://example.org/story/north?id=2)'))
  assert.ok(row.markdown.includes('![雪地](https://example.org/story/pic.png)'))
  assert.doesNotMatch(row.markdown, /utm_source/)
  assert.equal(row.cleanedLinks, 1)
  assert.equal(row.images, 1)
  assert.equal(row.warning, 'short')
  assert.match(result.stderr, /内容较少/)
})

test('body-only output can omit images and keep just link text', () => {
  const result = run(['--body-only', '--no-images', '--no-links'], input)
  assert.equal(result.status, 0)
  assert.equal(result.stdout, '站台边，北风正从山头吹来。\n')
})

test('strip-params matches browser output and preserves ordinary body text', () => {
  const sample = '<main><p>天气晴朗。</p><a href="river?id=4#stop">路线</a><img src="river.jpg?width=10"></main>'
  const result = run(['--strip-params','--json'], sample)
  assert.equal(result.status, 0)
  const item = JSON.parse(result.stdout)
  assert.equal(item.markdown, extract(sample, { stripParams: true }).markdown)
  assert.equal(item.cleanedLinks, 2)
  assert.doesNotMatch(item.markdown, /stop|id=4|width=10/)
})

test('batch output keeps input order and distinguishes verification from read failures', () => {
  const result = run(['--json', 'tests/cli.test.ts/private-note.html', 'examples/verify.html', '-'], input)
  assert.equal(result.status, 2)
  assert.doesNotMatch(result.stdout + result.stderr, /private-note|examples\/|verify\.html/)
  const rows = result.stdout.trim().split('\n').map(row => JSON.parse(row))
  assert.deepEqual(rows[0], { input: 1, error: 'input' })
  assert.equal(rows[1].warning, 'verification')
  assert.equal(rows[1].markdown, '')
  assert.equal(rows[2].input, 3)
  assert.match(rows[2].markdown, /初雪/)
  const gate = run(['examples/verify.html'])
  assert.equal(gate.status, 1)
  assert.equal(gate.stdout, '')
})

test('raw URLs, ambiguous inputs, oversized streams and unknown options fail safely', () => {
  for (const [args, source] of [
    [['https://example.org/private-test.html'], ''], [['--base', 'https://example.org/?q=private-test'], input],
    [['--private-test'], input], [['-', 'examples/notes.html'], input], [['--json', '-', '-'], input],
    [[], 'a'.repeat(2 * 1024 * 1024 + 1)],
  ] as [string[], string][]) {
    const result = run(args, source)
    assert.equal(result.status, 2)
    assert.doesNotMatch(result.stdout + result.stderr, /private-test/)
    assert.ok(result.stderr)
  }
  assert.equal(run(['--help']).status, 0)
})

test('merged tables match browser extraction in Markdown, strict JSON and text-only modes', () => {
  const path = 'examples/library.html'
  const source = readFileSync(path, 'utf8')
  const exported = run([path])
  assert.equal(exported.status, 0)
  assert.equal(exported.stdout, extract(source).markdown)
  const strict = JSON.parse(run(['--json', '--strip-params', path]).stdout)
  assert.equal(strict.markdown, extract(source, { stripParams: true }).markdown)
  assert.equal(strict.cleanedLinks, 1)
  assert.doesNotMatch(strict.markdown, /utm_source|id=8/)
  const text = run(['--body-only', '--no-links'], source)
  assert.equal(text.stdout, extract(source, { links: false }).body + '\n')
  assert.ok(text.stdout.includes('| 南岸 | 渡口 | 闭馆 | 闭馆 | 修缮公告 |'))
  const huge = run(['--json'], '<table><tr><td colspan="10000000000">示例</table>')
  assert.equal(huge.status, 1)
  assert.equal(JSON.parse(huge.stdout).warning, 'complex')
  assert.match(huge.stderr, /复杂/)
})

test('footnotes use the same numbering, formatting and cleanup in every CLI mode', () => {
  const path = 'examples/footnotes.html'
  const source = readFileSync(path, 'utf8')
  const result = run([path])
  assert.equal(result.status, 0)
  assert.equal(result.stdout, extract(source).markdown)
  const row = JSON.parse(run(['--json', '--strip-params', path]).stdout)
  assert.equal(row.markdown, extract(source, { stripParams: true }).markdown)
  assert.equal(row.cleanedLinks, 1)
  assert.doesNotMatch(row.markdown, /sheet=4|utm_source|返回正文|抄本校记/)
  const text = run(['--body-only', '--no-links', '--no-images'], source)
  assert.equal(text.stdout, extract(source, { links: false, images: false }).body + '\n')
  assert.ok(text.stdout.includes('    参见卷四舆图。'))
  assert.equal(text.stdout.match(/\[\^1\]/g)?.length, 3)
})
