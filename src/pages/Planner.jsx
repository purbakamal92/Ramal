import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import {
  FiPlus, FiClock, FiCalendar, FiGrid, FiList,
  FiX, FiImage, FiFilm, FiUpload, FiShare2,
  FiCheck, FiTrash2, FiArrowLeft, FiAlertCircle,
  FiChevronLeft, FiChevronRight, FiZap, FiFilter,
  FiSun, FiDownload,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import { PLATFORMS } from '../data/socialPlatforms'
import { useSocialAccounts } from '../hooks/useSocialAccounts'
import { STORAGE_KEYS, storageGet, storageSet, generateId, getWeekDates as getWeekDatesUtil } from '../utils/helpers'

/* ─────────────────── helpers ─────────────────── */
function loadPosts()        { return storageGet(STORAGE_KEYS.PLANNER_POSTS, []) }
function savePosts(posts)   { storageSet(STORAGE_KEYS.PLANNER_POSTS, posts) }

function getWeekDates(offsetWeeks = 0) {
  const ref = new Date()
  ref.setDate(ref.getDate() + offsetWeeks * 7)
  return getWeekDatesUtil(ref)
}
const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December']
function fmtDate(d) { return d.toISOString().split('T')[0] }
function fmtDisplay(dateStr) {
  const d = new Date(dateStr + 'T00:00')
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}
function fmt12(timeStr) {
  if (!timeStr) return ''
  const [h, m] = timeStr.split(':').map(Number)
  const ampm = h >= 12 ? 'PM' : 'AM'
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${ampm}`
}

const STATUS_STYLES = {
  draft:     'bg-gray-100 dark:bg-gray-800 text-gray-500',
  scheduled: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
  published: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400',
}

/* Best posting times per platform  (day 0=Sun, hour 0-23) */
const BEST_TIMES = {
  instagram: [{ day: 2, hour: 11 }, { day: 3, hour: 14 }, { day: 5,  hour: 9  }],
  youtube:   [{ day: 5, hour: 15 }, { day: 6, hour: 12 }, { day: 0,  hour: 14 }],
  tiktok:    [{ day: 2, hour: 19 }, { day: 4, hour: 20 }, { day: 5,  hour: 17 }],
  twitter:   [{ day: 3, hour:  9 }, { day: 3, hour: 12 }, { day: 5,  hour: 10 }],
  linkedin:  [{ day: 2, hour:  8 }, { day: 3, hour: 10 }, { day: 4,  hour:  9 }],
  facebook:  [{ day: 3, hour: 13 }, { day: 4, hour: 14 }, { day: 5,  hour: 11 }],
  whatsapp:  [{ day: 1, hour: 10 }, { day: 3, hour: 11 }, { day: 5,  hour: 12 }],
  telegram:  [{ day: 2, hour: 10 }, { day: 4, hour: 11 }, { day: 6,  hour: 14 }],
}

function getBestTimeLabel(date, filterPid) {
  const d = date.getDay() // 0=Sun
  if (!filterPid || filterPid === 'all') {
    const allBest = Object.values(BEST_TIMES).flat()
    const match = allBest.find(b => b.day === d)
    return match ? `Best: ${fmt12(`${String(match.hour).padStart(2,'0')}:00`)}` : null
  }
  const times = BEST_TIMES[filterPid] || []
  const match = times.find(b => b.day === d)
  return match ? `Best: ${fmt12(`${String(match.hour).padStart(2,'0')}:00`)}` : null
}

const EMPTY_FORM = {
  caption: '', platforms: [], date: fmtDate(new Date()),
  time: '10:00', status: 'scheduled',
  mediaName: '', mediaType: '', mediaPreview: '',
}

/* ─────────────────── PlatformIcon ─────────────────── */
function PlatformIcon({ id, size = 13 }) {
  const p = PLATFORMS.find(x => x.id === id)
  if (!p) return null
  return (
    <div className={`w-5 h-5 rounded-full ${p.colorClass} flex items-center justify-center shrink-0`}>
      <p.Icon size={size - 2} className="text-white" />
    </div>
  )
}

/* ─────────────────── PostCard ─────────────────── */
function PostCard({ post, onDelete }) {
  return (
    <div className="p-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm group">
      {post.mediaPreview && (
        <img src={post.mediaPreview} alt="" className="w-full h-12 object-cover rounded-lg mb-1.5" />
      )}
      {!post.mediaPreview && post.mediaName && (
        <div className="w-full h-8 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-1.5">
          <FiFilm size={12} className="text-gray-400" />
        </div>
      )}
      <div className="flex items-center gap-1 mb-1 flex-wrap">
        {(post.platforms || []).slice(0, 3).map(id => <PlatformIcon key={id} id={id} />)}
        {post.platforms?.length > 3 && <span className="text-xs text-gray-400">+{post.platforms.length - 3}</span>}
      </div>
      <p className="text-xs font-medium text-gray-700 dark:text-gray-300 leading-tight line-clamp-2">{post.caption || '(no caption)'}</p>
      <div className="flex items-center justify-between mt-1.5">
        <span className="text-xs text-gray-400 flex items-center gap-0.5"><FiClock size={9}/> {fmt12(post.time)}</span>
        <button onClick={() => onDelete(post.id)} className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 transition-all">
          <FiTrash2 size={10} />
        </button>
      </div>
      <span className={`text-xs px-1.5 py-0.5 rounded-full mt-1 inline-block ${STATUS_STYLES[post.status]}`}>{post.status}</span>
    </div>
  )
}

/* ─────────────────── PostModal ─────────────────── */
function PostModal({ isOpen, onClose, onSave, connectedAccounts, accounts, defaultDate }) {
  const [form, setForm] = useState({ ...EMPTY_FORM, date: defaultDate || EMPTY_FORM.date })
  const fileRef = useRef()

  useEffect(() => {
    if (!isOpen) setForm({ ...EMPTY_FORM, date: defaultDate || EMPTY_FORM.date })
    else if (defaultDate) setForm(p => ({ ...p, date: defaultDate }))
  }, [isOpen, defaultDate])

  function set(k, v) { setForm(p => ({ ...p, [k]: v })) }

  function togglePlatform(id) {
    set('platforms', form.platforms.includes(id)
      ? form.platforms.filter(x => x !== id)
      : [...form.platforms, id])
  }

  function handleFile(e) {
    const file = e.target.files[0]
    if (!file) return
    set('mediaName', file.name)
    set('mediaType', file.type)
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = ev => set('mediaPreview', ev.target.result)
      reader.onerror = () => toast.error('Could not read file')
      reader.readAsDataURL(file)
    } else {
      set('mediaPreview', '')
    }
  }

  function handleSave() {
    if (!form.caption.trim())        { toast.error('Add a caption'); return }
    if (!form.platforms.length)      { toast.error('Select at least one platform'); return }
    if (!form.date)                  { toast.error('Select a date'); return }
    onSave({ ...form, id: generateId(), mediaPreview: form.mediaPreview })
    toast.success('Post scheduled! 📅')
  }

  const hasAccounts = connectedAccounts.length > 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ type: 'spring', duration: 0.35 }}
        className="relative w-full max-w-lg bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-2xl flex flex-col max-h-[90vh]">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-500/25">
              <FiCalendar className="text-white" size={17} />
            </div>
            <h2 className="font-bold text-gray-900 dark:text-white">Schedule Post</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 flex items-center justify-center transition-colors">
            <FiX size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-5 py-4 space-y-4">

          {/* Caption */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Caption <span className="text-red-500">*</span></label>
            <textarea rows={3} value={form.caption} onChange={e => set('caption', e.target.value)}
              placeholder="Write your post caption…"
              className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-900 dark:text-white outline-none focus:border-violet-400 dark:focus:border-violet-500 resize-none transition-colors"/>
          </div>

          {/* Media */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Media (optional)</label>
            <input type="file" ref={fileRef} onChange={handleFile} accept="image/*,video/*" className="hidden" />
            {form.mediaPreview ? (
              <div className="relative">
                <img src={form.mediaPreview} alt="" className="w-full h-32 object-cover rounded-xl" />
                <button onClick={() => { set('mediaName',''); set('mediaPreview',''); set('mediaType','') }}
                  className="absolute top-2 right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white">
                  <FiX size={11} />
                </button>
              </div>
            ) : form.mediaName ? (
              <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                <FiFilm className="text-blue-500 shrink-0" size={18} />
                <p className="text-xs text-blue-700 dark:text-blue-300 flex-1 truncate">{form.mediaName}</p>
                <button onClick={() => { set('mediaName',''); set('mediaPreview',''); set('mediaType','') }}
                  className="text-blue-400 hover:text-red-500"><FiX size={14} /></button>
              </div>
            ) : (
              <button onClick={() => fileRef.current?.click()}
                className="w-full border-2 border-dashed border-gray-200 dark:border-gray-700 hover:border-violet-400 rounded-xl py-4 flex flex-col items-center gap-1.5 text-gray-400 hover:text-violet-500 transition-colors">
                <FiUpload size={20} />
                <span className="text-xs font-medium">Upload image or video</span>
              </button>
            )}
          </div>

          {/* Platforms */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Post to Platforms <span className="text-red-500">*</span>
            </label>
            {hasAccounts ? (
              <div className="grid grid-cols-2 gap-2">
                {connectedAccounts.map(p => {
                  const sel = form.platforms.includes(p.id)
                  return (
                    <button key={p.id} onClick={() => togglePlatform(p.id)}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-all ${sel ? `${p.bgColor} ${p.borderColor}` : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'}`}>
                      <div className={`w-7 h-7 rounded-lg ${p.colorClass} flex items-center justify-center shrink-0`}>
                        <p.Icon size={13} className="text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-900 dark:text-white">{p.name}</p>
                        <p className="text-xs text-gray-400 truncate">{accounts[p.id]}</p>
                      </div>
                      <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 ${sel ? 'bg-violet-500 border-violet-500' : 'border-gray-300 dark:border-gray-600'}`}>
                        {sel && <FiCheck size={9} className="text-white" />}
                      </div>
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800 rounded-xl p-4">
                <p className="text-sm font-semibold text-orange-800 dark:text-orange-300 mb-1">No social accounts connected</p>
                <Link to="/social" onClick={onClose}
                  className="text-xs font-bold text-violet-600 hover:underline">Connect accounts →</Link>
              </div>
            )}
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Date <span className="text-red-500">*</span></label>
              <input type="date" value={form.date} onChange={e => set('date', e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-900 dark:text-white outline-none focus:border-violet-400 transition-colors"/>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Time</label>
              <input type="time" value={form.time} onChange={e => set('time', e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-900 dark:text-white outline-none focus:border-violet-400 transition-colors"/>
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Status</label>
            <div className="flex gap-2">
              {['draft', 'scheduled'].map(s => (
                <button key={s} onClick={() => set('status', s)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all ${form.status === s ? 'bg-violet-500 text-white shadow-lg shadow-violet-500/25' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex gap-3 shrink-0">
          <button onClick={onClose}
            className="flex-1 py-3 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center justify-center gap-2 transition-colors">
            <FiArrowLeft size={15} /> Cancel
          </button>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSave}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 text-white text-sm font-bold shadow-lg shadow-violet-500/25 flex items-center justify-center gap-2">
            <FiCalendar size={15} /> Schedule
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}

/* ─────────────────── Month View ─────────────────── */
function MonthView({ posts, onAddForDate, monthOffset, filterPlatform }) {
  const today = new Date()
  const displayMonth = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1)
  const year  = displayMonth.getFullYear()
  const month = displayMonth.getMonth()

  const firstDay = new Date(year, month, 1)
  // Adjust so week starts Monday (0=Mon … 6=Sun)
  let startPad = firstDay.getDay() - 1
  if (startPad < 0) startPad = 6
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const totalCells = Math.ceil((startPad + daysInMonth) / 7) * 7

  const cells = Array.from({ length: totalCells }, (_, i) => {
    const dayNum = i - startPad + 1
    if (dayNum < 1 || dayNum > daysInMonth) return null
    const d = new Date(year, month, dayNum)
    return d
  })

  const todayStr = fmtDate(today)

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm">
      {/* Day labels */}
      <div className="grid grid-cols-7 border-b border-gray-100 dark:border-gray-800">
        {DAY_LABELS.map(d => (
          <div key={d} className="py-2.5 text-center text-xs font-bold text-gray-400 uppercase tracking-wide">{d}</div>
        ))}
      </div>
      {/* Calendar cells */}
      <div className="grid grid-cols-7 divide-x divide-y divide-gray-100 dark:divide-gray-800">
        {cells.map((date, i) => {
          if (!date) return <div key={`empty-${i}`} className="min-h-[90px] bg-gray-50/50 dark:bg-gray-800/20" />
          const dateStr = fmtDate(date)
          const isToday = dateStr === todayStr
          const isPast  = date < today && !isToday
          let dayPosts = posts.filter(p => p.date === dateStr)
          if (filterPlatform && filterPlatform !== 'all') {
            dayPosts = dayPosts.filter(p => (p.platforms || []).includes(filterPlatform))
          }
          const bestLabel = getBestTimeLabel(date, filterPlatform)

          return (
            <div key={dateStr}
              className={`min-h-[90px] p-1.5 flex flex-col group cursor-pointer hover:bg-violet-50/30 dark:hover:bg-violet-900/10 transition-colors ${isPast ? 'opacity-60' : ''}`}
              onClick={() => onAddForDate(dateStr)}>
              <div className="flex items-center justify-between mb-1">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${isToday ? 'bg-violet-500 text-white' : 'text-gray-600 dark:text-gray-400'}`}>
                  {date.getDate()}
                </span>
                {bestLabel && (
                  <span className="text-[9px] text-amber-500 font-semibold flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <FiZap size={7} />{bestLabel.replace('Best: ','')}
                  </span>
                )}
              </div>
              <div className="flex-1 space-y-0.5">
                {dayPosts.slice(0, 2).map(post => (
                  <div key={post.id}
                    onClick={e => e.stopPropagation()}
                    className={`text-[10px] font-medium px-1 py-0.5 rounded truncate ${STATUS_STYLES[post.status]}`}>
                    {post.caption?.slice(0, 18) || '(no caption)'}
                  </div>
                ))}
                {dayPosts.length > 2 && (
                  <p className="text-[10px] text-gray-400 pl-1">+{dayPosts.length - 2} more</p>
                )}
              </div>
              {dayPosts.length === 0 && (
                <div className="flex-1 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <FiPlus size={12} className="text-violet-400" />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ─────────────────── Main Page ─────────────────── */
export default function Planner() {
  const { accounts, connected: connectedAccounts } = useSocialAccounts()
  const [posts, setPosts]         = useState(loadPosts)
  const [view, setView]           = useState('week')
  const [showModal, setShowModal] = useState(false)
  const [weekOffset, setWeekOffset]   = useState(0)
  const [monthOffset, setMonthOffset] = useState(0)
  const [filterPlatform, setFilterPlatform] = useState('all')
  const [defaultDate, setDefaultDate] = useState('')
  const csvRef = useRef()

  const today = new Date()
  const weekDates = getWeekDates(weekOffset)

  function addPost(post) {
    const next = [...posts, post]
    setPosts(next); savePosts(next)
    setShowModal(false)
  }

  function deletePost(id) {
    const next = posts.filter(p => p.id !== id)
    setPosts(next); savePosts(next)
    toast.success('Post removed')
  }

  function openForDate(dateStr) {
    setDefaultDate(dateStr)
    setShowModal(true)
  }

  function onDragEnd(result) {
    if (!result.destination) return
    const next = Array.from(posts)
    const [moved] = next.splice(result.source.index, 1)
    next.splice(result.destination.index, 0, moved)
    setPosts(next); savePosts(next)
    toast.success('Order updated!')
  }

  function handleCSVImport(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      try {
        const lines = ev.target.result.split('\n').filter(Boolean)
        if (lines.length < 2) { toast.error('CSV must have a header row and at least one data row'); return }
        const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/"/g,''))
        const imported = []
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(',').map(c => c.trim().replace(/^"|"$/g,''))
          const row = {}
          headers.forEach((h, idx) => { row[h] = cols[idx] || '' })
          const caption   = row.caption || row.text || row.content || ''
          const platforms = (row.platforms || row.platform || '').split('|').map(p => p.trim().toLowerCase()).filter(Boolean)
          const date      = row.date || fmtDate(new Date())
          const time      = row.time || '10:00'
          const status    = ['draft','scheduled','published'].includes(row.status) ? row.status : 'scheduled'
          if (!caption) continue
          imported.push({ id: generateId(), caption, platforms, date, time, status, mediaName: '', mediaType: '', mediaPreview: '' })
        }
        if (imported.length === 0) { toast.error('No valid rows found in CSV'); return }
        const next = [...posts, ...imported]
        setPosts(next); savePosts(next)
        toast.success(`Imported ${imported.length} post${imported.length !== 1 ? 's' : ''}! 📅`)
      } catch { toast.error('Failed to parse CSV') }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  // Filtered posts for list/week views
  const filteredPosts = filterPlatform === 'all'
    ? posts
    : posts.filter(p => (p.platforms || []).includes(filterPlatform))

  const sortedPosts = [...filteredPosts].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))

  // Stats
  const stats = {
    total: posts.length,
    scheduled: posts.filter(p => p.status === 'scheduled').length,
    draft: posts.filter(p => p.status === 'draft').length,
    published: posts.filter(p => p.status === 'published').length,
  }

  // Current month/year label
  const monthRef = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1)
  const monthLabel = `${MONTH_NAMES[monthRef.getMonth()]} ${monthRef.getFullYear()}`

  return (
    <div className="p-6 space-y-5 max-w-6xl mx-auto">

      <AnimatePresence>
        {showModal && (
          <PostModal isOpen={showModal} onClose={() => { setShowModal(false); setDefaultDate('') }}
            onSave={addPost} connectedAccounts={connectedAccounts} accounts={accounts}
            defaultDate={defaultDate} />
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
            <FiCalendar className="text-white" size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Content Planner</h1>
            <p className="text-sm text-gray-500">
              {stats.total === 0 ? 'No posts yet' : `${stats.total} post${stats.total !== 1 ? 's' : ''} total`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {/* View toggle */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-gray-100 dark:bg-gray-800">
            {[
              { id: 'week',  label: 'Week',  icon: FiGrid },
              { id: 'month', label: 'Month', icon: FiCalendar },
              { id: 'list',  label: 'List',  icon: FiList },
            ].map(v => (
              <button key={v.id} onClick={() => setView(v.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${view === v.id ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>
                <v.icon size={13} />{v.label}
              </button>
            ))}
          </div>
          {/* CSV import */}
          <input ref={csvRef} type="file" accept=".csv,text/csv" className="hidden" onChange={handleCSVImport} />
          <button onClick={() => csvRef.current?.click()}
            title="Import posts from CSV"
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 text-sm font-semibold hover:border-violet-400 hover:text-violet-600 transition-all">
            <FiDownload size={14} /> Import CSV
          </button>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={() => { setDefaultDate(''); setShowModal(true) }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 text-white font-bold text-sm shadow-lg shadow-violet-500/25">
            <FiPlus size={15} /> Schedule Post
          </motion.button>
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Posts',  value: stats.total,     color: 'text-gray-900 dark:text-white',         bg: 'bg-gray-50 dark:bg-gray-800' },
          { label: 'Scheduled',    value: stats.scheduled, color: 'text-blue-600 dark:text-blue-400',      bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Drafts',       value: stats.draft,     color: 'text-amber-600 dark:text-amber-400',    bg: 'bg-amber-50 dark:bg-amber-900/20' },
          { label: 'Published',    value: stats.published, color: 'text-green-600 dark:text-green-400',    bg: 'bg-green-50 dark:bg-green-900/20' },
        ].map(s => (
          <div key={s.label} className={`${s.bg} rounded-2xl px-4 py-3 border border-gray-200/60 dark:border-gray-700/60`}>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Platform filter + best-time legend */}
      <div className="flex items-center gap-2 flex-wrap">
        <FiFilter size={13} className="text-gray-400 shrink-0" />
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide shrink-0">Filter:</span>
        <button onClick={() => setFilterPlatform('all')}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${filterPlatform === 'all' ? 'bg-violet-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
          All
        </button>
        {connectedAccounts.map(p => (
          <button key={p.id} onClick={() => setFilterPlatform(filterPlatform === p.id ? 'all' : p.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${filterPlatform === p.id ? `${p.colorClass} text-white` : 'bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
            <p.Icon size={11} />{p.name}
          </button>
        ))}
        <span className="text-[11px] text-amber-500 flex items-center gap-1 ml-2 opacity-70">
          <FiZap size={10} /> Hover a day for best post time
        </span>
      </div>

      {/* No accounts banner */}
      {connectedAccounts.length === 0 && (
        <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800 rounded-2xl p-4 flex items-center gap-4">
          <FiAlertCircle className="text-orange-500 shrink-0" size={20} />
          <div className="flex-1">
            <p className="text-sm font-semibold text-orange-800 dark:text-orange-300">Connect your social accounts first</p>
            <p className="text-xs text-orange-600 dark:text-orange-400 mt-0.5">Connect platforms to schedule posts to them.</p>
          </div>
          <Link to="/social" className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shrink-0 transition-colors">
            <FiShare2 size={13} /> Connect
          </Link>
        </div>
      )}

      {/* ── Week View ── */}
      {view === 'week' && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm">
          <div className="px-5 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button onClick={() => setWeekOffset(w => w - 1)}
                className="w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center text-gray-500 transition-colors">
                <FiChevronLeft size={16} />
              </button>
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 min-w-[180px] text-center">
                {weekDates[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} — {weekDates[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
              <button onClick={() => setWeekOffset(w => w + 1)}
                className="w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center text-gray-500 transition-colors">
                <FiChevronRight size={16} />
              </button>
            </div>
            {weekOffset !== 0 && (
              <button onClick={() => setWeekOffset(0)}
                className="flex items-center gap-1.5 text-xs font-semibold text-violet-500 hover:text-violet-700 transition-colors">
                <FiSun size={12} /> Today
              </button>
            )}
          </div>

          <div className="grid grid-cols-7 divide-x divide-gray-100 dark:divide-gray-800 overflow-x-auto min-w-[700px]">
            {weekDates.map((date, i) => {
              const dateStr = fmtDate(date)
              const isToday = dateStr === fmtDate(today)
              let dayPosts = posts.filter(p => p.date === dateStr)
              if (filterPlatform !== 'all') dayPosts = dayPosts.filter(p => (p.platforms||[]).includes(filterPlatform))
              const bestLabel = getBestTimeLabel(date, filterPlatform)

              return (
                <div key={dateStr} className="group">
                  <div className={`px-2 py-3 text-center border-b border-gray-100 dark:border-gray-800 ${isToday ? 'bg-violet-500/10' : ''}`}>
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">{DAY_LABELS[i]}</p>
                    <p className={`text-lg font-bold mt-0.5 ${isToday ? 'text-violet-500' : 'text-gray-900 dark:text-white'}`}>{date.getDate()}</p>
                    {bestLabel && (
                      <p className="text-[9px] text-amber-500 font-semibold flex items-center justify-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity mt-0.5">
                        <FiZap size={7}/>{bestLabel}
                      </p>
                    )}
                  </div>
                  <div className="p-2 min-h-36 space-y-2">
                    {dayPosts.map(post => (
                      <motion.div key={post.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                        <PostCard post={post} onDelete={deletePost} />
                      </motion.div>
                    ))}
                    <button onClick={() => openForDate(dateStr)}
                      className="w-full py-1.5 rounded-lg border border-dashed border-gray-200 dark:border-gray-700 text-gray-400 hover:border-violet-400 hover:text-violet-500 flex items-center justify-center transition-colors">
                      <FiPlus size={12} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Month View ── */}
      {view === 'month' && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <button onClick={() => setMonthOffset(m => m - 1)}
                className="w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center text-gray-500 transition-colors">
                <FiChevronLeft size={16} />
              </button>
              <span className="text-base font-bold text-gray-900 dark:text-white min-w-[160px] text-center">{monthLabel}</span>
              <button onClick={() => setMonthOffset(m => m + 1)}
                className="w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center text-gray-500 transition-colors">
                <FiChevronRight size={16} />
              </button>
            </div>
            {monthOffset !== 0 && (
              <button onClick={() => setMonthOffset(0)}
                className="flex items-center gap-1.5 text-xs font-semibold text-violet-500 hover:text-violet-700">
                <FiSun size={12} /> This Month
              </button>
            )}
          </div>
          <MonthView posts={posts} onDelete={deletePost} onAddForDate={openForDate}
            monthOffset={monthOffset} filterPlatform={filterPlatform} />
        </div>
      )}

      {/* ── List View ── */}
      {view === 'list' && (
        sortedPosts.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-center bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
            <div className="w-16 h-16 rounded-2xl bg-violet-50 dark:bg-violet-900/20 flex items-center justify-center mb-4">
              <FiCalendar className="text-violet-500" size={28} />
            </div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">No posts scheduled</h3>
            <p className="text-sm text-gray-500 mb-4">Click "Schedule Post" to add your first post</p>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-600 text-white font-bold text-sm transition-colors">
              <FiPlus size={15} /> Schedule First Post
            </motion.button>
          </div>
        ) : (
          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="planner">
              {provided => (
                <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
                  {sortedPosts.map((post, index) => (
                    <Draggable key={post.id} draggableId={post.id} index={index}>
                      {(prov, snap) => (
                        <div ref={prov.innerRef} {...prov.draggableProps} {...prov.dragHandleProps}
                          className={`flex items-start gap-4 p-4 rounded-2xl border bg-white dark:bg-gray-900 transition-all ${snap.isDragging ? 'border-violet-400 shadow-xl shadow-violet-500/20 rotate-1' : 'border-gray-200 dark:border-gray-800'}`}>
                          {post.mediaPreview ? (
                            <img src={post.mediaPreview} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0" />
                          ) : post.mediaName ? (
                            <div className="w-14 h-14 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                              <FiFilm size={20} className="text-blue-500" />
                            </div>
                          ) : (
                            <div className="w-14 h-14 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center shrink-0">
                              <FiImage size={20} className="text-gray-400" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-2">{post.caption || '(no caption)'}</p>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              <span className="text-xs text-gray-400 flex items-center gap-1">
                                <FiClock size={11} />{fmtDisplay(post.date)} at {fmt12(post.time)}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                              {(post.platforms || []).map(id => <PlatformIcon key={id} id={id} size={14} />)}
                              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[post.status]}`}>{post.status}</span>
                            </div>
                          </div>
                          <button onClick={() => deletePost(post.id)}
                            className="w-8 h-8 rounded-xl flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors shrink-0">
                            <FiTrash2 size={15} />
                          </button>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        )
      )}
    </div>
  )
}
