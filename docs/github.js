// Loaded on demand by the two /year.html invitations only. The offline
// edition can accept a number, but doesn't include this network client.
export function publicHandle(raw) {
  const name = raw.trim().replace(/^@/,'')
  if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(name)) throw new Error('handle')
  return name
}

export function countRepos(rows) {
  if (!Array.isArray(rows) || rows.length > 100) throw new Error('data')
  let count = 0
  for (const row of rows) {
    if (row?.private !== false || typeof row.fork !== 'boolean' ||
        typeof row.created_at !== 'string' || !/^\d{4}-\d{2}-\d{2}T/.test(row.created_at)) {
      throw new Error('data')
    }
    if (!row.fork && row.created_at.startsWith('2026-')) count++
  }
  // If the oldest returned repo is still inside (or after) our year,
  // the page may be incomplete. Do not extrapolate an annual total.
  const limited = rows.length === 100 && rows.every(r => r.created_at >= '2026-01-01')
  return {count, limited}
}

export async function lookupYear(raw, signal) {
  const user = publicHandle(raw)
  const url = 'https://api.github.com/users/' + user + '/repos?type=owner&sort=created&direction=desc&per_page=100'
  const response = await fetch(url, {
    signal, credentials:'omit', cache:'no-store', redirect:'error', referrerPolicy:'no-referrer'
  })
  if (response.status === 429 || (response.status === 403 && response.headers.get('x-ratelimit-remaining') === '0')) {
    throw new Error('quota')
  }
  if (!response.ok) throw new Error(String(response.status))
  return countRepos(await response.json())
}
