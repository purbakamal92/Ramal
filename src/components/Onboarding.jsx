import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { FiArrowRight, FiCheck, FiZap, FiCalendar, FiShare2, FiX } from 'react-icons/fi'
import { storageGet, storageSet, STORAGE_KEYS } from '../utils/helpers'

const NICHES = [
  { id: 'lifestyle',  label: 'Lifestyle',    emoji: '✨' },
  { id: 'tech',       label: 'Tech',         emoji: '💻' },
  { id: 'fitness',    label: 'Fitness',      emoji: '💪' },
  { id: 'fashion',    label: 'Fashion',      emoji: '👗' },
  { id: 'food',       label: 'Food',         emoji: '🍽️' },
  { id: 'travel',     label: 'Travel',       emoji: '🌍' },
  { id: 'business',   label: 'Business',     emoji: '📈' },
  { id: 'gaming',     label: 'Gaming',       emoji: '🎮' },
  { id: 'music',      label: 'Music',        emoji: '🎵' },
  { id: 'education',  label: 'Education',    emoji: '📚' },
  { id: 'beauty',     label: 'Beauty',       emoji: '💄' },
  { id: 'nature',     label: 'Nature',       emoji: '🌿' },
]

const QUICK_STARTS = [
  { icon: FiZap,      label: 'Create my first post', path: '/create',   desc: 'Write and publish content right now' },
  { icon: FiCalendar, label: 'Plan my content week',  path: '/planner',  desc: 'Schedule posts for the next 7 days' },
  { icon: FiShare2,   label: 'Connect my accounts',   path: '/social',   desc: 'Link Instagram, TikTok, YouTube & more' },
]

const STEP_COUNT = 3

export default function Onboarding({ onDone }) {
  const navigate = useNavigate()
  const stored = storageGet(STORAGE_KEYS.USER_PROFILE, {})

  const [step, setStep]   = useState(0)
  const [name, setName]   = useState(stored.name || '')
  const [niche, setNiche] = useState(stored.niche || '')

  function finish(path) {
    storageSet(STORAGE_KEYS.USER_PROFILE, { ...stored, name: name.trim() || stored.name, niche })
    storageSet('ramal:onboarded', true)
    onDone()
    if (path) navigate(path)
  }

  function skip() {
    storageSet('ramal:onboarded', true)
    onDone()
  }

  const canNext0 = name.trim().length > 0
  const canNext1 = niche !== ''

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-md px-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        className="w-full max-w-md bg-gray-900 border border-gray-700/60 rounded-3xl shadow-2xl overflow-hidden"
      >
        {/* Progress bar */}
        <div className="h-1 bg-gray-800">
          <motion.div
            animate={{ width: `${((step + 1) / STEP_COUNT) * 100}%` }}
            transition={{ duration: 0.4 }}
            className="h-full bg-gradient-to-r from-violet-500 to-pink-500"
          />
        </div>

        <div className="p-6">
          {/* Skip */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex gap-1.5">
              {Array.from({ length: STEP_COUNT }).map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full transition-all ${
                    i <= step ? 'bg-violet-500 w-5' : 'bg-gray-700 w-3'
                  }`}
                />
              ))}
            </div>
            <button
              onClick={skip}
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-300 transition-colors"
            >
              <FiX size={12} /> Skip setup
            </button>
          </div>

          <AnimatePresence mode="wait">
            {/* Step 0 — Welcome */}
            {step === 0 && (
              <motion.div
                key="step0"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center mb-4">
                    <FiZap size={22} className="text-white" />
                  </div>
                  <h2 className="text-xl font-bold text-white">Welcome to Ramal</h2>
                  <p className="text-gray-400 text-sm mt-1">Your AI-powered social media operating system. Let's get you set up in 60 seconds.</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">What should we call you?</label>
                  <input
                    autoFocus
                    value={name}
                    onChange={e => setName(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && canNext0 && setStep(1)}
                    placeholder="Your name or creator handle"
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/20 transition-colors"
                  />
                </div>
                <button
                  onClick={() => setStep(1)}
                  disabled={!canNext0}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
                >
                  Continue <FiArrowRight size={15} />
                </button>
              </motion.div>
            )}

            {/* Step 1 — Niche */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div>
                  <h2 className="text-xl font-bold text-white">What's your niche, {name.split(' ')[0]}?</h2>
                  <p className="text-gray-400 text-sm mt-1">This helps Ramal AI give you more relevant suggestions and content ideas.</p>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {NICHES.map(n => (
                    <button
                      key={n.id}
                      onClick={() => setNiche(n.id)}
                      className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 text-sm transition-all ${
                        niche === n.id
                          ? 'border-violet-500 bg-violet-500/15 text-white'
                          : 'border-gray-700 bg-gray-800/50 text-gray-400 hover:border-gray-600 hover:text-gray-200'
                      }`}
                    >
                      <span className="text-xl">{n.emoji}</span>
                      <span className="text-xs font-medium">{n.label}</span>
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setStep(0)}
                    className="px-4 py-3 rounded-xl bg-gray-800 text-gray-300 hover:bg-gray-700 text-sm font-medium transition-colors"
                  >
                    Back
                  </button>
                  <button
                    onClick={() => setStep(2)}
                    disabled={!canNext1}
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
                  >
                    Continue <FiArrowRight size={15} />
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 2 — Quick start */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                      <FiCheck size={11} className="text-white" />
                    </div>
                    <span className="text-green-400 text-xs font-semibold">You're all set, {name.split(' ')[0]}!</span>
                  </div>
                  <h2 className="text-xl font-bold text-white">Where do you want to start?</h2>
                  <p className="text-gray-400 text-sm mt-1">Jump right in — everything auto-saves as you work.</p>
                </div>
                <div className="space-y-2">
                  {QUICK_STARTS.map(({ icon: Icon, label, path, desc }) => (
                    <button
                      key={path}
                      onClick={() => finish(path)}
                      className="w-full flex items-center gap-4 p-4 rounded-xl bg-gray-800 border border-gray-700 hover:border-violet-500/50 hover:bg-violet-500/10 transition-all group text-left"
                    >
                      <div className="w-9 h-9 rounded-xl bg-gray-700 group-hover:bg-violet-600 flex items-center justify-center shrink-0 transition-colors">
                        <Icon size={16} className="text-gray-300 group-hover:text-white transition-colors" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-white">{label}</p>
                        <p className="text-xs text-gray-500">{desc}</p>
                      </div>
                      <FiArrowRight size={14} className="text-gray-600 group-hover:text-violet-400 transition-colors shrink-0" />
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => finish(null)}
                  className="w-full py-2.5 rounded-xl border border-gray-700 text-gray-400 hover:text-white text-sm font-medium transition-colors"
                >
                  Go to Dashboard
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  )
}
