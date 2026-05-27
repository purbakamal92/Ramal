import { createContext, useContext, useEffect, useState } from 'react'
import { supabase, hasSupabase } from '../lib/supabase'
import { storageGet, storageSet, STORAGE_KEYS } from '../utils/helpers'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!hasSupabase) {
      // Demo mode: treat a saved profile with an email as "logged in"
      const profile = storageGet(STORAGE_KEYS.USER_PROFILE, {})
      if (profile.email) {
        setUser({ id: 'local', email: profile.email, user_metadata: { full_name: profile.name } })
      }
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  async function signIn(email, password) {
    if (!hasSupabase) {
      // Demo mode: store email and treat as logged in
      const profile = storageGet(STORAGE_KEYS.USER_PROFILE, {})
      storageSet(STORAGE_KEYS.USER_PROFILE, { ...profile, email })
      setUser({ id: 'local', email, user_metadata: { full_name: profile.name } })
      return
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }

  async function signUp(email, password, name) {
    if (!hasSupabase) {
      storageSet(STORAGE_KEYS.USER_PROFILE, { name, email })
      setUser({ id: 'local', email, user_metadata: { full_name: name } })
      return
    }
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    })
    if (error) throw error
  }

  async function signInWithGoogle() {
    if (!hasSupabase) throw new Error('Google sign-in requires Supabase to be configured.')
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/` },
    })
    if (error) throw error
  }

  async function signOut() {
    if (!hasSupabase) {
      setUser(null)
      setSession(null)
      return
    }
    await supabase.auth.signOut()
  }

  async function resetPassword(email) {
    if (!hasSupabase) throw new Error('Password reset requires Supabase to be configured.')
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    if (error) throw error
  }

  return (
    <AuthContext.Provider value={{
      user, session, loading,
      signIn, signUp, signInWithGoogle, signOut, resetPassword,
      hasSupabase,
      isAuthenticated: Boolean(user),
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
