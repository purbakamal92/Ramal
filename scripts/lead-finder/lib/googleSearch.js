import { fetchJson } from './http.js'

// Discovery step: Google Programmable Search (Custom Search JSON API).
// Returns a list of result URLs for a query — no HTML scraping, no ToS
// issues, respects whatever quota is on the API key.
export async function googleSearch({ apiKey, cx, query, num = 10 }) {
  const url = new URL('https://www.googleapis.com/customsearch/v1')
  url.searchParams.set('key', apiKey)
  url.searchParams.set('cx', cx)
  url.searchParams.set('q', query)
  url.searchParams.set('num', String(Math.min(num, 10)))

  const data = await fetchJson(url)
  return (data.items ?? []).map((item) => item.link).filter(Boolean)
}

export function extractDomain(link) {
  try {
    return new URL(link).hostname.replace(/^www\./, '').toLowerCase()
  } catch {
    return null
  }
}
