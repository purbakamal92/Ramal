import { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiGrid, FiZap, FiVideo, FiSearch, FiCalendar,
  FiStar, FiDollarSign, FiSettings, FiChevronLeft,
  FiChevronRight, FiTrendingUp, FiLogOut, FiYoutube,
  FiShare2, FiSend, FiScissors, FiCpu, FiFilm, FiLink,
  FiMessageSquare, FiTarget, FiUsers,
} from 'react-icons/fi'
import { storageGet, STORAGE_KEYS } from '../../utils/helpers'

const NAV_GROUPS = [
  {
    label: 'Main',
    items: [
      { path: '/',       label: 'Dashboard',   icon: FiGrid },
      { path: '/create', label: 'Create Post',  icon: FiSend, badge: 'NEW' },
    ],
  },
  {
    label: 'Create & Grow',
    items: [
      { path: '/creator-studio', label: 'Creator Studio', icon: FiCpu,      badge: 'NEW' },
      { path: '/viral',          label: 'Viral Booster',  icon: FiYoutube },
      { path: '/content',        label: 'AI Content',     icon: FiZap },
      { path: '/scripts',        label: 'Video Scripts',  icon: FiVideo },
      { path: '/video-editing',  label: 'Video Editing',  icon: FiScissors },
      { path: '/editor',         label: 'Pro Editor',     icon: FiFilm,     badge: 'NEW' },
    ],
  },
  {
    label: 'Optimize',
    items: [
      { path: '/seo',      label: 'SEO Tools', icon: FiSearch },
      { path: '/branding', label: 'Branding',  icon: FiStar },
      { path: '/planner',  label: 'Planner',   icon: FiCalendar },
      { path: '/analytics',label: 'Analytics', icon: FiTrendingUp },
    ],
  },
  {
    label: 'Engage',
    items: [
      { path: '/inbox',       label: 'Social Inbox',   icon: FiMessageSquare, badge: 'NEW' },
      { path: '/competitors', label: 'Competitors',    icon: FiTarget,        badge: 'NEW' },
      { path: '/team',        label: 'Team',           icon: FiUsers,         badge: 'NEW' },
    ],
  },
  {
    label: 'Account',
    items: [
      { path: '/social',       label: 'Social Accounts', icon: FiShare2 },
      { path: '/link-in-bio',  label: 'Link in Bio',     icon: FiLink },
    ],
  },
]

const BOTTOM_ITEMS = [
  { path: '/pricing',  label: 'Pricing',  icon: FiDollarSign },
  { path: '/settings', label: 'Settings', icon: FiSettings },
]

function getInitials(name) {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  return parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : parts[0].slice(0, 2).toUpperCase()
}

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [profile, setProfile] = useState(() => storageGet(STORAGE_KEYS.USER_PROFILE, {}))
  const location = useLocation()

  useEffect(() => {
    const refresh = () => setProfile(storageGet(STORAGE_KEYS.USER_PROFILE, {}))
    window.addEventListener('ramal:profile', refresh)
    return () => window.removeEventListener('ramal:profile', refresh)
  }, [])

  const displayName = profile.name || profile.username || 'Creator'
  const initials = getInitials(profile.name || profile.username || '')
  const planLabel = profile.plan || 'Free Plan'

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="relative flex flex-col h-full bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 shrink-0 overflow-hidden"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-200 dark:border-gray-800">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center shrink-0 shadow-lg shadow-violet-500/30">
          <FiZap className="text-white" size={18} />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.15 }}
            >
              <p className="font-bold text-gray-900 dark:text-white text-sm leading-none">Ramal</p>
              <p className="text-xs text-violet-500 mt-0.5">AI Social Platform</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-3 overflow-y-auto space-y-4 scrollbar-none">
        {NAV_GROUPS.map(group => (
          <div key={group.label}>
            <AnimatePresence>
              {!collapsed && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-[10px] font-bold text-gray-400 dark:text-gray-600 uppercase tracking-widest px-3 mb-1"
                >
                  {group.label}
                </motion.p>
              )}
            </AnimatePresence>
            <div className="space-y-0.5">
              {group.items.map(({ path, label, icon: Icon, badge }) => {
                const active = location.pathname === path
                return (
                  <NavLink key={path} to={path}>
                    <motion.div
                      whileHover={{ x: collapsed ? 0 : 2 }}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative cursor-pointer ${
                        active
                          ? 'bg-violet-500/10 text-violet-600 dark:text-violet-400'
                          : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/80 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="sidebar-active-pill"
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-violet-500 rounded-r-full"
                          transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                        />
                      )}

                      <Icon size={17} className="shrink-0" />

                      <AnimatePresence>
                        {!collapsed && (
                          <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.1 }}
                            className="text-sm font-medium whitespace-nowrap flex items-center gap-2 flex-1"
                          >
                            {label}
                            {badge && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-violet-500 text-white font-bold leading-none">
                                {badge}
                              </span>
                            )}
                          </motion.span>
                        )}
                      </AnimatePresence>

                      {/* Tooltip when collapsed */}
                      {collapsed && (
                        <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-gray-900 dark:bg-gray-700 text-white text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 shadow-xl">
                          {label}
                          {badge && <span className="ml-1.5 text-violet-300">{badge}</span>}
                        </div>
                      )}
                    </motion.div>
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom section */}
      <div className="px-3 pb-4 pt-3 border-t border-gray-200 dark:border-gray-800 space-y-0.5">
        {BOTTOM_ITEMS.map(({ path, label, icon: Icon }) => {
          const active = location.pathname === path
          return (
            <NavLink key={path} to={path}>
              <motion.div
                whileHover={{ x: collapsed ? 0 : 2 }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative cursor-pointer ${
                  active
                    ? 'bg-violet-500/10 text-violet-600 dark:text-violet-400'
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/80 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="sidebar-active-pill"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-violet-500 rounded-r-full"
                    transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                  />
                )}
                <Icon size={17} className="shrink-0" />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }}
                      className="text-sm font-medium">
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {collapsed && (
                  <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-gray-900 dark:bg-gray-700 text-white text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 shadow-xl">
                    {label}
                  </div>
                )}
              </motion.div>
            </NavLink>
          )
        })}

        {/* User card */}
        <div className={`flex items-center gap-3 px-3 py-2.5 mt-1 rounded-xl bg-gray-50 dark:bg-gray-800/60 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center shrink-0 text-white text-xs font-bold shadow">
            {initials !== '?' ? initials : <FiLogOut size={13} />}
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }}
                className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">{displayName}</p>
                <p className="text-[11px] text-violet-500 truncate">{planLabel}</p>
              </motion.div>
            )}
          </AnimatePresence>
          {!collapsed && (
            <button title="Sign out" className="text-gray-400 hover:text-red-400 transition-colors shrink-0">
              <FiLogOut size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(p => !p)}
        className="absolute -right-3 top-[72px] w-6 h-6 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-400 hover:text-violet-500 shadow-sm transition-colors z-10"
      >
        {collapsed ? <FiChevronRight size={12} /> : <FiChevronLeft size={12} />}
      </button>
    </motion.aside>
  )
}
