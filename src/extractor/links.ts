// Decode names only. Re-serializing a query can change escapes, duplicates and spaces.
function parameterName(pair: string) {
  const name = pair.split('=', 1)[0].replace(/\+/g, ' ')
  try {
    return decodeURIComponent(name).trim().replace(/([a-z0-9])([A-Z])/g, '$1_$2')
      .toLowerCase().replace(/[.\[\]_-]+/g, '_').replace(/_$/, '')
  } catch {
    return name.toLowerCase()
  }
}

const tracking = /^(?:utm_.+|gclid|dclid|fbclid|msclkid|mc_cid|mc_eid|igshid|spm|yclid|ttclid)$/
const sensitive = /^(?:.*_)?(?:token|accesstoken|refreshtoken|idtoken|key|apikey|auth|authorization|password|passwd|secret|session|sessionid|session_id|sid|credential|signature|sig)$/
const signing = /^(?:x_amz_.+|x_goog_.+|awsaccesskeyid|signature|sig)$/

function privatePair(pair: string) {
  const name = parameterName(pair)
  // Also recognize mixed-case spellings that do not follow camel case.
  const flat = name.replace(/_/g, '')
  return sensitive.test(name) || sensitive.test(flat) || signing.test(name) ||
    flat === 'awsaccesskeyid' || tracking.test(name) || tracking.test(flat)
}

// Avoid rewriting percent escapes in harmless redirects. If a nested
// destination contains private fields, discard its entire outer parameter.
function nestedDestination(pair: string) {
  const equals = pair.indexOf('=')
  if (equals < 0) return false
  let value = pair.slice(equals + 1)
  for (let i = 0; i < 2 && /%[a-f\d]{2}/i.test(value); i++) {
    try { value = decodeURIComponent(value) } catch { break }
  }
  if (!/^(?:https?:\/\/|[/?#]|\.\.?\/)/i.test(value)) return false
  if (/^(?:https?:)?\/\/[^/?#]*@/i.test(value)) return true
  return value.split(/[?#&;]/).slice(1).some(privatePair)
}

export function cleanDestination(url: string) {
  const hash = url.indexOf('#')
  const address = hash < 0 ? url : url.slice(0, hash)
  let fragment = hash < 0 ? '' : url.slice(hash)
  if (fragment.includes('=') && fragment.slice(1).split(/[?&;]/)
    .some(pair => privatePair(pair) || nestedDestination(pair))) fragment = ''

  const query = address.indexOf('?')
  if (query < 0) return address + fragment
  const path = address.slice(0, query)
  const kept: string[] = []
  for (const pair of address.slice(query + 1).split('&')) {
    // Signed URLs can carry identifying values in other parameters too.
    const pieces = pair.split(';')
    if (pieces.some(piece => {
      const name = parameterName(piece)
      return signing.test(name) || name.replace(/_/g, '') === 'awsaccesskeyid'
    })) return path + fragment
    if (!pieces.some(piece => privatePair(piece) || nestedDestination(piece))) kept.push(pair)
  }
  return path + (kept.length ? '?' + kept.join('&') : '') + fragment
}
