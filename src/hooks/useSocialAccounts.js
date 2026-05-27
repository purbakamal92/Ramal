import { useState, useEffect } from 'react'
import { PLATFORMS } from '../data/socialPlatforms'
import { STORAGE_KEYS, storageGet, storageSet } from '../utils/helpers'

export function useSocialAccounts() {
  const [accounts, setAccounts] = useState(() =>
    storageGet(STORAGE_KEYS.SOCIAL_ACCOUNTS, {})
  )

  useEffect(() => {
    storageSet(STORAGE_KEYS.SOCIAL_ACCOUNTS, accounts)
  }, [accounts])

  const save = (id, val) => {
    const trimmed = typeof val === 'string' ? val.trim() : ''
    if (!trimmed) return
    setAccounts(prev => ({ ...prev, [id]: trimmed }))
  }

  const remove = (id) =>
    setAccounts(prev => {
      const next = { ...prev }
      delete next[id]
      return next
    })

  const connected = PLATFORMS.filter(p => accounts[p.id]?.length > 0)
  const isConnected = (id) => Boolean(accounts[id]?.length > 0)

  return { accounts, save, remove, connected, isConnected }
}
