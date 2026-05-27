// ─── Storage Keys ────────────────────────────────────────────────────────────
// Centralized to prevent key drift across files
export const STORAGE_KEYS = {
  THEME:           'ramal_theme',
  SOCIAL_ACCOUNTS: 'ramal_social_accounts',
  PLANNER_POSTS:   'ramal_planner_posts',
  PUBLISHED_POSTS: 'ramal_published_posts',
  VIDEO_ORDERS:    'ramal_video_orders',
  EDITOR_PROJECT:  'ramal_editor_v2',
  USER_PROFILE:    'ramal_user_profile',
}

// ─── Safe localStorage helpers ──────────────────────────────────────────────
export function storageGet(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function storageSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function storageRemove(key) {
  try { localStorage.removeItem(key) } catch { /* noop */ }
}

// ─── String / number utilities ───────────────────────────────────────────────
export function copyToClipboard(text) {
  return navigator.clipboard.writeText(text)
}

export function getStatusColor(status) {
  const colors = {
    published: 'text-green-400 bg-green-400/10',
    scheduled: 'text-blue-400 bg-blue-400/10',
    draft:     'text-yellow-400 bg-yellow-400/10',
    failed:    'text-red-400 bg-red-400/10',
  }
  return colors[status] || 'text-gray-400 bg-gray-400/10'
}

// ─── ID generation ───────────────────────────────────────────────────────────
// crypto.randomUUID() is preferred where available
export function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
}

// ─── Async utilities ─────────────────────────────────────────────────────────
export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))

// Fetch with timeout and abort support
export async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController()
  const id = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, { ...options, signal: controller.signal })
    clearTimeout(id)
    return res
  } catch (err) {
    clearTimeout(id)
    if (err.name === 'AbortError') throw new Error('Request timed out', { cause: err })
    throw err
  }
}

// ─── Validation helpers ───────────────────────────────────────────────────────
export function isValidUrl(str) {
  try { new URL(str); return true } catch { return false }
}

export function isValidHandle(str) {
  return /^@?[\w.]{1,30}$/.test(str.trim())
}

export function sanitizeText(str, maxLen = 5000) {
  if (typeof str !== 'string') return ''
  return str.trim().slice(0, maxLen)
}

// ─── Date utilities ───────────────────────────────────────────────────────────
// Returns ISO week starting Monday regardless of locale
export function getWeekDates(referenceDate = new Date()) {
  const d = new Date(referenceDate)
  const day = d.getDay() // 0=Sun … 6=Sat
  const diffToMonday = (day === 0 ? -6 : 1 - day)
  const monday = new Date(d)
  monday.setDate(d.getDate() + diffToMonday)
  monday.setHours(0, 0, 0, 0)
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + i)
    return date
  })
}

export function formatDate(date) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  }).format(new Date(date))
}

export function formatTime(date) {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric', minute: '2-digit', hour12: true,
  }).format(new Date(date))
}
