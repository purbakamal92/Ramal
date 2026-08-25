const HEADERS = [
  'company',
  'domain',
  'firstName',
  'lastName',
  'position',
  'email',
  'linkedin',
  'confidence',
  'sourceSegment',
  'sourceQuery',
  'foundAt',
]

function escapeCell(value) {
  const s = String(value ?? '')
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function leadsToCsv(leads) {
  const lines = [HEADERS.join(',')]
  for (const lead of leads) {
    lines.push(HEADERS.map((h) => escapeCell(lead[h])).join(','))
  }
  return lines.join('\n')
}
