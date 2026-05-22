import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { engagementData } from '../../data/dummy'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-3 shadow-xl">
        <p className="text-gray-400 text-sm mb-2">{label}</p>
        {payload.map((entry) => (
          <p key={entry.name} className="text-sm font-medium" style={{ color: entry.color }}>
            {entry.name}: {entry.value.toLocaleString()}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function EngagementChart() {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={engagementData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }} barSize={8} barGap={4}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
        <XAxis dataKey="day" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => (v / 1000).toFixed(1) + 'K'} />
        <Tooltip content={<CustomTooltip />} />
        <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: '#9ca3af', fontSize: 12 }}>{v}</span>} />
        <Bar dataKey="likes" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Likes" />
        <Bar dataKey="comments" fill="#ec4899" radius={[4, 4, 0, 0]} name="Comments" />
        <Bar dataKey="shares" fill="#06b6d4" radius={[4, 4, 0, 0]} name="Shares" />
      </BarChart>
    </ResponsiveContainer>
  )
}
