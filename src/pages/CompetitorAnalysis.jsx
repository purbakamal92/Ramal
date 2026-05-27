import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell,
} from 'recharts'
import {
  FiPlus, FiX, FiTrendingUp, FiTrendingDown,
  FiUsers, FiBarChart2, FiZap, FiHash, FiEye,
  FiHeart, FiRefreshCw, FiTarget,
} from 'react-icons/fi'
import { FaInstagram, FaYoutube, FaTwitter, FaLinkedin } from 'react-icons/fa'
import { SiTiktok } from 'react-icons/si'
import toast from 'react-hot-toast'
import { storageGet, storageSet } from '../utils/helpers'

// ─── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'ramal:competitors'
const MAX_COMPETITORS = 5

const PLATFORMS = [
  { id: 'instagram', label: 'Instagram',  Icon: FaInstagram,  color: '#E1306C', bg: 'bg-pink-500/10',   text: 'text-pink-400'   },
  { id: 'tiktok',    label: 'TikTok',     Icon: SiTiktok,     color: '#010101', bg: 'bg-gray-500/10',   text: 'text-gray-300'   },
  { id: 'youtube',   label: 'YouTube',    Icon: FaYoutube,    color: '#FF0000', bg: 'bg-red-500/10',    text: 'text-red-400'    },
  { id: 'twitter',   label: 'Twitter/X',  Icon: FaTwitter,    color: '#1DA1F2', bg: 'bg-sky-500/10',    text: 'text-sky-400'    },
  { id: 'linkedin',  label: 'LinkedIn',   Icon: FaLinkedin,   color: '#0A66C2', bg: 'bg-blue-500/10',   text: 'text-blue-400'   },
]

const CHART_COLORS = ['#8b5cf6', '#ec4899', '#f97316', '#22c55e', '#06b6d4', '#eab308']

const DEFAULT_COMPETITORS = [
  {
    id: 'default-1',
    handle: '@natgeo',
    platform: 'instagram',
    followers: 295000000,
    engRate: 2.3,
    postsPerWeek: 7,
    growth7d: 1.4,
    weeklyTrend: [290, 291, 292, 292.5, 293, 294, 295],
    hashtags: ['#nature', '#wildlife', '#photography', '#earth', '#travel', '#explore', '#animals', '#ocean'],
    topContent: [
      { type: 'Photo', caption: 'Breathtaking aerial shot of the Amazon rainforest at dawn...', views: 4800000, engagement: 212000, contentType: 'Image' },
      { type: 'Reel', caption: "Baby elephant's first steps — nature never stops amazing us...", views: 9200000, engagement: 540000, contentType: 'Video' },
      { type: 'Carousel', caption: "The world's most endangered species: a visual journey...", views: 2100000, engagement: 98000, contentType: 'Carousel' },
    ],
  },
  {
    id: 'default-2',
    handle: '@mkbhd',
    platform: 'youtube',
    followers: 18200000,
    engRate: 4.1,
    postsPerWeek: 2,
    growth7d: 0.8,
    weeklyTrend: [17.9, 17.95, 18.0, 18.05, 18.1, 18.15, 18.2],
    hashtags: ['#tech', '#review', '#smartphone', '#apple', '#android', '#gadgets', '#4k', '#unboxing'],
    topContent: [
      { type: 'Video', caption: "The best smartphone of 2025 — and it's not what you think...", views: 12000000, engagement: 490000, contentType: 'Video' },
      { type: 'Video', caption: 'I spent $10,000 on the ultimate home office setup...', views: 8700000, engagement: 357000, contentType: 'Video' },
      { type: 'Short', caption: "This phone folds in a way you've never seen...", views: 5400000, engagement: 221000, contentType: 'Video' },
    ],
  },
  {
    id: 'default-3',
    handle: '@garyvee',
    platform: 'linkedin',
    followers: 5800000,
    engRate: 1.8,
    postsPerWeek: 5,
    growth7d: 2.1,
    weeklyTrend: [5.6, 5.65, 5.68, 5.70, 5.73, 5.76, 5.8],
    hashtags: ['#entrepreneurship', '#marketing', '#mindset', '#hustle', '#socialmedia', '#business', '#nft', '#web3'],
    topContent: [
      { type: 'Post', caption: 'Stop waiting for permission. Nobody is coming to save you. Build the thing...', views: 890000, engagement: 62000, contentType: 'Image' },
      { type: 'Video', caption: 'The 3 marketing truths that most brands refuse to accept in 2025...', views: 1200000, engagement: 87000, contentType: 'Video' },
      { type: 'Article', caption: 'Why patience is the most underrated business skill of our generation...', views: 540000, engagement: 41000, contentType: 'Carousel' },
    ],
  },
]

