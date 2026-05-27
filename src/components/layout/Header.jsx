import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiSun, FiMoon, FiBell, FiSearch, FiSettings, FiUser, FiLogOut, FiX } from 'react-icons/fi'
import { storageGet, STORAGE_KEYS } from '../../utils/helpers'

function getInitials(name) {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  return parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : parts[0].slice(0, 2).toUpperCase()
}

const SAMPLE_NOTIFICATIONS = [
  { id: 1, icon: '🚀', title: 'Post went viral!',       desc: 'Your latest reel hit 10K views',      time: '2m ago',  unread: true },
  { id: 2, icon: '💡', title: 'AI tip ready',           desc: 'New content ideas generated for you', time: '1h ago',  unread: true },
  { id: 3, icon: '📅', title: 'Scheduled post live',    desc: '"Morning Routine" is now published',  time: '3h ago',  unread: false },
  { id: 4, icon: '📊', title: 'Weekly report ready',    desc: 'Your analytics for this week',        time: '1d ago',  unread: false },
]

export default function Header({ isDark, toggleTheme, title = 'Dashboard' }) {
  const [showNotifs, setShowNotifs]           = useState(false)
  const [showProfile, setShowProfile]         = useState(false)
  const [notifications, setNotifications]     = useState(SAMPLE_NOTIFICATIONS)
  const [profile, setProfile]                 = useState(() => storageGet(STORAGE_KEYS.USER_PROFILE, {}))

  const notifsRef  = useRef(null)
  const profileRef = useRef(null)

  useEffect(() => {
    const refresh = () => setProfile(storageGet(STORAGE_KEYS.USER_PROFILE, {}))
    window.addEventListener('ramal:profile', refresh)
    return () => window.removeEventListener('ramal:profile', refresh)
  }, [])

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClick(e) {
      if (notifsRef.current  && !notifsRef.current.contains(e.target))  setShowNotifs(false)
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const unreadCount = notifications.filter(n => n.unread).length
  const displayName = profile.name || profile.username || 'Creator'
  const initials    = getInitials(profile.name || profile.username || '')
  const email       = profile.email || ''

  function markAllRead() {
    setNotifications(ns => ns.map(n => ({ ...n, unread: false })))
  }

  return (
    <header className="flex items-center justify-between px-6 py-3.5 border-b border-gray-200 dark:border-gray-800 bg-white/90 dark:bg-gray-950/90 backdrop-blur-sm sticky top-0 z-30">

      {/* Left — title */}
      <div>
        <h1 className="text-lg font-bold text-gray-900 dark:text-white leading-tight">{title}</h1>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Right — actions */}
      <div className="flex items-center gap-2">

        {/* Search / Cmd+K trigger */}
        <button
          onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true }))}
          className="hidden md:flex items-center gap-2 w-48 pl-3 pr-2 py-2 text-sm bg-gray-100 dark:bg-gray-800 border border-transparent hover:border-violet-400/50 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-all"
        >
          <FiSearch size={13} />
          <span className="flex-1 text-left text-xs">Search or jump to…</span>
          <kbd className="flex items-center gap-0.5 px-1.5 py-0.5 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded text-[10px] text-gray-400 font-mono">⌘K</kbd>
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifsRef}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { setShowNotifs(p => !p); setShowProfile(false) }}
            className="relative w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-violet-500 transition-colors"
          >
            <FiBell size={16} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-violet-500 rounded-full ring-2 ring-white dark:ring-gray-950" />
            )}
          </motion.button>

          <AnimatePresence>
            {showNotifs && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-12 w-80 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-2xl overflow-hidden z-50"
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-gray-900 dark:text-white">Notifications</p>
                    {unreadCount > 0 && (
                      <span className="text-xs px-1.5 py-0.5 bg-violet-500 text-white rounded-full font-bold">{unreadCount}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button onClick={markAllRead} className="text-xs text-violet-500 hover:text-violet-700 font-medium">
                        Mark all read
                      </button>
                    )}
                    <button onClick={() => setShowNotifs(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                      <FiX size={14} />
                    </button>
                  </div>
                </div>
                <div className="divide-y divide-gray-100 dark:divide-gray-800 max-h-80 overflow-y-auto">
                  {notifications.map(n => (
                    <div key={n.id} className={`flex items-start gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${n.unread ? 'bg-violet-50/40 dark:bg-violet-900/10' : ''}`}>
                      <span className="text-xl shrink-0 mt-0.5">{n.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-semibold ${n.unread ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>{n.title}</p>
                        <p className="text-xs text-gray-500 mt-0.5 truncate">{n.desc}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[11px] text-gray-400">{n.time}</span>
                        {n.unread && <div className="w-1.5 h-1.5 bg-violet-500 rounded-full" />}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Theme toggle */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleTheme}
          className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-violet-500 transition-colors"
        >
          {isDark ? <FiSun size={16} /> : <FiMoon size={16} />}
        </motion.button>

        {/* Avatar + Profile dropdown */}
        <div className="relative" ref={profileRef}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { setShowProfile(p => !p); setShowNotifs(false) }}
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold cursor-pointer shadow-lg shadow-violet-500/30 select-none"
            title={displayName}
          >
            {initials !== '?' ? initials : <FiUser size={15} />}
          </motion.button>

          <AnimatePresence>
            {showProfile && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-12 w-56 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-2xl overflow-hidden z-50"
              >
                {/* User info */}
                <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                  <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{displayName}</p>
                  {email && <p className="text-xs text-gray-400 truncate mt-0.5">{email}</p>}
                  <span className="inline-block mt-1.5 text-xs px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 font-semibold">
                    {profile.plan || 'Free Plan'}
                  </span>
                </div>
                {/* Actions */}
                <div className="py-1.5">
                  <Link to="/settings" onClick={() => setShowProfile(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <FiSettings size={15} className="text-gray-400" />
                    Settings
                  </Link>
                  <button
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors">
                    <FiLogOut size={15} />
                    Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </header>
  )
}
