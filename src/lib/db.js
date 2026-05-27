/**
 * Data layer — reads/writes Supabase when configured, falls back to localStorage.
 * All functions are async and return the same shape either way.
 */
import { supabase, hasSupabase } from './supabase'
import { storageGet, storageSet, STORAGE_KEYS } from '../utils/helpers'

// ─── Published posts ───────────────────────────────────────────────────────

export async function getPublishedPosts(userId) {
  if (!hasSupabase || !userId) return storageGet(STORAGE_KEYS.PUBLISHED_POSTS, [])
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'published')
    .order('published_at', { ascending: false })
  if (error) return storageGet(STORAGE_KEYS.PUBLISHED_POSTS, [])
  return data
}

export async function savePost(post, userId) {
  if (!hasSupabase || !userId) {
    const existing = storageGet(STORAGE_KEYS.PUBLISHED_POSTS, [])
    storageSet(STORAGE_KEYS.PUBLISHED_POSTS, [post, ...existing])
    return post
  }
  const { data, error } = await supabase
    .from('posts')
    .insert({ ...post, user_id: userId })
    .select()
    .single()
  if (error) throw error
  return data
}

// ─── User profile ──────────────────────────────────────────────────────────

export async function getProfile(userId) {
  if (!hasSupabase || !userId) return storageGet(STORAGE_KEYS.USER_PROFILE, {})
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  if (error) return storageGet(STORAGE_KEYS.USER_PROFILE, {})
  // keep localStorage in sync for components that read it directly
  storageSet(STORAGE_KEYS.USER_PROFILE, data)
  return data
}

export async function saveProfile(profile, userId) {
  // always persist locally so Sidebar/Header pick it up immediately
  storageSet(STORAGE_KEYS.USER_PROFILE, profile)
  window.dispatchEvent(new CustomEvent('ramal:profile'))
  if (!hasSupabase || !userId) return
  const { error } = await supabase
    .from('profiles')
    .upsert({ id: userId, ...profile, updated_at: new Date().toISOString() })
  if (error) throw error
}

// ─── Planner posts ─────────────────────────────────────────────────────────

export async function getPlannerPosts(userId) {
  if (!hasSupabase || !userId) return storageGet(STORAGE_KEYS.PLANNER_POSTS, [])
  const { data, error } = await supabase
    .from('planner_posts')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: true })
  if (error) return storageGet(STORAGE_KEYS.PLANNER_POSTS, [])
  return data
}

export async function upsertPlannerPost(post, userId) {
  if (!hasSupabase || !userId) {
    const all = storageGet(STORAGE_KEYS.PLANNER_POSTS, [])
    const idx = all.findIndex(p => p.id === post.id)
    if (idx >= 0) all[idx] = post; else all.push(post)
    storageSet(STORAGE_KEYS.PLANNER_POSTS, all)
    return post
  }
  const { data, error } = await supabase
    .from('planner_posts')
    .upsert({ ...post, user_id: userId })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deletePlannerPost(postId, userId) {
  if (!hasSupabase || !userId) {
    const all = storageGet(STORAGE_KEYS.PLANNER_POSTS, [])
    storageSet(STORAGE_KEYS.PLANNER_POSTS, all.filter(p => p.id !== postId))
    return
  }
  const { error } = await supabase
    .from('planner_posts')
    .delete()
    .eq('id', postId)
    .eq('user_id', userId)
  if (error) throw error
}

// ─── Social accounts ───────────────────────────────────────────────────────

export async function getSocialAccounts(userId) {
  if (!hasSupabase || !userId) return storageGet(STORAGE_KEYS.SOCIAL_ACCOUNTS, {})
  const { data, error } = await supabase
    .from('social_accounts')
    .select('platform, handle')
    .eq('user_id', userId)
  if (error) return storageGet(STORAGE_KEYS.SOCIAL_ACCOUNTS, {})
  return data.reduce((acc, row) => ({ ...acc, [row.platform]: row.handle }), {})
}

export async function saveSocialAccount(platform, handle, userId) {
  if (!hasSupabase || !userId) return
  await supabase
    .from('social_accounts')
    .upsert({ user_id: userId, platform, handle })
}

export async function removeSocialAccount(platform, userId) {
  if (!hasSupabase || !userId) return
  await supabase
    .from('social_accounts')
    .delete()
    .eq('user_id', userId)
    .eq('platform', platform)
}