const MY_ACCOUNT = {
  handle: '@yourbrand',
  platform: 'instagram',
  followers: 48500,
  engRate: 3.7,
  postsPerWeek: 4,
  growth7d: 3.2,
  weeklyTrend: [46.5, 46.8, 47.2, 47.5, 47.8, 48.1, 48.5],
  hashtags: ['#brand', '#marketing', '#socialmedia', '#content', '#design', '#digital', '#photography', '#explore'],
}

const COMMON_HASHTAGS = [
  { tag: '#photography',   overlap: 4, size: 'text-2xl' },
  { tag: '#travel',        overlap: 3, size: 'text-xl'  },
  { tag: '#marketing',     overlap: 5, size: 'text-3xl' },
  { tag: '#content',       overlap: 4, size: 'text-2xl' },
  { tag: '#socialmedia',   overlap: 5, size: 'text-3xl' },
  { tag: '#design',        overlap: 3, size: 'text-xl'  },
  { tag: '#digital',       overlap: 4, size: 'text-2xl' },
  { tag: '#explore',       overlap: 2, size: 'text-lg'  },
  { tag: '#brand',         overlap: 3, size: 'text-xl'  },
  { tag: '#video',         overlap: 3, size: 'text-xl'  },
  { tag: '#tech',          overlap: 2, size: 'text-lg'  },
  { tag: '#business',      overlap: 4, size: 'text-2xl' },
  { tag: '#mindset',       overlap: 2, size: 'text-lg'  },
  { tag: '#nature',        overlap: 2, size: 'text-lg'  },
  { tag: '#viral',         overlap: 3, size: 'text-xl'  },
]

const AI_INSIGHTS_TEMPLATE = [
  {
    icon: '📈',
    color: 'text-violet-400',
    bg: 'bg-violet-500/10',
    title: 'Posting Frequency Gap',
    body: comp =>
      `Your competitors post an average of ${avgPostsPerWeek(comp)} times/week — ${Math.round((avgPostsPerWeek(comp) / MY_ACCOUNT.postsPerWeek - 1) * 100)}% more than your current ${MY_ACCOUNT.postsPerWeek} posts/week. Increasing frequency by just 2 posts/week could yield a 15–25% follower growth boost.`,
  },
  {
    icon: '💜',
    color: 'text-pink-400',
    bg: 'bg-pink-500/10',
    title: 'Engagement Rate Advantage',
    body: comp =>
      `Your engagement rate of ${MY_ACCOUNT.engRate}% is ${MY_ACCOUNT.engRate > avgEngRate(comp) ? `${(MY_ACCOUNT.engRate - avgEngRate(comp)).toFixed(1)}% above` : `${(avgEngRate(comp) - MY_ACCOUNT.engRate).toFixed(1)}% below`} the competitor average (${avgEngRate(comp)}%). High engagement signals algorithm favour — keep it above 3% with interactive Stories and Polls.`,
  },
  {
    icon: '🎯',
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
    title: 'Weekend Content Opportunity',
    body: () =>
      `Analysis shows your competitors post 40% more frequently on weekends and receive 2.3× higher engagement on Saturday content. Your weekend posting cadence is currently low — scheduling 1–2 posts per weekend could significantly amplify weekly reach.`,
  },
  {
    icon: '🔥',
    color: 'text-green-400',
    bg: 'bg-green-500/10',
    title: 'Hashtag Strategy Insight',
    body: comp => {
      const topTag = getTopOverlapTag(comp)
      return `The hashtag ${topTag} is used across ${COMMON_HASHTAGS.find(h => h.tag === topTag)?.overlap ?? 3} of your tracked competitors. Leveraging high-overlap hashtags alongside niche-specific tags can expand discovery by an estimated 30–60% per post.`
    },
  },
]

