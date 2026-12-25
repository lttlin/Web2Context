import { escapeText, httpUrl, render, type ExtractOptions } from './markdown.ts'
import { footnotes } from './footnotes.ts'
import type { Outline } from './outline.ts'
import { headMetadata, metadata } from './metadata.ts'
import { compact, parsePage, plain, selectArticle } from './tree.ts'

export type { ExtractOptions }

export const maxChars = 2 * 1024 * 1024

export type Warning = 'missing' | 'verification' | 'partial' | 'short' | 'complex' | 'oversize'

export interface Extraction {
  title: string
  author: string
  date: string
  body: string
  markdown: string
  images: number
  cleanedLinks: number
  warning?: Warning
}

function empty(warning: Warning): Extraction {
  return { title: '', author: '', date: '', body: '', markdown: '', images: 0, cleanedLinks: 0, warning }
}

const loading = /^(?:页面|内容|文章)?\s*(?:(?:正在)?加载中?|请稍候|loading)(?:\.|…|。|\s|请稍候)*$/i
const gate = /^(?:安全验证|人机验证|验证码|访问受限|访问被拒绝|验证中心|请先登录|403 forbidden|access denied|just a moment|attention required)(?:$|[，。！\s:：|.…-])|(?:请|需要|请先)完成.{0,6}(?:验证|拼图)|请(?:先)?通过(?:下方|安全|人机|滑块)?验证|访问(?:环境异常|过于频繁|频率异常)|请输入验证码|验证您是人类|verify (?:that )?you are human|checking your browser/i
const partial = /(?:登录|订阅|付费|开通会员|购买|打开\s*app)(?:后|即可|才能|可|以|继续|解锁|查看|阅读|浏览|\s){1,5}(?:全文|完整|剩余|更多|本篇)|剩余.{0,8}(?:需|请)(?:登录|付费)|请(?:开启|启用).{0,4}javascript/i

/** Synchronous and DOM-free. All parsing, selection and serialization stays local. */
export function extract(html: string, options: ExtractOptions = {}): Extraction {
  return convert(html, options)
}

export function extractWithOutline(html: string, options: ExtractOptions = {}) {
  const outline: Outline = { sections: [], references: [], definitions: [] }
  const result = convert(html, options, outline)
  return { ...result, outline: result.body ? outline : { sections: [], references: [], definitions: [] } }
}

function convert(html: string, options: ExtractOptions, outline?: Outline): Extraction {
  if (html.length > maxChars) return empty('oversize')
  if (!html.trim() || /^https?:\/\/\S+$/i.test(html.trim())) return empty('missing')
  try {
    const page = parsePage(html)
    if (!page) return empty('missing')
    const head = headMetadata(page.head)
    const source = httpUrl(options.url || '') || httpUrl(head.canonical)
    const base = head.base ? httpUrl(head.base, source) : undefined
    const notes = footnotes(page, source, base)
    const selection = selectArticle(page.body, notes.detached)
    const info = metadata(selection, head)
    const visible = plain(page.body)
    if (visible.length < 1200 && (gate.test(info.title) || gate.test(visible))) return empty('verification')
    const { body, images, cleanedLinks, textLength } = render(selection.article, info.omit, base || source, options, notes, outline)
    if (!body || loading.test(body)) return empty('missing')
    const title = compact(info.title)
    const author = options.metadata === false ? '' : compact(info.author)
    const date = options.metadata === false ? '' : info.date
    const byline = [author && '作者：' + escapeText(author), date && '日期：' + date].filter(Boolean).join('  \n')
    const markdown = [title && '# ' + escapeText(title), byline, body].filter(Boolean).join('\n\n') + '\n'
    const warning = partial.test(visible) ? 'partial' : textLength < 60 ? 'short' : undefined
    return { title, author, date, body, markdown, images, cleanedLinks, warning }
  } catch (error) {
    if (error instanceof RangeError) return empty('complex')
    throw error
  }
}
