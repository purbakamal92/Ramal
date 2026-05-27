import { motion } from 'framer-motion'
import { FiTrendingUp, FiCopy, FiMoreHorizontal, FiZap, FiClock, FiArrowRight } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import StatCard from '../components/ui/StatCard'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import GrowthChart from '../components/charts/GrowthChart'
import EngagementChart from '../components/charts/EngagementChart'
import { stats, trendingTopics, recentContent } from '../data/dummy'
import { copyToClipboard, getStatusColor, storageGet, STORAGE_KEYS } from '../utils/helpers'

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

// Best posting hour per day-of-week (Sun=0)
const BEST_HOUR = [14, 10, 11, 14, 12, 10, 12]

function AIInsights() {
  const published = storageGet(STORAGE_KEYS.PUBLISHED_POSTS, [])
  const now = new Date()
  const hour = now.getHours()
  const dayIdx = now.getDay()
  const bestHour = BEST_HOUR[dayIdx]
  const fmt = h => h === 0 ? '12am' : h < 12 ? `${h}am` : h === 12 ? '12pm' : `${h - 12}pm`
  const passed = hour >= bestHour

  const totalEng = published.reduce((acc, p) => {
    const an = p.analytics || {}
    return acc + (an.likes || 0) + (an.comments || 0) + (an.shares || 0)
  }, 0)

  const items = [
    passed
      ? { icon: '⏰', text: `Best window (${fmt(bestHour)}) has passed. Schedule a post for tomorrow!`, action: { label: 'Open Planner', to: '/planner' } }
      : { icon: '🟢', text: `Best time to post today is ${fmt(bestHour)}. You're in the window!`, action: { label: 'Create Post', to: '/create' } },
    published.length > 0
      ? { icon: '📊', text: `${published.length} posts published · ${totalEng.toLocaleString()} total engagements so far.`, action: { label: 'View Analytics', to: '/analytics' } }
      : { icon: '🚀', text: 'No posts yet. Publish your first post to start tracking analytics.', action: { label: 'Create Post', to: '/create' } },
    { icon: '💡', text: 'Cross-posting to 3+ platforms can increase total reach by up to 4×.', action: { label: 'Connect Accounts', to: '/social' } },
  ]

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100 dark:border-gray-800">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center">
          <FiZap size={13} className="text-white" />
        </div>
        <h3 className="font-semibold text-gray-900 dark:text-white text-sm">AI Insights</h3>
        <div className="flex items-center gap-1 ml-auto">
          <FiClock size={11} className="text-gray-400" />
          <span className="text-xs text-gray-400">Today</span>
        </div>
      </div>
      <div className="divide-y divide-gray-100 dark:divide-gray-800">
        {items.map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className="flex items-start gap-3 px-5 py-3.5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
          >
            <span className="text-base shrink-0 mt-0.5">{item.icon}</span>
            <p className="flex-1 text-sm text-gray-700 dark:text-gray-300 leading-snug">{item.text}</p>
            {item.action && (
              <Link
                to={item.action.to}
                className="shrink-0 flex items-center gap-1 text-xs font-semibold text-violet-500 hover:text-violet-400 transition-colors"
              >
                {item.action.label}
                <FiArrowRight size={11} />
              </Link>
            )}
          </motion.div>
        ))}
      </div>
    </Card>
  )
}

export default function Dashboard() {
  const profile = storageGet(STORAGE_KEYS.USER_PROFILE, {})
  const displayName = profile.name || profile.username || 'Creator'
  const planLabel = profile.plan || 'Free Plan'

  const handleCopy = async (text) => {
    await copyToClipboard(text)
    toast.success('Copied to clipboard!')
  }

  return (
    <div className="p-6 space-y-6">
      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 p-6 text-white"
      >
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-white/10"
              style={{ width: 120 + i * 80, height: 120 + i * 80, right: -40 + i * 30, top: -60 + i * 20 }}
            />
          ))}
        </div>
        <div className="relative">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <p className="text-white/70 text-sm mb-1">{getGreeting()},</p>
              <h2 className="text-2xl font-bold">{displayName} 👋</h2>
              <p className="text-white/80 mt-1.5 text-sm max-w-md">
                Your AI-powered social media command center is ready. Let's create something great today.
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-xl border border-white/20 shrink-0">
              <FiTrendingUp size={16} />
              <span className="text-sm font-semibold">{planLabel}</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <StatCard key={stat.id} stat={stat} index={i} />
        ))}
      </div>

      {/* AI Insights */}
      <AIInsights />

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Followers Growth</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Last 7 months</p>
            </div>
            <Badge variant="green">+12.3%</Badge>
          </div>
          <GrowthChart />
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Engagement This Week</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Likes, Comments & Shares</p>
            </div>
            <Badge variant="purple">7 days</Badge>
          </div>
          <EngagementChart />
        </Card>
      </div>

      {/* Recent content + trending */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800">
              <h3 className="font-semibold text-gray-900 dark:text-white">Recent Content</h3>
              <button className="text-violet-500 text-sm hover:underline">View all</button>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {recentContent.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white text-xs font-bold shrink-0 ${
                    item.platform === 'YouTube' ? 'bg-red-500' :
                    item.platform === 'Instagram' ? 'bg-pink-500' :
                    item.platform === 'TikTok' ? 'bg-black dark:bg-gray-700' : 'bg-blue-500'
                  }`}>
                    {item.platform[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{item.title}</p>
                    <p className="text-xs text-gray-500">{item.views} views · {item.likes} likes</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(item.status)}`}>
                    {item.status}
                  </span>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleCopy(item.title)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-violet-500">
                      <FiCopy size={14} />
                    </button>
                    <button className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400">
                      <FiMoreHorizontal size={14} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>
        </div>

        {/* Trending */}
        <Card className="overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800">
            <h3 className="font-semibold text-gray-900 dark:text-white">Trending Now</h3>
            <p className="text-xs text-gray-500 mt-0.5">Hot topics this week</p>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {trendingTopics.map((topic, i) => (
              <motion.div
                key={topic.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer group"
              >
                <span className="text-sm font-bold text-gray-300 dark:text-gray-600 w-5">
                  {i + 1}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-violet-500 transition-colors">
                    {topic.tag}
                  </p>
                  <p className="text-xs text-gray-500">{topic.posts} posts</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-green-400">{topic.growth}</p>
                  <Badge variant="gray" className="text-xs">{topic.category}</Badge>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