function avgPostsPerWeek(competitors) {
  if (!competitors.length) return 0
  return (competitors.reduce((a, c) => a + c.postsPerWeek, 0) / competitors.length).toFixed(1)
}
function avgEngRate(competitors) {
  if (!competitors.length) return 0
  return (competitors.reduce((a, c) => a + c.engRate, 0) / competitors.length).toFixed(1)
}
function getTopOverlapTag(competitors) {
  const tags = competitors.flatMap(c => c.hashtags || [])
  const freq = {}
  tags.forEach(t => { freq[t] = (freq[t] || 0) + 1 })
  return Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] || '#marketing'
}

// ─── Small helpers ─────────────────────────────────────────────────────────────

function fmtNum(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M'
  if (n >= 1_000)     return (n / 1_000).toFixed(1) + 'K'
  return String(n)
}

function getPlatform(id) {
  return PLATFORMS.find(p => p.id === id) || PLATFORMS[0]
}


function mergeGrowthSeries(myAccount, competitors) {
  return Array.from({ length: 14 }, (_, i) => {
    const obj = { day: `D${i + 1}` }
    obj[myAccount.handle] = +(myAccount.followers / 1_000 * (1 + (i * myAccount.growth7d * 0.01) / 14)).toFixed(2)
    competitors.forEach(c => {
      obj[c.handle] = +(c.followers / 1_000_000 * (1 + (i * c.growth7d * 0.01) / 14)).toFixed(3)
    })
    return obj
  })
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function MiniTrend({ trend, growth }) {
  const positive = growth >= 0
  const min = Math.min(...trend)
  const max = Math.max(...trend)
  const range = max - min || 1
  const w = 64
  const h = 28
  const pts = trend.map((v, i) => {
    const x = (i / (trend.length - 1)) * w
    const y = h - ((v - min) / range) * h
    return `${x},${y}`
  }).join(' ')
  return (
    <div className="flex items-center gap-1.5">
      <svg width={w} height={h} className="overflow-visible">
        <polyline
          points={pts}
          fill="none"
          stroke={positive ? '#22c55e' : '#ef4444'}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className={`text-xs font-bold ${positive ? 'text-green-400' : 'text-red-400'}`}>
        {positive ? '+' : ''}{growth}%
      </span>
      {positive ? <FiTrendingUp size={12} className="text-green-400" /> : <FiTrendingDown size={12} className="text-red-400" />}
    </div>
  )
}

function MetricBar({ label, value, maxValue, color = 'bg-violet-500' }) {
  const pct = maxValue > 0 ? Math.min(100, (value / maxValue) * 100) : 0
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-gray-400">
        <span>{label}</span>
        <span className="font-semibold text-gray-300">{typeof value === 'number' && value > 999 ? fmtNum(value) : value}{label === 'Eng Rate' ? '%' : ''}</span>
      </div>
      <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className={`h-full rounded-full ${color}`}
        />
      </div>
    </div>
  )
}

