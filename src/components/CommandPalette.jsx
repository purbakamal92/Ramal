import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  FiSearch, FiGrid, FiSend, FiCalendar, FiTrendingUp,
  FiBarChart2, FiStar, FiSearch as FiSEO, FiYoutube,
  FiZap, FiVideo, FiScissors, FiFilm, FiShare2, FiLink,
  FiDollarSign, FiSettings, FiCpu, FiArrowRight, FiCommand,
  FiCornerDownLeft, FiX, FiMessageSquare, FiTarget, FiUsers,
} from 'react-icons/fi'

const ALL_ITEMS = [
  // Pages
  { id: 'dashboard',   label: 'Dashboard',          desc: 'Home overview',                  icon: FiGrid,       path: '/',               group: 'Navigate' },
  { id: 'create',      label: 'Create Post',         desc: 'Write and publish new content',  icon: FiSend,       path: '/create',          group: 'Navigate' },
  { id: 'planner',     label: 'Planner',             desc: 'Schedule your content calendar', icon: FiCalendar,   path: '/planner',         group: 'Navigate' },
  { id: 'analytics',   label: 'Analytics',           desc: 'Track post performance',         icon: FiBarChart2,  path: '/analytics',       group: 'Navigate' },
  { id: 'creator',     label: 'Creator Studio',      desc: '6-step content pipeline',        icon: FiCpu,        path: '/creator-studio',  group: 'Navigate' },
  { id: 'viral',       label: 'Viral Booster',       desc: 'Boost reach and trends',         icon: FiYoutube,    path: '/viral',           group: 'Navigate' },
  { id: 'content',     label: 'AI Content',          desc: 'AI-generated captions & copy',   icon: FiZap,        path: '/content',         group: 'Navigate' },
  { id: 'scripts',     label: 'Video Scripts',       desc: 'Generate video scripts',         icon: FiVideo,      path: '/scripts',         group: 'Navigate' },
  { id: 'editing',     label: 'Video Editing',       desc: 'Edit and export videos',         icon: FiScissors,   path: '/video-editing',   group: 'Navigate' },
  { id: 'editor',      label: 'Pro Editor',          desc: 'Full-screen canvas editor',      icon: FiFilm,       path: '/editor',          group: 'Navigate' },
  { id: 'seo',         label: 'SEO Tools',           desc: 'Keyword research & scoring',     icon: FiSEO,        path: '/seo',             group: 'Navigate' },
  { id: 'branding',    label: 'Branding Studio',     desc: 'Slogans, logos & ad copy',       icon: FiStar,       path: '/branding',        group: 'Navigate' },
  { id: 'social',      label: 'Social Accounts',     desc: 'Connect your platforms',         icon: FiShare2,     path: '/social',          group: 'Navigate' },
  { id: 'linkinbio',    label: 'Link in Bio',         desc: 'Personal link page builder',     icon: FiLink,           path: '/link-in-bio',    group: 'Navigate' },
  { id: 'inbox',        label: 'Social Inbox',        desc: 'Unified DMs, comments & mentions', icon: FiMessageSquare, path: '/inbox',          group: 'Navigate' },
  { id: 'competitors',  label: 'Competitor Analysis', desc: 'Track and benchmark competitors',  icon: FiTarget,        path: '/competitors',    group: 'Navigate' },
  { id: 'team',         label: 'Team Workspace',      desc: 'Manage team members & roles',      icon: FiUsers,         path: '/team',           group: 'Navigate' },
  { id: 'pricing',      label: 'Pricing Plans',       desc: 'Upgrade your plan',              icon: FiDollarSign, path: '/pricing',         group: 'Navigate' },
  { id: 'settings',     label: 'Settings',            desc: 'Profile and preferences',        icon: FiSettings,   path: '/settings',        group: 'Navigate' },
  // Quick actions
  { id: 'qa-post',     label: 'New Post',            desc: 'Start creating right now',       icon: FiSend,       path: '/create',          group: 'Quick Actions', shortcut: 'N' },
  { id: 'qa-schedule', label: 'Schedule Content',    desc: 'Open the Planner',               icon: FiCalendar,   path: '/planner',         group: 'Quick Actions', shortcut: 'P' },
  { id: 'qa-stats',    label: 'View Analytics',      desc: 'See post performance',           icon: FiTrendingUp, path: '/analytics',       group: 'Quick Actions', shortcut: 'A' },
  { id: 'qa-connect',  label: 'Connect Accounts',    desc: 'Link your social profiles',      icon: FiShare2,     path: '/social',          group: 'Quick Actions' },
]

