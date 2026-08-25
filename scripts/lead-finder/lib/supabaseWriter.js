// Optional sink: if SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set, upsert
// leads into the `leads` table (see ../../supabase/lead_finder_schema.sql).
// Uses the service role key because this runs server-side/offline, never in
// a browser — do not reuse this key in client code.
export async function writeToSupabase(leads) {
  const url = process.env.SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceKey) {
    return { written: false, reason: 'SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not set — CSV only.' }
  }

  const { createClient } = await import('@supabase/supabase-js')
  const supabase = createClient(url, serviceKey)

  const rows = leads.map((l) => ({
    company: l.company,
    domain: l.domain,
    first_name: l.firstName,
    last_name: l.lastName,
    position: l.position,
    email: l.email,
    linkedin_url: l.linkedin || null,
    confidence: l.confidence,
    source_segment: l.sourceSegment,
    source_query: l.sourceQuery,
  }))

  const { error, count } = await supabase
    .from('leads')
    .upsert(rows, { onConflict: 'email', count: 'exact' })

  if (error) return { written: false, reason: error.message }
  return { written: true, count: count ?? rows.length }
}
