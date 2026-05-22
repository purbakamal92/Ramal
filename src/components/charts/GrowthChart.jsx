import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { growthData } from '../../data/dummy'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-3 shadow-xl">
        <p className="text-gray-400 text-sm mb-2">{label}</p>
        {payload.map((entry) => (
          <p key={entry.name} className="text-sm font-medium" style={{ color: entry.color }}>
            {entry.name}: {(entry.value / 1000).toFixed(1)}K
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function GrowthChart() {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={growthData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
        <defs>
          <linearGradient id="youtube" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="instagram" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="tiktok" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
        <XAxis dataKey="month" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => (v / 1000).toFixed(0) + 'K'} />
        <Tooltip content={<CustomTooltip />} />
        <Legend iconType="circle" iconSize={8} formatter={(value) => <span style={{ color: '#9ca3af', fontSize: 12 }}>{value}</span>} />
        <Area type="monotone" dataKey="youtube" stroke="#ef4444" strokeWidth={2} fill="url(#youtube)" name="YouTube" />
        <Area type="monotone" dataKey="instagram" stroke="#ec4899" strokeWidth={2} fill="url(#instagram)" name="Instagram" />
        <Area type="monotone" dataKey="tiktok" stroke="#8b5cf6" strokeWidth={2} fill="url(#tiktok)" name="TikTok" />
      </AreaChart>
    </ResponsiveContainer>
  )
}
