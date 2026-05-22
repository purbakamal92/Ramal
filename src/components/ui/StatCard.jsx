import { motion } from 'framer-motion'
import { FiYoutube, FiInstagram, FiEye, FiHeart, FiTrendingUp, FiTrendingDown } from 'react-icons/fi'

const iconMap = {
  youtube: FiYoutube,
  instagram: FiInstagram,
  eye: FiEye,
  heart: FiHeart,
}

const colorMap = {
  red: { bg: 'bg-red-500/10', text: 'text-red-500', border: 'border-red-500/20' },
  pink: { bg: 'bg-pink-500/10', text: 'text-pink-500', border: 'border-pink-500/20' },
  blue: { bg: 'bg-blue-500/10', text: 'text-blue-500', border: 'border-blue-500/20' },
  purple: { bg: 'bg-violet-500/10', text: 'text-violet-500', border: 'border-violet-500/20' },
}

export default function StatCard({ stat, index = 0 }) {
  const Icon = iconMap[stat.icon] || FiEye
  const colors = colorMap[stat.color] || colorMap.purple
  const isUp = stat.trend === 'up'

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -4, scale: 1.02 }}
      className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm hover:shadow-xl hover:shadow-violet-500/10 transition-all duration-300 cursor-default"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl ${colors.bg} ${colors.border} border`}>
          <Icon size={22} className={colors.text} />
        </div>
        <span className={`flex items-center gap-1 text-sm font-medium ${isUp ? 'text-green-400' : 'text-red-400'}`}>
          {isUp ? <FiTrendingUp size={14} /> : <FiTrendingDown size={14} />}
          {stat.change}
        </span>
      </div>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{stat.label}</p>
      <p className="text-3xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
    </motion.div>
  )
}
