import { createReadStream } from 'node:fs'
import { lstat } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import { extract } from '../src/extractor/index.ts'
import { httpUrl } from '../src/extractor/markdown.ts'
import { decodeFile } from '../src/files.ts'
import { feedback } from '../src/feedback.ts'

const help = [
  '用法  node scripts/extract.ts [选项] [文件.html]',
  '读取本地 .html 或 .htm 文件，每份不超过 2 MiB。省略文件或用 - 可读取标准输入。',
  '默认输出 Markdown。只解析已保存的 HTML，不加载网页、脚本或图片。',
  '  --json           按输入顺序每份输出一行 JSON，支持多个文件',
  '  --body-only      仅输出正文，不添加标题、作者和日期',
  '  --no-images      不输出图片',
  '  --no-links       保留链接文字，去掉目标地址',
  '  --strip-params   移除图片和文字链接的全部查询参数和片段',
  '  --base 地址      仅用来补全相对路径，需提供不带凭据、查询或片段的 HTTP(S) 地址',
  '  --help, -h       显示帮助',
].join('\n')

const limit = 2 * 1024 * 1024
const errors = {
  file: '请指定本地 HTML 文件。',
  input: '无法读取输入。',
  size: '输入超过 2 MiB。',
  encoding: '无法识别编码，请先将文件转为 UTF-8。',
}

async function read(file: string) {
  try {
    if (file !== '-') {
      if (!/\.html?$/i.test(file) || /^(?:[a-z]+:\/\/|[\\/]{2})/i.test(file)) return { error: 'file' } as const
      const meta = await lstat(file)
      if (!meta.isFile()) return { error: 'file' } as const
      if (meta.size > limit) return { error: 'size' } as const
    }
    const stream = file === '-' ? process.stdin : createReadStream(file)
    const chunks: Buffer[] = []
    let bytes = 0
    for await (const chunk of stream) {
      bytes += chunk.byteLength
      if (bytes > limit) return { error: 'size' } as const
      chunks.push(chunk)
    }
    try {
      return { html: decodeFile(Uint8Array.from(Buffer.concat(chunks)).buffer) }
    } catch {
      return { error: 'encoding' } as const
    }
  } catch {
    return { error: 'input' } as const
  }
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: 'boolean', short: 'h' },
      json: { type: 'boolean' },
      'body-only': { type: 'boolean' },
      'no-images': { type: 'boolean' },
      'no-links': { type: 'boolean' },
      'strip-params': { type: 'boolean' },
      base: { type: 'string' },
    },
  })
  if (values.help || (!positionals.length && process.stdin.isTTY)) {
    console.log(help)
    return 0
  }
  if (values.base !== undefined && (!httpUrl(values.base) || /[?#]/.test(values.base))) {
    console.error('请为 --base 提供不带凭据、查询或片段的 HTTP(S) 地址。')
    return 2
  }
  if ((!values.json && positionals.length > 1) || positionals.filter(file => file === '-').length > 1) {
    console.error('多个输入请使用 --json。标准输入只能读取一次。')
    return 2
  }
  const files = positionals.length ? positionals : ['-']
  let status = 0
  for (const [index, file] of files.entries()) {
    const input = index + 1
    const result = await read(file)
    if (result.error) {
      if (values.json) console.log(JSON.stringify({ input, error: result.error }))
      console.error('第 ' + input + ' 份输入，' + errors[result.error])
      status = 2
      continue
    }
    const article = extract(result.html, {
      url: values.base,
      images: !values['no-images'],
      links: !values['no-links'],
      stripParams: values['strip-params'],
    })
    const markdown = values['body-only'] && article.body ? article.body + '\n' : article.markdown
    const { images, cleanedLinks, warning } = article
    if (values.json) console.log(JSON.stringify({ input, markdown, images, cleanedLinks, warning }))
    else process.stdout.write(markdown)
    if (warning) console.error('第 ' + input + ' 份输入，' + feedback[warning][1])
    if (!markdown && status === 0) status = 1
  }
  return status
}

// Keep errors independent of the user's file paths, command-line arguments and HTML.
process.exitCode = await main().catch(() => {
  console.error('转换未完成。请使用 --help 核对参数和输入格式。')
  return 2
})
