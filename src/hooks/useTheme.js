import { useState, useEffect } from 'react'
import { storageGet, storageSet, STORAGE_KEYS } from '../utils/helpers'

export function useTheme() {
  const [isDark, setIsDark] = useState(() => {
    const stored = storageGet(STORAGE_KEYS.THEME, null)
    if (stored !== null) return stored === 'dark'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    const root = document.documentElement
    if (isDark) {
      root.classList.add('dark')
      storageSet(STORAGE_KEYS.THEME, 'dark')
    } else {
      root.classList.remove('dark')
      storageSet(STORAGE_KEYS.THEME, 'light')
    }
  }, [isDark])

  const toggleTheme = () => setIsDark(prev => !prev)

  return { isDark, toggleTheme }
}
