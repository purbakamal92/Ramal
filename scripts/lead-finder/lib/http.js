// Small fetch wrapper shared by the search + enrichment clients: retries a
// rate-limited response once (after a short backoff) instead of failing the
// whole run over a single 429.

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function fetchJson(url, { retries = 1, backoffMs = 2000 } = {}) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url)

    if (res.ok) return res.json()

    if (res.status === 429 && attempt < retries) {
      await sleep(backoffMs)
      continue
    }

    const body = await res.text().catch(() => '')
    const err = new Error(`Request failed (${res.status}): ${body.slice(0, 300)}`)
    err.status = res.status
    throw err
  }
}
