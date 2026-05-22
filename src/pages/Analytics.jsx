import { motion } from 'framer-motion'
import { FiTrendingUp, FiUsers, FiEye, FiHeart, FiArrowUp } from 'react-icons/fi'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, PieChart, Pie, Cell, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid, Legend } from 'recharts'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'

const radarData = [
  { subject: 'Content Quality', A: 88 },
  { subject: 'Posting Frequency', A: 72 },
  { subject: 'Engagement Rate', A: 65 },
  { subject: 'SEO Optimization', A: 80 },
  { subject: 'Audience Retention', A: 78 },
  { subject: 'Thumbnail CTR', A: 82 },
]

const audienceData = [
  { name: '18-24', value: 28, color: '#8b5cf6' },
  { name: '25-34', value: 42, color: '#ec4899' },
  { name: '35-44', value: 18, color: '#06b6d4' },
  { name: '45+', value: 12, color: '#f59e0b' },
]

const retentionData = [
  { time: '0s', retention: 100 },
  { time: '30s', retention: 72 },
  { time: '1m', retention: 58 },
  { time: '2m', retention: 48 },
  { time: '3m', retention: 41 },
  { time: '5m', retention: 35 },
  { time: '8m', retention: 28 },
  { time: '10m', retention: 22 },
]

const topContent = [
  { title: 'AI Tools for Creators 2025', views: '124K', watchTime: '8.2h', ctr: '12.4%', revenue: '$840' },
  { title: 'How I Got My First 10K Subs', views: '89K', watchTime: '6.1h', ctr: '9.8%', revenue: '$620' },
  { title: 'Viral Content Formula', views: '76K', watchTime: '5.4h', ctr: '11.2%', revenue: '$530' },
  { title: 'YouTube Algorithm Explained', views: '68K', watchTime: '4.9h', ctr: '8.6%', revenue: '$475' },
]

export default function Analytics() {
  return (
    <div className="p-6 space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Reach', value: '3.8M', change: '+28%', icon: FiEye, color: 'text-blue-400 bg-blue-400/10' },
          { label: 'New Followers', value: '+12.4K', change: '+18%', icon: FiUsers, color: 'text-violet-400 bg-violet-400/10' },
          { label: 'Avg. Engagement', value: '6.8%', change: '+1.2%', icon: FiHeart, color: 'text-pink-400 bg-pink-400/10' },
          { label: 'Growth Rate', value: '24%', change: 'MoM', icon: FiTrendingUp, color: 'text-green-400 bg-green-400/10' },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${item.color}`}>
              <item.icon size={18} />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{item.value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{item.label}</p>
            <div className="flex items-center gap-1 mt-2">
              <FiArrowUp size={12} className="text-green-400" />
              <span className="text-xs text-green-400 font-medium">{item.change}</span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Radar */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Performance Score</h3>
            <Badge variant="green">This Month</Badge>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#1f2937" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#6b7280', fontSize: 10 }} />
              <Radar name="Score" dataKey="A" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </Card>

        {/* Audience Demographics */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Audience Age</h3>
            <Badge variant="blue">Demographics</Badge>
          </div>
          <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie data={audienceData} cx="50%" cy="50%" innerRadius={50} outerRadius={70} dataKey="value" strokeWidth={0}>
                {audienceData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-3">
            {audienceData.map(d => (
              <div key={d.name} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                <span className="text-xs text-gray-400">{d.name}: <span className="text-gray-300 font-medium">{d.value}%</span></span>
              </div>
            ))}
          </div>
        </Card>

        {/* Audience Retention */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Audience Retention</h3>
            <Badge variant="yellow">YouTube</Badge>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={retentionData} margin={{ left: -20, right: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="time" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
              <Line type="monotone" dataKey="retention" stroke="#8b5cf6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Top content table */}
      <Card className="overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 dark:text-white">Top Performing Content</h3>
          <Button variant="outline" size="sm">Export CSV</Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                {['Content', 'Views', 'Watch Time', 'CTR', 'Revenue'].map(h => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {topContent.map((item, i) => (
                <motion.tr
                  key={item.title}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.08 }}
                  className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">{item.title}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{item.views}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{item.watchTime}</td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-green-400">{item.ctr}</span>
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-violet-400">{item.revenue}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

function Button({ children, variant, size }) {
  return (
    <button className={`inline-flex items-center gap-2 px-3 py-1.5 text-sm rounded-xl border border-violet-500 text-violet-400 hover:bg-violet-500/10 transition-colors`}>
      {children}
    </button>
  )
}