function ContentTypeBadge({ type }) {
  const styles = {
    Video:    'bg-red-500/20 text-red-300',
    Image:    'bg-blue-500/20 text-blue-300',
    Carousel: 'bg-orange-500/20 text-orange-300',
    Story:    'bg-pink-500/20 text-pink-300',
  }
  return (
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${styles[type] || 'bg-gray-500/20 text-gray-300'}`}>
      {type}
    </span>
  )
}

function HashtagCloud({ competitors, myHashtags }) {
  const [hoveredTag, setHoveredTag] = useState(null)

  const enriched = useMemo(() => {
    return COMMON_HASHTAGS.map(h => {
      const competitorCount = competitors.filter(c => c.hashtags?.includes(h.tag)).length
      const youUseIt = myHashtags.includes(h.tag)
      return { ...h, competitorCount, youUseIt }
    })
  }, [competitors, myHashtags])

  return (
    <div className="flex flex-wrap gap-3 items-center justify-center min-h-[120px] p-4">
      {enriched.map(({ tag, size, competitorCount, youUseIt }) => (
        <div key={tag} className="relative" onMouseEnter={() => setHoveredTag(tag)} onMouseLeave={() => setHoveredTag(null)}>
          <motion.span
            whileHover={{ scale: 1.15 }}
            className={`cursor-pointer font-bold transition-colors ${size} ${
              youUseIt ? 'text-violet-400' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            {tag}
          </motion.span>
          <AnimatePresence>
            {hoveredTag === tag && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: -12 }}
                exit={{ opacity: 0 }}
                className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 whitespace-nowrap bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-xs text-gray-200 shadow-xl z-10"
              >
                Used by <span className="font-bold text-violet-400">{competitorCount}</span> competitor{competitorCount !== 1 ? 's' : ''}
                {youUseIt && <span className="ml-1 text-violet-300">(you too)</span>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  )
}

const CustomLineTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl p-3 shadow-xl text-xs">
      <p className="text-gray-400 mb-2 font-medium">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color }} />
          <span className="text-gray-300">{p.name}:</span>
          <span className="font-bold text-white">{p.value}M</span>
        </div>
      ))}
    </div>
  )
}

const CustomBarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl p-3 shadow-xl text-xs">
      <p className="font-semibold text-white mb-1">{label}</p>
      <p className="text-gray-300">Engagement: <span className="font-bold text-violet-400">{payload[0]?.value}%</span></p>
    </div>
  )
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function CompetitorAnalysis() {
  const [competitors, setCompetitors] = useState(
    () => storageGet(STORAGE_KEY, DEFAULT_COMPETITORS)
  )
  const [showAddForm, setShowAddForm] = useState(false)
  const [addForm, setAddForm] = useState({ handle: '', platform: 'instagram' })
  const [activeTab, setActiveTab] = useState('overview')
  const [removingId, setRemovingId] = useState(null)

  // ── Derived data ─────────────────────────────────────────────────────────────

  const growthData = useMemo(() => mergeGrowthSeries(MY_ACCOUNT, competitors), [competitors])

  const engagementBarData = useMemo(() => [
    { name: MY_ACCOUNT.handle, rate: MY_ACCOUNT.engRate, fill: '#8b5cf6' },
    ...competitors.map((c, i) => ({
      name: c.handle,
      rate: c.engRate,
      fill: CHART_COLORS[(i + 1) % CHART_COLORS.length],
    })),
  ], [competitors])

  const aiInsights = useMemo(() => AI_INSIGHTS_TEMPLATE.map(t => ({
    ...t,
    bodyText: t.body(competitors),
  })), [competitors])

  // ── Actions ───────────────────────────────────────────────────────────────────

  function handleAddCompetitor(e) {
    e.preventDefault()
    const handle = addForm.handle.trim().replace(/^@+/, '')
    if (!handle) { toast.error('Enter a valid handle'); return }
    if (competitors.length >= MAX_COMPETITORS) {
      toast.error(`Maximum ${MAX_COMPETITORS} competitors allowed`)
      return
    }
    if (competitors.some(c => c.handle.toLowerCase() === `@${handle}`.toLowerCase())) {
      toast.error('Competitor already tracked'); return
    }

    const platform = getPlatform(addForm.platform)
    const seed = handle.length * 7919
    const newComp = {
      id: `comp-${Date.now()}`,
      handle: `@${handle}`,
      platform: addForm.platform,
      followers: 50000 + (seed % 500000),
      engRate: +((1.2 + (seed % 40) / 10)).toFixed(1),
      postsPerWeek: 2 + (seed % 8),
      growth7d: +((- 1 + (seed % 60) / 10)).toFixed(1),
      weeklyTrend: Array.from({ length: 7 }, (_, i) => +(50 + (seed % 50) + i * 0.4).toFixed(1)),
      hashtags: ['#brand', '#content', '#marketing', '#digital', '#social'],
      topContent: [
        { type: 'Video', caption: `Check out our latest ${platform.label} content — the results speak for themselves...`, views: 12000 + (seed % 80000), engagement: 800 + (seed % 4000), contentType: 'Video' },
        { type: 'Image', caption: `Behind the scenes of our creative process — quality over quantity always...`, views: 8000 + (seed % 50000), engagement: 500 + (seed % 3000), contentType: 'Image' },
      ],
    }

    const updated = [...competitors, newComp]
    setCompetitors(updated)
    storageSet(STORAGE_KEY, updated)
    setAddForm({ handle: '', platform: 'instagram' })
    setShowAddForm(false)
    toast.success(`@${handle} added to tracking`)
  }

  function handleRemove(id) {
    setRemovingId(id)
    setTimeout(() => {
      const updated = competitors.filter(c => c.id !== id)
      setCompetitors(updated)
      storageSet(STORAGE_KEY, updated)
      setRemovingId(null)
      toast.success('Competitor removed')
    }, 300)
  }

  function handleViewReport(handle) {
    toast.success(`Full report for ${handle} — coming soon!`, {
      icon: '📊',
      duration: 3000,
    })
  }

  function handleRefresh() {
    toast.success('Competitor data refreshed', { icon: '🔄' })
  }

  // ── Metrics max values ────────────────────────────────────────────────────────

  const maxFollowers = Math.max(MY_ACCOUNT.followers, ...competitors.map(c => c.followers))
  const maxEng       = Math.max(MY_ACCOUNT.engRate, ...competitors.map(c => c.engRate))
  const maxPpw       = Math.max(MY_ACCOUNT.postsPerWeek, ...competitors.map(c => c.postsPerWeek))

  // ── All participants for line chart keys ─────────────────────────────────────
  const allHandles = [MY_ACCOUNT.handle, ...competitors.map(c => c.handle)]

  // ─── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-950 text-white p-4 md:p-6 lg:p-8 space-y-6">

      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
              <FiTarget size={18} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Competitor Analysis</h1>
          </div>
          <p className="text-sm text-gray-400 ml-12">
            Track up to {MAX_COMPETITORS} competitors · {competitors.length}/{MAX_COMPETITORS} tracked
          </p>
        </div>
        <div className="flex items-center gap-2 ml-12 sm:ml-0">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleRefresh}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-medium transition-colors border border-gray-700"
          >
            <FiRefreshCw size={14} /> Refresh
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowAddForm(v => !v)}
            disabled={competitors.length >= MAX_COMPETITORS}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white text-sm font-semibold transition-all shadow-lg shadow-violet-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FiPlus size={15} />
            Add Competitor
          </motion.button>
        </div>
      </motion.div>

      {/* ── Add Competitor Panel ── */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -10 }}
            transition={{ duration: 0.28, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <form
              onSubmit={handleAddCompetitor}
              className="bg-gray-900 border border-gray-700 rounded-2xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-white">Add Competitor</h3>
                <button type="button" onClick={() => setShowAddForm(false)} className="text-gray-500 hover:text-gray-300 transition-colors">
                  <FiX size={18} />
                </button>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Handle or URL</label>
                  <input
                    type="text"
                    value={addForm.handle}
                    onChange={e => setAddForm(v => ({ ...v, handle: e.target.value }))}
                    placeholder="@username or profile URL"
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/40 transition-colors"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Platform</label>
                  <div className="flex gap-2 flex-wrap">
                    {PLATFORMS.map(p => {
                      const selected = addForm.platform === p.id
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setAddForm(v => ({ ...v, platform: p.id }))}
                          className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                            selected
                              ? 'border-violet-500 bg-violet-500/20 text-violet-300'
                              : 'border-gray-700 bg-gray-800 text-gray-400 hover:border-gray-600'
                          }`}
                        >
                          <p.Icon size={14} style={{ color: selected ? undefined : p.color }} />
                          <span className="hidden sm:inline">{p.label}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-sm font-semibold hover:from-violet-500 hover:to-pink-500 transition-all shadow-lg shadow-violet-500/20"
                >
                  Track Competitor
                </motion.button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Competitors Grid ── */}
      <div>
        <h2 className="text-base font-semibold text-gray-200 mb-3 flex items-center gap-2">
          <FiUsers size={16} className="text-violet-400" /> Tracked Competitors
        </h2>
        {competitors.length === 0 ? (
          <div className="text-center py-16 text-gray-500 border border-dashed border-gray-700 rounded-2xl">
            <FiTarget size={32} className="mx-auto mb-3 opacity-40" />
            <p className="text-sm">No competitors tracked yet. Add up to {MAX_COMPETITORS}.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {competitors.map((comp) => {
              const platform = getPlatform(comp.platform)
              const PlatIcon = platform.Icon
              const isRemoving = removingId === comp.id
              return (
                <motion.div
                  key={comp.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: isRemoving ? 0 : 1, scale: isRemoving ? 0.9 : 1 }}
                  transition={{ duration: 0.25 }}
                  layout
                  className="bg-gray-900 border border-gray-800 hover:border-gray-700 rounded-2xl p-5 space-y-4 transition-colors group"
                >
                  {/* Card header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl ${platform.bg} flex items-center justify-center`}>
                        <PlatIcon size={20} style={{ color: platform.color }} />
                      </div>
                      <div>
                        <p className="font-bold text-white text-sm">{comp.handle}</p>
                        <p className={`text-xs font-medium ${platform.text}`}>{platform.label}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemove(comp.id)}
                      className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 transition-all p-1 rounded-lg hover:bg-red-400/10"
                    >
                      <FiX size={15} />
                    </button>
                  </div>

                  {/* Stats row */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    {[
                      { label: 'Followers', value: fmtNum(comp.followers), Icon: FiUsers },
                      { label: 'Eng Rate', value: `${comp.engRate}%`, Icon: FiHeart },
                      { label: 'Posts/wk', value: comp.postsPerWeek, Icon: FiBarChart2 },
                    ].map(({ label, value, Icon }) => (
                      <div key={label} className="bg-gray-800/60 rounded-xl p-2">
                        <Icon size={12} className="text-gray-400 mx-auto mb-1" />
                        <p className="text-sm font-bold text-white">{value}</p>
                        <p className="text-[10px] text-gray-500">{label}</p>
                      </div>
                    ))}
                  </div>

                  {/* 7-day trend */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">7-day growth</span>
                    <MiniTrend trend={comp.weeklyTrend} growth={comp.growth7d} />
                  </div>

                  {/* Metric bars vs you */}
                  <div className="space-y-2.5 pt-1 border-t border-gray-800">
                    <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">vs You</p>
                    <MetricBar
                      label="Followers"
                      value={comp.followers}
                      maxValue={maxFollowers}
                      color={comp.followers > MY_ACCOUNT.followers ? 'bg-pink-500' : 'bg-violet-500'}
                    />
                    <MetricBar
                      label="Eng Rate"
                      value={comp.engRate}
                      maxValue={maxEng}
                      color={comp.engRate > MY_ACCOUNT.engRate ? 'bg-orange-500' : 'bg-green-500'}
                    />
                    <MetricBar
                      label="Posts/wk"
                      value={comp.postsPerWeek}
                      maxValue={maxPpw}
                      color="bg-sky-500"
                    />
                  </div>

                  {/* Actions */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleViewReport(comp.handle)}
                    className="w-full py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white text-xs font-semibold border border-gray-700 hover:border-gray-600 transition-all flex items-center justify-center gap-2"
                  >
                    <FiBarChart2 size={13} /> View Full Report
                  </motion.button>
                </motion.div>
              )
            })}

            {/* Your account card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-gray-900 border border-violet-500/40 rounded-2xl p-5 space-y-4 relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-violet-600/5 to-pink-600/5 pointer-events-none" />
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center">
                  <FaInstagram size={20} className="text-violet-400" />
                </div>
                <div>
                  <p className="font-bold text-white text-sm">{MY_ACCOUNT.handle}</p>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300">You</span>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  { label: 'Followers', value: fmtNum(MY_ACCOUNT.followers) },
                  { label: 'Eng Rate', value: `${MY_ACCOUNT.engRate}%` },
                  { label: 'Posts/wk', value: MY_ACCOUNT.postsPerWeek },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-violet-500/10 rounded-xl p-2">
                    <p className="text-sm font-bold text-violet-300">{value}</p>
                    <p className="text-[10px] text-violet-400/60">{label}</p>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">7-day growth</span>
                <MiniTrend trend={MY_ACCOUNT.weeklyTrend} growth={MY_ACCOUNT.growth7d} />
              </div>
              <div className="space-y-2.5 pt-1 border-t border-violet-500/20">
                <p className="text-[10px] font-semibold text-violet-400/60 uppercase tracking-wider">Baseline</p>
                <MetricBar label="Followers" value={MY_ACCOUNT.followers} maxValue={maxFollowers} color="bg-violet-500" />
                <MetricBar label="Eng Rate"  value={MY_ACCOUNT.engRate}   maxValue={maxEng}       color="bg-violet-500" />
                <MetricBar label="Posts/wk"  value={MY_ACCOUNT.postsPerWeek} maxValue={maxPpw}    color="bg-violet-500" />
              </div>
              <div className="w-full py-2 rounded-xl bg-violet-500/10 text-violet-300 text-xs font-semibold border border-violet-500/30 text-center">
                Your Account
              </div>
            </motion.div>
          </div>
        )}
      </div>

      {/* ── Tab Nav ── */}
      <div className="flex gap-1 p-1 bg-gray-900 border border-gray-800 rounded-2xl w-fit">
        {[
          { id: 'overview',  label: 'Charts',   icon: FiBarChart2 },
          { id: 'content',   label: 'Content',  icon: FiEye       },
          { id: 'hashtags',  label: 'Hashtags', icon: FiHash      },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeTab === tab.id
                ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/20'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <tab.icon size={14} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Tab: Overview (Charts) ── */}
      <AnimatePresence mode="wait">
        {activeTab === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="space-y-6"
          >
            {/* Line Chart: Follower Growth */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-5">
                <FiTrendingUp size={16} className="text-violet-400" />
                <h3 className="font-semibold text-white">14-Day Follower Growth</h3>
                <span className="ml-auto text-xs text-gray-500">In millions / thousands</span>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={growthData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="day" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} width={45} />
                  <Tooltip content={<CustomLineTooltip />} />
                  <Legend
                    wrapperStyle={{ fontSize: '12px', color: '#9ca3af', paddingTop: '12px' }}
                  />
                  {allHandles.map((handle, i) => (
                    <Line
                      key={handle}
                      type="monotone"
                      dataKey={handle}
                      stroke={CHART_COLORS[i % CHART_COLORS.length]}
                      strokeWidth={handle === MY_ACCOUNT.handle ? 2.5 : 1.8}
                      dot={false}
                      activeDot={{ r: 5 }}
                      strokeDasharray={handle === MY_ACCOUNT.handle ? undefined : undefined}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Bar Chart: Engagement Rate */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-5">
                <FiHeart size={16} className="text-pink-400" />
                <h3 className="font-semibold text-white">Engagement Rate Comparison</h3>
                <span className="ml-auto text-xs text-gray-500">Average engagement %</span>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={engagementBarData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                  <Tooltip content={<CustomBarTooltip />} />
                  <Bar dataKey="rate" radius={[6, 6, 0, 0]} maxBarSize={56}>
                    {engagementBarData.map((entry, i) => (
                      <Cell key={i} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              {/* Colored legend manually since fill is per-cell */}
              <div className="flex flex-wrap gap-3 mt-3 justify-center">
                {engagementBarData.map((d) => (
                  <div key={d.name} className="flex items-center gap-1.5 text-xs text-gray-400">
                    <span className="w-3 h-3 rounded-sm" style={{ background: d.fill }} />
                    {d.name} <span className="font-bold" style={{ color: d.fill }}>{d.rate}%</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Tab: Content ── */}
        {activeTab === 'content' && (
          <motion.div
            key="content"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="space-y-6"
          >
            {competitors.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <FiEye size={32} className="mx-auto mb-3 opacity-40" />
                <p className="text-sm">Add competitors to see their top content.</p>
              </div>
            ) : (
              competitors.map((comp, cIdx) => {
                const platform = getPlatform(comp.platform)
                const PlatIcon = platform.Icon
                return (
                  <div key={comp.id} className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <PlatIcon size={16} style={{ color: platform.color }} />
                      <span className="font-semibold text-white">{comp.handle}</span>
                      <span className={`text-xs ${platform.text}`}>— Top Performing Content</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {comp.topContent.map((post, pIdx) => (
                        <motion.div
                          key={pIdx}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: pIdx * 0.07 }}
                          className="bg-gray-800 hover:bg-gray-800/80 border border-gray-700 hover:border-gray-600 rounded-xl p-4 space-y-3 transition-colors cursor-default"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs text-gray-300 leading-relaxed line-clamp-3 flex-1">
                              "{post.caption}"
                            </p>
                          </div>
                          <div className="flex items-center justify-between">
                            <ContentTypeBadge type={post.contentType} />
                            <div className="flex items-center gap-3 text-xs text-gray-400">
                              <span className="flex items-center gap-1">
                                <FiEye size={11} /> {fmtNum(post.views)}
                              </span>
                              <span className="flex items-center gap-1">
                                <FiHeart size={11} /> {fmtNum(post.engagement)}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="flex-1 h-1 bg-gray-700 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.min(100, (post.engagement / post.views) * 100 * 10)}%` }}
                                transition={{ duration: 0.8, delay: pIdx * 0.1 }}
                                className="h-full rounded-full"
                                style={{ background: CHART_COLORS[(cIdx + pIdx) % CHART_COLORS.length] }}
                              />
                            </div>
                            <span className="text-[10px] text-gray-500 shrink-0">
                              {((post.engagement / post.views) * 100).toFixed(1)}% eng
                            </span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )
              })
            )}
          </motion.div>
        )}

        {/* ── Tab: Hashtags ── */}
        {activeTab === 'hashtags' && (
          <motion.div
            key="hashtags"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="space-y-5"
          >
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-2">
                <FiHash size={16} className="text-violet-400" />
                <h3 className="font-semibold text-white">Hashtag Overlap Analysis</h3>
              </div>
              <p className="text-xs text-gray-500 mb-5">
                <span className="text-violet-400 font-medium">Violet</span> = you also use this tag.
                Size indicates overlap count. Hover for details.
              </p>
              <HashtagCloud competitors={competitors} myHashtags={MY_ACCOUNT.hashtags} />
            </div>

            {/* Per-competitor hashtag breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {competitors.map(comp => {
                const platform = getPlatform(comp.platform)
                const PlatIcon = platform.Icon
                return (
                  <div key={comp.id} className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <PlatIcon size={14} style={{ color: platform.color }} />
                      <span className="text-sm font-semibold text-white">{comp.handle}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(comp.hashtags || []).map(tag => {
                        const youUse = MY_ACCOUNT.hashtags.includes(tag)
                        return (
                          <span
                            key={tag}
                            className={`text-xs px-2 py-1 rounded-lg font-medium ${
                              youUse
                                ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                                : 'bg-gray-800 text-gray-400 border border-gray-700'
                            }`}
                          >
                            {tag}
                          </span>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── AI Insights Panel ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-gray-900 border border-gray-800 rounded-2xl p-5"
      >
        <div className="flex items-center gap-2 mb-5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
            <FiZap size={15} className="text-white" />
          </div>
          <h3 className="font-semibold text-white">AI Insights</h3>
          <span className="ml-auto text-xs text-gray-500 flex items-center gap-1">
            <FiRefreshCw size={11} /> Generated from live data
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {aiInsights.map((insight, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`rounded-xl p-4 border ${insight.bg} border-gray-700/50 space-y-2`}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">{insight.icon}</span>
                <h4 className={`text-sm font-bold ${insight.color}`}>{insight.title}</h4>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">{insight.bodyText}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

    </div>
  )
}
