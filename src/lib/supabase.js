const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

// Supabase is optional. When the package is not installed, export a safe demo fallback
// so the app can run in localStorage/demo mode instead of crashing during import.
export const supabase = null
export const hasSupabase = false
