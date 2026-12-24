/** Prefer a BOM, then declared HTML encoding. Fall back to GB18030 on invalid UTF-8. */
export function decodeFile(bytes: ArrayBuffer): string {
  const first = new Uint8Array(bytes, 0, Math.min(2048, bytes.byteLength))
  const bom = first[0] === 0xff && first[1] === 0xfe ? 'utf-16le'
    : first[0] === 0xfe && first[1] === 0xff ? 'utf-16be'
      : first[0] === 0xef && first[1] === 0xbb && first[2] === 0xbf ? 'utf-8' : ''
  const head = new TextDecoder().decode(first)
  const charset = head.match(/<meta\s[^>]*?charset\s*=\s*["']?([\w-]+)/i)?.[1]
  try {
    return new TextDecoder(bom || charset || 'utf-8', { fatal: true }).decode(bytes)
  } catch {
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    } catch {
      return new TextDecoder('gb18030', { fatal: true }).decode(bytes)
    }
  }
}

export function filename(title: string) {
  const clean = title.replace(/[\\/:*?"<>|\p{Cc}\p{Cf}]/gu, '').replace(/^[. ]+|[. ]+$/g, '')
  return (Array.from(clean).slice(0, 70).join('') || 'web2context') + '.md'
}
