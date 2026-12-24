import { extract, type ExtractOptions, type Extraction } from './extractor/index.ts'
import { preview } from './preview.ts'

export type Request = { html: string; options: ExtractOptions; illustrate: boolean }
export type Response = Extraction & { preview: string }

self.onmessage = (event: MessageEvent<Request>) => {
  const { html, options, illustrate } = event.data
  const result = extract(html, options)
  const formatted = result.body.length > 160_000 ? '' : preview(result.body, illustrate)
  const response: Response = { ...result, preview: formatted }
  self.postMessage(response)
}