const SHORTCUTS = [
  { keys: ['⌘', 'K'],    desc: 'Open command palette' },
  { keys: ['N'],          desc: 'New post' },
  { keys: ['P'],          desc: 'Open Planner' },
  { keys: ['A'],          desc: 'Open Analytics' },
  { keys: ['?'],          desc: 'Show keyboard shortcuts' },
  { keys: ['Esc'],        desc: 'Close any overlay' },
  { keys: ['↑', '↓'],    desc: 'Navigate results' },
  { keys: ['↵'],          desc: 'Select result' },
]

function fuzzy(item, q) {
  const s = (item.label + ' ' + item.desc + ' ' + item.group).toLowerCase()
  return q.split('').every(c => s.includes(c))
}

export default function CommandPalette() {
  const [open, setOpen]         = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [query, setQuery]       = useState('')
  const [cursor, setCursor]     = useState(0)
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const listRef  = useRef(null)

  const inInput = () => {
    const t = document.activeElement?.tagName
    return t === 'INPUT' || t === 'TEXTAREA' || document.activeElement?.isContentEditable
  }

  const openPalette = useCallback(() => {
    setOpen(true)
    setQuery('')
    setCursor(0)
  }, [])

  const close = useCallback(() => {
    setOpen(false)
    setShowShortcuts(false)
  }, [])

  // Global keyboard handler
  useEffect(() => {
    function handler(e) {
      // Cmd/Ctrl + K
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen(p => {
          if (p) return false
          setQuery('')
          setCursor(0)
          return true
        })
        return
      }
      if (e.key === 'Escape') {
        close()
        return
      }
      // Single-key shortcuts — skip if user is typing in input
      if (inInput()) return
      if (e.key === '?') {
        e.preventDefault()
        setShowShortcuts(p => !p)
        return
      }
      if (!open) {
        if (e.key === 'n' || e.key === 'N') { e.preventDefault(); navigate('/create') }
        if (e.key === 'p' || e.key === 'P') { e.preventDefault(); navigate('/planner') }
        if (e.key === 'a' || e.key === 'A') { e.preventDefault(); navigate('/analytics') }
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, close, navigate])

  // Focus input when opening
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 60)
  }, [open])

  const filtered = query.trim()
    ? ALL_ITEMS.filter(i => fuzzy(i, query.toLowerCase()))
    : ALL_ITEMS.filter(i => i.group === 'Quick Actions')

  // Keyboard nav inside palette
  useEffect(() => {
    if (!open) return
    function handler(e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setCursor(c => Math.min(c + 1, filtered.length - 1)) }
      if (e.key === 'ArrowUp')   { e.preventDefault(); setCursor(c => Math.max(c - 1, 0)) }
      if (e.key === 'Enter' && filtered[cursor]) {
        navigate(filtered[cursor].path)
        close()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, cursor, filtered, navigate, close])

  // Reset cursor when filtered list changes
  useEffect(() => { setCursor(0) }, [query])

  // Scroll active item into view
  useEffect(() => {
    const el = listRef.current?.children[cursor]
    el?.scrollIntoView({ block: 'nearest' })
  }, [cursor])

  function select(path) {
    navigate(path)
    close()
  }

  // Group filtered items
  const groups = filtered.reduce((acc, item) => {
    if (!acc[item.group]) acc[item.group] = []
    acc[item.group].push(item)
    return acc
  }, {})

  return (
    <>
      {/* Command Palette */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] bg-black/60 backdrop-blur-sm px-4"
            onClick={close}
          >
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 340, damping: 26 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-xl bg-gray-900 border border-gray-700/60 rounded-2xl shadow-2xl overflow-hidden"
            >
              {/* Search input */}
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-700/60">
                <FiSearch className="text-gray-400 shrink-0" size={18} />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search pages, actions..."
                  className="flex-1 bg-transparent text-white text-sm placeholder-gray-500 focus:outline-none"
                />
                {query && (
                  <button onClick={() => setQuery('')} className="text-gray-500 hover:text-gray-300">
                    <FiX size={14} />
                  </button>
                )}
                <kbd className="hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 bg-gray-800 border border-gray-700 rounded text-[10px] text-gray-500">
                  Esc
                </kbd>
              </div>

              {/* Results */}
              <div ref={listRef} className="max-h-80 overflow-y-auto py-2">
                {filtered.length === 0 && (
                  <p className="text-center text-gray-500 text-sm py-10">No results for "{query}"</p>
                )}
                {Object.entries(groups).map(([group, items]) => (
                  <div key={group}>
                    {!query.trim() && (
                      <p className="px-4 py-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">{group}</p>
                    )}
                    {items.map((item, idx) => {
                      const globalIdx = filtered.indexOf(item)
                      const active = globalIdx === cursor
                      return (
                        <button
                          key={item.id}
                          onClick={() => select(item.path)}
                          onMouseEnter={() => setCursor(globalIdx)}
                          className={`w-full flex items-center gap-3 px-4 py-2.5 transition-colors text-left ${
                            active ? 'bg-violet-600/20 border-l-2 border-violet-500' : 'border-l-2 border-transparent hover:bg-gray-800/60'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            active ? 'bg-violet-600' : 'bg-gray-800'
                          }`}>
                            <item.icon size={15} className={active ? 'text-white' : 'text-gray-400'} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-medium ${active ? 'text-white' : 'text-gray-200'}`}>{item.label}</p>
                            <p className="text-xs text-gray-500 truncate">{item.desc}</p>
                          </div>
                          {item.shortcut && (
                            <kbd className="shrink-0 px-1.5 py-0.5 bg-gray-800 border border-gray-700 rounded text-[10px] text-gray-500">
                              {item.shortcut}
                            </kbd>
                          )}
                          {active && <FiCornerDownLeft size={13} className="text-gray-500 shrink-0" />}
                        </button>
                      )
                    })}
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between px-4 py-2 border-t border-gray-700/60 bg-gray-900/50">
                <div className="flex items-center gap-3 text-[10px] text-gray-600">
                  <span className="flex items-center gap-1"><kbd className="px-1 bg-gray-800 border border-gray-700 rounded">↑↓</kbd> navigate</span>
                  <span className="flex items-center gap-1"><kbd className="px-1 bg-gray-800 border border-gray-700 rounded">↵</kbd> select</span>
                  <span className="flex items-center gap-1"><kbd className="px-1 bg-gray-800 border border-gray-700 rounded">?</kbd> shortcuts</span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-gray-600">
                  <FiCommand size={10} />
                  <span>Ramal</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Keyboard shortcuts overlay */}
      <AnimatePresence>
        {showShortcuts && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
            onClick={() => setShowShortcuts(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={e => e.stopPropagation()}
              className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-sm shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-white font-semibold">Keyboard Shortcuts</h3>
                <button onClick={() => setShowShortcuts(false)} className="text-gray-500 hover:text-white transition-colors">
                  <FiX size={16} />
                </button>
              </div>
              <div className="space-y-2">
                {SHORTCUTS.map(({ keys, desc }) => (
                  <div key={desc} className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">{desc}</span>
                    <div className="flex items-center gap-1">
                      {keys.map(k => (
                        <kbd key={k} className="px-2 py-0.5 bg-gray-800 border border-gray-700 rounded text-xs text-gray-300 font-mono">
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-600 mt-4 text-center">Press ? to toggle this overlay</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
