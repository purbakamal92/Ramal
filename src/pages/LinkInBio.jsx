import { useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence, Reorder } from 'framer-motion'
import {
  FiPlus, FiTrash2, FiEdit3, FiCheck, FiX, FiLink,
  FiEye, FiSmartphone, FiUpload, FiCopy, FiExternalLink,
  FiInstagram, FiTwitter, FiYoutube, FiLinkedin, FiGlobe,
  FiToggleLeft, FiToggleRight, FiMove,
} from 'react-icons/fi'
import { toast } from 'react-hot-toast'
import { storageGet, storageSet, generateId, STORAGE_KEYS } from '../utils/helpers'

const THEMES = [
  { id: 'midnight', label: 'Midnight', bg: 'bg-gray-950', card: 'bg-gray-800', text: 'text-white', accent: 'from-violet-500 to-purple-600' },
  { id: 'sunrise',  label: 'Sunrise',  bg: 'bg-orange-50', card: 'bg-white', text: 'text-gray-900', accent: 'from-orange-400 to-pink-500' },
  { id: 'forest',   label: 'Forest',   bg: 'bg-emerald-950', card: 'bg-emerald-900', text: 'text-white', accent: 'from-emerald-400 to-teal-500' },
  { id: 'ocean',    label: 'Ocean',    bg: 'bg-blue-950', card: 'bg-blue-900', text: 'text-white', accent: 'from-blue-400 to-cyan-500' },
  { id: 'minimal',  label: 'Minimal',  bg: 'bg-white', card: 'bg-gray-50', text: 'text-gray-900', accent: 'from-gray-700 to-gray-900' },
]

const SOCIAL_ICONS = {
  instagram: FiInstagram,
  twitter:   FiTwitter,
  youtube:   FiYoutube,
  linkedin:  FiLinkedin,
  website:   FiGlobe,
}

const SOCIAL_LABELS = {
  instagram: 'Instagram',
  twitter:   'Twitter / X',
  youtube:   'YouTube',
  linkedin:  'LinkedIn',
  website:   'Website',
}

const DEFAULT_DATA = {
  profile: { name: '', username: '', bio: '', avatarColor: '#6366f1' },
  theme: 'midnight',
  socialLinks: { instagram: '', twitter: '', youtube: '', linkedin: '', website: '' },
  links: [],
}

function loadData() {
  return storageGet('ramal:link-in-bio', DEFAULT_DATA)
}

function saveData(data) {
  storageSet('ramal:link-in-bio', data)
}

function LinkCard({ link, onEdit, onDelete, onToggle, theme }) {
  const t = THEMES.find(t => t.id === theme) || THEMES[0]
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`${t.card} rounded-2xl p-4 flex items-center gap-3 cursor-grab active:cursor-grabbing border border-white/5`}
    >
      <FiMove className="text-gray-400 shrink-0" size={16} />
      <div className="flex-1 min-w-0">
        <p className={`font-medium text-sm truncate ${t.text}`}>{link.title || 'Untitled'}</p>
        <p className="text-xs text-gray-400 truncate">{link.url}</p>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={() => onToggle(link.id)}
          className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          title={link.active ? 'Hide link' : 'Show link'}
        >
          {link.active
            ? <FiToggleRight className="text-violet-400" size={18} />
            : <FiToggleLeft className="text-gray-500" size={18} />
          }
        </button>
        <button
          onClick={() => onEdit(link)}
          className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
        >
          <FiEdit3 size={14} />
        </button>
        <button
          onClick={() => onDelete(link.id)}
          className="p-1.5 rounded-lg hover:bg-red-500/20 transition-colors text-gray-400 hover:text-red-400"
        >
          <FiTrash2 size={14} />
        </button>
      </div>
    </motion.div>
  )
}

