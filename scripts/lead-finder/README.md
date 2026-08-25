# Lead Finder

Finds potential B2B leads for Ramal by searching for a target segment
(e.g. "boutique fitness studios") and enriching the matching companies with
verified contact info.

**How it works** — and why it's built this way instead of scraping Google or
LinkedIn directly:

1. **Discovery**: [Google Programmable Search](https://programmablesearchengine.google.com/)
   (Custom Search JSON API) returns search results for your keywords. This
   is an official API with a quota, not scraped HTML — it won't get you
   blocked and it's within Google's terms.
2. **Enrichment**: [Hunter.io](https://hunter.io/) Domain Search turns a
   company domain into verified professional contacts (name, title, email,
   confidence score). Hunter sources and vets this data for exactly this
   use case (B2B outreach), so you're not scraping personal data yourself.
3. **Output**: every run writes a CSV to `output/`. If you set
   `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`, it also upserts into a
   `leads` table (schema: `../../supabase/lead_finder_schema.sql`), deduped
   by email.

No raw scraping of Google, LinkedIn, or any social platform's HTML is done
anywhere in this pipeline.

## Setup

```bash
cd scripts/lead-finder
cp .env.example .env            # fill in your API keys
cp leads.config.example.json leads.config.json   # edit your target segments
```

You need:
- A Google Custom Search API key + Search Engine ID (`GOOGLE_CSE_API_KEY`,
  `GOOGLE_CSE_CX`) — free tier is 100 queries/day.
- A Hunter.io API key (`HUNTER_API_KEY`) — free tier is 25 lookups/month.
- (Optional) Supabase project URL + **service role** key, if you want
  results in your database. Run `supabase/lead_finder_schema.sql` once
  first. Never put the service role key in client/browser code — it's only
  used here, server-side.

## Run

```bash
npm run leads:find
# or point at a different config file:
npm run leads:find -- path/to/other-config.json
```

## Configuring target segments

Edit `leads.config.json`:

- `segments[].keywords` — search phrases used for discovery (combined with
  `geography`).
- `segments[].titles` — job titles to prioritize when Hunter returns
  multiple contacts per company (e.g. `"owner"`, `"founder"`).
- `excludeDomains` — skips result domains that are social platforms/
  aggregators rather than a company's own site (already pre-filled with the
  common ones).
- `maxDomainsPerQuery` / `maxContactsPerDomain` — caps API usage per run.
- `requestDelayMs` — pause between API calls; raise it if you're hitting
  rate limits.

## Compliance — read before sending anything to these leads

This script only *finds and enriches* contacts. If you use the output for
outreach:

- **CAN-SPAM** (US): include your physical address and a working unsubscribe
  link in every email; honor opt-outs promptly.
- **GDPR** (EU contacts): B2B outreach can rely on "legitimate interest" in
  many cases, but you still need an easy opt-out and must delete data on
  request. Don't run this against EU-focused segments without checking your
  own compliance posture first.
- Keep a suppression list of anyone who unsubscribes or bounces, and don't
  re-import them on a later run (the CSV/DB dedupe here is by email, so
  removing a row from `leads` and adding it to a suppression list works).
- Respect Google's and Hunter's own rate limits and terms of service — don't
  bypass the quotas built into this script.
