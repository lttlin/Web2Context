// Decode names only. Re-serializing a query can change escapes, duplicates and spaces.
function parameterName(pair: string) {
  const name = pair.split('=', 1)[0].replace(/\+/g, ' ')
  try {
    return decodeURIComponent(name).trim().toLowerCase().replace(/-/g, '_')
  } catch {
    return name.toLowerCase()
  }
}

const tracking = /^(?:utm_.+|gclid|dclid|fbclid|msclkid|mc_cid|mc_eid|igshid|spm|yclid|ttclid)$/
const sensitive = /^(?:.*_)?(?:token|accesstoken|refreshtoken|idtoken|key|apikey|auth|authorization|password|passwd|secret|session|sessionid|session_id|sid|credential|signature|sig)$/
const signing = /^(?:x_amz_.+|x_goog_.+|awsaccesskeyid|signature|sig)$/

export function cleanDestination(url: string) {
  const hash = url.indexOf('#')
  const address = hash < 0 ? url : url.slice(0, hash)
  let fragment = hash < 0 ? '' : url.slice(hash)
  if (fragment.includes('=') && fragment.slice(1).split(/[?&;]/).some(pair => {
    const name = parameterName(pair)
    return sensitive.test(name) || signing.test(name) || tracking.test(name)
  })) fragment = ''

  const query = address.indexOf('?')
  if (query < 0) return address + fragment
  const path = address.slice(0, query)
  const kept: string[] = []
  for (const pair of address.slice(query + 1).split('&')) {
    const name = parameterName(pair)
    // Signed URLs can carry identifying values in other parameters too.
    if (signing.test(name)) return path + fragment
    if (!sensitive.test(name) && !tracking.test(name)) kept.push(pair)
  }
  return path + (kept.length ? '?' + kept.join('&') : '') + fragment
}
