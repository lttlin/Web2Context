import { assess, cases } from './cases.ts'

const totals = [0, 0, 0, 0]
const targets = [0, 0, 0, 0]
for (const c of cases) {
  const a = assess(c)
  const hits = [a.kept.length, a.filtered.length, a.fields.length, a.warning]
  const counts = [c.keep.length, c.reject.length, c.metadata.length, 1]
  const pass = hits.every((n, i) => n === counts[i])
  console.log(pass ? '✓' : '✗', c.path)
  if (!pass) {
    process.exitCode = 1
    console.error('  遗漏', c.keep.filter(x => !a.kept.includes(x)), '噪声', c.reject.filter(x => !a.filtered.includes(x)))
    console.error('  实际字段和提示', a.result.title, a.result.author, a.result.date, a.result.warning)
  }
  hits.forEach((n, i) => {
    totals[i] += n
    targets[i] += counts[i]
  })
}
console.log(['正文与格式', '噪声过滤', '元数据字段', '页面提示']
  .map((label, i) => label + ' ' + totals[i] + '/' + targets[i]).join('　'))
