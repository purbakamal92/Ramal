import { Outlet, Link } from 'react-router-dom'
import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { FiZap } from 'react-icons/fi'

const BUBBLES = [
  { w: 380, h: 380, l: 10,  t: 5  },
  { w: 200, h: 200, l: 55,  t: 60 },
  { w: 280, h: 280, l: 70,  t: 20 },
  { w: 160, h: 160, l: 30,  t: 75 },
  { w: 320, h: 320, l: 5,   t: 40 },
  { w: 120, h: 120, l: 80,  t: 70 },
]

export default function AuthLayout() {
  const bubbles = useMemo(() => BUBBLES, [])

  return (
    <div className="min-h-screen bg-gray-950 flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-violet-900 via-purple-900 to-pink-900 relative overflow-hidden">
        <div className="absolute inset-0">
          {bubbles.map((b, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-white/5"
              style={{ width: b.w, height: b.h, left: `${b.l}%`, top: `${b.t}%` }}
              animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 4 + i, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
        </div>
        <div className="relative z-10 flex flex-col justify-center px-12">
          <Link to="/" className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur flex items-center justify-center border border-white/20">
              <FiZap className="text-white" size={22} />
            </div>
            <span className="text-2xl font-bold text-white">Ramal</span>
          </Link>
          <h2 className="text-5xl font-bold text-white leading-tight mb-6">
            Supercharge Your<br />
            <span className="bg-gradient-to-r from-pink-400 to-violet-400 bg-clip-text text-transparent">
              Content Strategy
            </span>
          </h2>
          <p className="text-white/70 text-lg leading-relaxed">
            Join 50,000+ creators using AI to generate viral content, grow their audiences, and automate their social media presence.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-4">
            {[
              { value: '50K+', label: 'Creators' },
              { value: '2M+', label: 'Posts Generated' },
              { value: '124%', label: 'Avg. Growth' },
            ].map(stat => (
              <div key={stat.label} className="bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/10">
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-white/60 text-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center">
              <FiZap className="text-white" size={18} />
            </div>
            <span className="text-xl font-bold text-white">Ramal</span>
          </div>
          <Outlet />
        </motion.div>
      </div>
    </div>
  )
}
