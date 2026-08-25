import { fetchJson } from './http.js'

// Enrichment step: Hunter.io Domain Search. Given a company domain, returns
// verified professional contacts (name, title, email, confidence score)
// that Hunter has already cleared for B2B outreach use — this is the piece
// that keeps the pipeline off raw scraping.
export async function hunterDomainSearch({ apiKey, domain, titles = [], limit = 3 }) {
  const url = new URL('https://api.hunter.io/v2/domain-search')
  url.searchParams.set('domain', domain)
  url.searchParams.set('api_key', apiKey)
  url.searchParams.set('limit', String(limit))

  let data
  try {
    data = await fetchJson(url)
  } catch (err) {
    console.warn(`  ! Hunter lookup failed for ${domain}: ${err.message}`)
    return []
  }

  const emails = data.data?.emails ?? []
  const company = data.data?.organization || domain

  const matchesTitle = (position) =>
    !titles.length || titles.some((t) => (position || '').toLowerCase().includes(t.toLowerCase()))

  const ranked = emails.filter((e) => matchesTitle(e.position))
  const chosen = (ranked.length ? ranked : emails).slice(0, limit)

  return chosen.map((e) => ({
    company,
    domain,
    firstName: e.first_name || '',
    lastName: e.last_name || '',
    position: e.position || '',
    email: e.value,
    linkedin: e.linkedin || '',
    confidence: e.confidence ?? null,
  }))
}