function LinkModal({ link, onSave, onClose }) {
  const [form, setForm] = useState(link || { title: '', url: '', emoji: '' })

  function handleSave() {
    if (!form.title.trim()) return toast.error('Title is required')
    if (!form.url.trim())   return toast.error('URL is required')
    const url = form.url.startsWith('http') ? form.url : `https://${form.url}`
    onSave({ ...form, url })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-md shadow-2xl"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-white font-semibold text-lg">{link ? 'Edit Link' : 'Add Link'}</h3>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-800 text-gray-400 hover:text-white transition-colors">
            <FiX size={18} />
          </button>
        </div>
        <div className="space-y-4">
          <div className="flex gap-3">
            <div className="w-16">
              <label className="block text-xs text-gray-400 mb-1.5 font-medium">Emoji</label>
              <input
                value={form.emoji}
                onChange={e => setForm(f => ({ ...f, emoji: e.target.value }))}
                placeholder="🔗"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm text-center focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/20"
                maxLength={2}
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs text-gray-400 mb-1.5 font-medium">Title *</label>
              <input
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="My Portfolio"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/20"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1.5 font-medium">URL *</label>
            <input
              value={form.url}
              onChange={e => setForm(f => ({ ...f, url: e.target.value }))}
              placeholder="https://yoursite.com"
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/20"
            />
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white text-sm font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <FiCheck className="inline mr-1.5" size={14} />
            {link ? 'Save Changes' : 'Add Link'}
          </button>
        </div>
      </motion.div>
    </div>
  )
}

