#!/usr/bin/env node
// Lead finder: Google CSE (discovery) -> Hunter.io (enrichment) -> CSV
// (+ optional Supabase). No search-engine or social-site scraping — see
// README.md in this folder for setup and compliance notes.
//
// Usage:
//   npm run leads:find                       # uses ./leads.config.json
//   npm run leads:find -- path/to/other.json  # custom config path

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

import { sleep } from './lib/http.js'
import { googleSearch, extractDomain } from './lib/googleSearch.js'
import { hunterDomainSearch } from './lib/hunter.js'
import { leadsToCsv } from './lib/csv.js'
import { writeToSupabase } from './lib/supabaseWriter.js'

const here = (p) => fileURLToPath(new URL(p, import.meta.url))

try {
  process.loadEnvFile(here('.env'))
} catch {
  // .env is optional — fall back to whatever is already in the environment.
}

const REQUIRED_ENV = ['GOOGLE_CSE_API_KEY', 'GOOGLE_CSE_CX', 'HUNTER_API_KEY']

async function loadConfig() {
  const configPath = process.argv[2] ? path.resolve(process.argv[2]) : here('leads.config.json')
  try {
    return JSON.parse(await readFile(configPath, 'utf8'))
  } catch (err) {
    if (err.code === 'ENOENT') {
      console.error(
        `Config not found at ${configPath}.\n` +
          `Copy leads.config.example.json to leads.config.json (or pass a path) and edit it first.`,
      )
      process.exit(1)
    }
    throw err
  }
}

function checkEnv() {
  const missing = REQUIRED_ENV.filter((k) => !process.env[k])
  if (missing.length) {
    console.error(
      `Missing required environment variable(s): ${missing.join(', ')}\n` +
        `Copy .env.example to .env in this folder and fill them in.`,
    )
    process.exit(1)
  }
}

async function run() {
  checkEnv()
  const config = await loadConfig()
  const {
    geography = '',
    resultsPerQuery = 10,
    maxDomainsPerQuery = 8,
    maxContactsPerDomain = 3,
    requestDelayMs = 400,
    excludeDomains = [],
    segments = [],
  } = config

  const excluded = new Set(excludeDomains.map((d) => d.toLowerCase()))
  const seenDomains = new Set()
  const seenEmails = new Set()
  const leads = []

  console.log(
    'Lead Finder — discovery via Google CSE, enrichment via Hunter.io.\n' +
      'Only use the results for B2B outreach that honors CAN-SPAM / GDPR ' +
      '(unsubscribe link, right to erasure). See README.md.\n',
  )

  for (const segment of segments) {
    for (const keyword of segment.keywords ?? []) {
      const query = [keyword, geography].filter(Boolean).join(' ')
      console.log(`\n[${segment.name}] searching: "${query}"`)

      let links
      try {
        links = await googleSearch({
          apiKey: process.env.GOOGLE_CSE_API_KEY,
          cx: process.env.GOOGLE_CSE_CX,
          query,
          num: resultsPerQuery,
        })
      } catch (err) {
        console.warn(`  ! Google search failed: ${err.message}`)
        continue
      }
      await sleep(requestDelayMs)

      const domains = []
      for (const link of links) {
        const domain = extractDomain(link)
        if (!domain || excluded.has(domain) || seenDomains.has(domain)) continue
        seenDomains.add(domain)
        domains.push(domain)
        if (domains.length >= maxDomainsPerQuery) break
      }
      console.log(`  found ${domains.length} new candidate domain(s)`)

      for (const domain of domains) {
        const contacts = await hunterDomainSearch({
          apiKey: process.env.HUNTER_API_KEY,
          domain,
          titles: segment.titles,
          limit: maxContactsPerDomain,
        })
        await sleep(requestDelayMs)

        for (const contact of contacts) {
          if (!contact.email || seenEmails.has(contact.email)) continue
          seenEmails.add(contact.email)
          leads.push({
            ...contact,
            sourceSegment: segment.name,
            sourceQuery: query,
            foundAt: new Date().toISOString(),
          })
        }
        if (contacts.length) console.log(`    ${domain}: ${contacts.length} contact(s)`)
      }
    }
  }

  console.log(`\nTotal unique leads: ${leads.length}`)

  const outDir = here('output')
  await mkdir(outDir, { recursive: true })
  const outFile = path.join(outDir, `leads-${new Date().toISOString().replace(/[:.]/g, '-')}.csv`)
  await writeFile(outFile, leadsToCsv(leads), 'utf8')
  console.log(`Wrote CSV: ${outFile}`)

  const dbResult = await writeToSupabase(leads)
  if (dbResult.written) {
    console.log(`Upserted ${dbResult.count} row(s) into Supabase \`leads\` table.`)
  } else {
    console.log(`Supabase write skipped: ${dbResult.reason}`)
  }
}

run().catch((err) => {
  console.error('Lead finder failed:', err)
  process.exit(1)
})