function MobilePreview({ data }) {
  const t = THEMES.find(t => t.id === data.theme) || THEMES[0]
  const activeLinks = data.links.filter(l => l.active)
  const activeSocials = Object.entries(data.socialLinks).filter(([, v]) => v)
  const { profile } = data

  return (
    <div className="flex flex-col items-center">
      {/* Phone frame */}
      <div className="relative w-[220px] h-[420px] rounded-[32px] border-2 border-gray-600 bg-gray-800 shadow-2xl overflow-hidden">
        {/* Notch */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-14 h-3.5 bg-gray-900 rounded-full z-10" />
        {/* Screen */}
        <div className={`absolute inset-0 ${t.bg} overflow-y-auto pt-8 pb-4 px-3 scrollbar-none`}>
          <div className="flex flex-col items-center pt-2 gap-2">
            {/* Avatar */}
            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0`}
              style={{ background: profile.avatarColor || '#6366f1' }}
            >
              {profile.name ? profile.name.slice(0, 2).toUpperCase() : '?'}
            </div>
            <div className="text-center">
              <p className={`font-bold text-xs leading-tight ${t.text}`}>{profile.name || 'Your Name'}</p>
              {profile.username && (
                <p className={`text-[9px] opacity-60 ${t.text}`}>@{profile.username}</p>
              )}
              {profile.bio && (
                <p className={`text-[9px] opacity-70 mt-1 leading-tight ${t.text}`}>{profile.bio}</p>
              )}
            </div>

            {/* Social icons */}
            {activeSocials.length > 0 && (
              <div className="flex gap-2 mt-1">
                {activeSocials.slice(0, 5).map(([key]) => {
                  const Icon = SOCIAL_ICONS[key]
                  return (
                    <div key={key} className={`w-6 h-6 rounded-full bg-gradient-to-br ${t.accent} flex items-center justify-center`}>
                      <Icon className="text-white" size={11} />
                    </div>
                  )
                })}
              </div>
            )}

            {/* Links */}
            <div className="w-full space-y-1.5 mt-2">
              {activeLinks.length === 0 && (
                <p className={`text-center text-[9px] opacity-40 ${t.text}`}>No links yet</p>
              )}
              {activeLinks.slice(0, 8).map(link => (
                <div
                  key={link.id}
                  className={`${t.card} rounded-xl px-3 py-1.5 flex items-center gap-1.5 border border-white/5`}
                >
                  {link.emoji && <span className="text-[11px]">{link.emoji}</span>}
                  <span className={`text-[9px] font-medium truncate flex-1 ${t.text}`}>{link.title}</span>
                  <FiExternalLink className="text-gray-400 shrink-0" size={8} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <p className="text-gray-500 text-xs mt-3">Live Preview</p>
    </div>
  )
}

export default function LinkInBio() {
  const [data, setData] = useState(loadData)
  const [editingLink, setEditingLink] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [activeTab, setActiveTab] = useState('links') // links | profile | theme | social
  const fileRef = useRef(null)

  const persist = useCallback((next) => {
    setData(next)
    saveData(next)
  }, [])

  function updateProfile(field, value) {
    persist({ ...data, profile: { ...data.profile, [field]: value } })
  }

  function updateSocial(key, value) {
    persist({ ...data, socialLinks: { ...data.socialLinks, [key]: value } })
  }

  function addLink(linkData) {
    const link = { id: generateId(), active: true, ...linkData }
    persist({ ...data, links: [...data.links, link] })
    setShowAddModal(false)
    toast.success('Link added!')
  }

  function updateLink(updated) {
    persist({ ...data, links: data.links.map(l => l.id === updated.id ? updated : l) })
    setEditingLink(null)
    toast.success('Link updated!')
  }

  function deleteLink(id) {
    persist({ ...data, links: data.links.filter(l => l.id !== id) })
    toast.success('Link removed')
  }

  function toggleLink(id) {
    persist({ ...data, links: data.links.map(l => l.id === id ? { ...l, active: !l.active } : l) })
  }

  function reorderLinks(newOrder) {
    persist({ ...data, links: newOrder })
  }

  function setTheme(themeId) {
    persist({ ...data, theme: themeId })
  }

  function copyPageUrl() {
    const username = data.profile.username || 'yourname'
    const url = `https://ramal.io/${username}`
    navigator.clipboard.writeText(url).then(() => toast.success('Link copied!')).catch(() => toast.error('Could not copy'))
  }

  const username = data.profile.username || 'yourname'
  const pageUrl = `ramal.io/${username}`

  const TABS = [
    { id: 'links',   label: 'Links' },
    { id: 'profile', label: 'Profile' },
    { id: 'social',  label: 'Socials' },
    { id: 'theme',   label: 'Theme' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-4 md:p-6">
      {/* Header */}
      <div className="max-w-5xl mx-auto mb-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-white">Link in Bio</h1>
            <p className="text-gray-400 text-sm mt-0.5">Build your personal page — one link for everything.</p>
          </div>
          <div className="flex items-center gap-2 bg-white dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 rounded-2xl px-4 py-2.5">
            <FiLink className="text-violet-400" size={14} />
            <span className="text-gray-300 text-sm font-mono">{pageUrl}</span>
            <button
              onClick={copyPageUrl}
              className="ml-2 text-gray-400 hover:text-white transition-colors"
              title="Copy link"
            >
              <FiCopy size={14} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto flex gap-6 items-start">
        {/* Editor panel */}
        <div className="flex-1 min-w-0">
          {/* Tabs */}
          <div className="flex gap-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-1 mb-5">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Links tab */}
          {activeTab === 'links' && (
            <div className="space-y-3">
              <button
                onClick={() => setShowAddModal(true)}
                className="w-full py-3 rounded-2xl border-2 border-dashed border-violet-500/40 text-violet-400 hover:border-violet-500/80 hover:text-violet-300 hover:bg-violet-500/5 transition-all flex items-center justify-center gap-2 font-medium text-sm"
              >
                <FiPlus size={16} />
                Add New Link
              </button>

              {data.links.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <FiLink size={32} className="mx-auto mb-3 opacity-40" />
                  <p className="text-sm">No links yet. Add your first link above.</p>
                </div>
              )}

              <Reorder.Group axis="y" values={data.links} onReorder={reorderLinks} className="space-y-2">
                <AnimatePresence>
                  {data.links.map(link => (
                    <Reorder.Item key={link.id} value={link}>
                      <LinkCard
                        link={link}
                        theme={data.theme}
                        onEdit={setEditingLink}
                        onDelete={deleteLink}
                        onToggle={toggleLink}
                      />
                    </Reorder.Item>
                  ))}
                </AnimatePresence>
              </Reorder.Group>

              {data.links.length > 0 && (
                <p className="text-center text-gray-600 text-xs pt-2">
                  Drag to reorder · {data.links.filter(l => l.active).length} of {data.links.length} active
                </p>
              )}
            </div>
          )}

          {/* Profile tab */}
          {activeTab === 'profile' && (
            <div className="space-y-5">
              {/* Avatar color */}
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
                <h3 className="text-white font-semibold mb-4 text-sm">Avatar</h3>
                <div className="flex items-center gap-4">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-xl shrink-0"
                    style={{ background: data.profile.avatarColor || '#6366f1' }}
                  >
                    {data.profile.name ? data.profile.name.slice(0, 2).toUpperCase() : '?'}
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-400 text-xs mb-2">Avatar color</p>
                    <div className="flex gap-2 flex-wrap">
                      {['#6366f1','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444','#8b5cf6','#06b6d4'].map(color => (
                        <button
                          key={color}
                          onClick={() => updateProfile('avatarColor', color)}
                          className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${
                            data.profile.avatarColor === color ? 'border-white scale-110' : 'border-transparent'
                          }`}
                          style={{ background: color }}
                        />
                      ))}
                    </div>
                    <p className="text-gray-600 text-xs mt-2">Upload photo coming soon</p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 space-y-4">
                <h3 className="text-white font-semibold text-sm">Profile Info</h3>
                <div>
                  <label className="block text-xs text-gray-400 mb-1.5 font-medium">Display Name</label>
                  <input
                    value={data.profile.name}
                    onChange={e => updateProfile('name', e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1.5 font-medium">Username</label>
                  <div className="flex items-center gap-0">
                    <span className="bg-gray-700 border border-gray-600 border-r-0 rounded-l-xl px-3 py-2.5 text-gray-400 text-sm">ramal.io/</span>
                    <input
                      value={data.profile.username}
                      onChange={e => updateProfile('username', e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                      placeholder="janedoe"
                      className="flex-1 bg-gray-800 border border-gray-700 rounded-r-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/20"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1.5 font-medium">Bio</label>
                  <textarea
                    value={data.profile.bio}
                    onChange={e => updateProfile('bio', e.target.value)}
                    placeholder="Content creator. Sharing tips on marketing, design & AI."
                    rows={3}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm resize-none focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/20"
                    maxLength={160}
                  />
                  <p className="text-gray-600 text-xs mt-1 text-right">{data.profile.bio.length}/160</p>
                </div>
              </div>
            </div>
          )}

          {/* Social tab */}
          {activeTab === 'social' && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
              <h3 className="text-white font-semibold text-sm mb-1">Social Profiles</h3>
              <p className="text-gray-500 text-xs">Add your social handles — they appear as icon buttons on your page.</p>
              {Object.entries(SOCIAL_LABELS).map(([key, label]) => {
                const Icon = SOCIAL_ICONS[key]
                return (
                  <div key={key} className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gray-800 flex items-center justify-center shrink-0">
                      <Icon className="text-gray-400" size={16} />
                    </div>
                    <div className="flex-1">
                      <input
                        value={data.socialLinks[key]}
                        onChange={e => updateSocial(key, e.target.value)}
                        placeholder={`${label} URL`}
                        className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/20"
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Theme tab */}
          {activeTab === 'theme' && (
            <div className="space-y-3">
              <p className="text-gray-500 text-xs px-1">Choose a color theme for your page.</p>
              {THEMES.map(theme => (
                <button
                  key={theme.id}
                  onClick={() => setTheme(theme.id)}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all ${
                    data.theme === theme.id
                      ? 'border-violet-500 bg-violet-500/10'
                      : 'border-gray-800 bg-gray-900 hover:border-gray-700'
                  }`}
                >
                  {/* Swatch */}
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${theme.accent} shrink-0`} />
                  <div className="text-left flex-1">
                    <p className="text-white text-sm font-medium">{theme.label}</p>
                    <p className="text-gray-500 text-xs capitalize">{theme.bg.replace('bg-', '').replace('-', ' ')}</p>
                  </div>
                  {data.theme === theme.id && (
                    <FiCheck className="text-violet-400 shrink-0" size={16} />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Preview panel — hidden on small screens */}
        <div className="hidden lg:flex flex-col items-center gap-4 shrink-0">
          <div className="flex items-center gap-2 text-gray-500 text-xs">
            <FiSmartphone size={13} />
            <span>Mobile Preview</span>
          </div>
          <MobilePreview data={data} />
          <button
            onClick={copyPageUrl}
            className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl px-4 py-2.5 text-sm font-medium transition-colors"
          >
            <FiCopy size={13} />
            Copy Page Link
          </button>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showAddModal && (
          <LinkModal onSave={addLink} onClose={() => setShowAddModal(false)} />
        )}
        {editingLink && (
          <LinkModal link={editingLink} onSave={updateLink} onClose={() => setEditingLink(null)} />
        )}
      </AnimatePresence>

      {/* Hidden file input for future avatar upload */}
      <input ref={fileRef} type="file" accept="image/*" className="hidden" />
    </div>
  )
}
