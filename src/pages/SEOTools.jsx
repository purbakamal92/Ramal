import { useState } from 'react'
import { motion } from 'framer-motion'
import { FiSearch, FiTrendingUp, FiCopy, FiCheck, FiArrowUp, FiArrowRight, FiInfo } from 'react-icons/fi'
import toast from 'react-hot-toast'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { keywords } from '../data/dummy'
import { copyToClipboard, sleep } from '../utils/helpers'

const thumbnailIdeas = [
  'SHOCKING: [Your Result] in [Timeframe]',
  'I Did This For 30 Days (The Results)',
  'The Secret Nobody Told You About [Topic]',
  'STOP Making These [Topic] Mistakes',
  '[Number] Ways To [Achieve Goal] FAST',
  'Why Most People FAIL at [Topic]',
]

export default function SEOTools() {
  const [query, setQuery] = useState('')
  const [seoText, setSeoText] = useState('')
  const [seoScore, setSeoScore] = useState(null)
  const [scoreLoading, setScoreLoading] = useState(false)
  const [copied, setCopied] = useState(null)
  const [filter, setFilter] = useState('all')

  const analyzeScore = async () => {
    if (!seoText.trim()) { toast.error('Enter text to analyze!'); return }
    setScoreLoading(true)
    await sleep(1500)
    setScoreLoading(false)
    const score = Math.floor(Math.random() * 30 + 65)
    setSeoScore({
      overall: score,
      breakdown: {
        keywords: Math.floor(Math.random() * 20 + 70),
        readability: Math.floor(Math.random() * 25 + 65),
        length: Math.floor(Math.random() * 15 + 75),
        engagement: Math.floor(Math.random() * 20 + 68),
      },
      suggestions: [
        'Add primary keyword in the first 100 characters',
        'Include 3-5 related keywords naturally',
        'Use power words to increase CTR',
        'Add a clear value proposition',
      ],
    })
    toast.success('SEO score analyzed!')
  }

  const handleCopy = async (text, idx) => {
    await copyToClipboard(text)
    setCopied(idx)
    toast.success('Copied!')
    setTimeout(() => setCopied(null), 2000)
  }

  const filteredKeywords = keywords.filter(k => {
    if (filter === 'all') return true
    if (filter === 'low') return k.difficulty < 35
    if (filter === 'medium') return k.difficulty >= 35 && k.difficulty < 55
    if (filter === 'high') return k.difficulty >= 55
    return true
  }).filter(k => !query || k.word.toLowerCase().includes(query.toLowerCase()))

  const getDifficultyColor = (d) => d < 35 ? 'text-green-400 bg-green-400/10' : d < 55 ? 'text-yellow-400 bg-yellow-400/10' : 'text-red-400 bg-red-400/10'

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Keyword Research */}
        <Card className="overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Keyword Research</h3>
              <p className="text-xs text-gray-400 mt-0.5">Find high-traffic, low competition keywords</p>
            </div>
            <FiSearch className="text-violet-500" size={20} />
          </div>
          <div className="p-5">
            <div className="relative mb-4">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search keywords..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-violet-500"
              />
            </div>
            <div className="flex gap-2 mb-4">
              {['all', 'low', 'medium', 'high'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition-all ${
                    filter === f ? 'bg-violet-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  {f === 'all' ? 'All' : `${f} competition`}
                </button>
              ))}
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {filteredKeywords.map((kw, i) => (
                <motion.div
                  key={kw.word}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="group flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{kw.word}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-gray-400">Vol: <span className="text-gray-600 dark:text-gray-300 font-medium">{kw.volume}</span></span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getDifficultyColor(kw.difficulty)}`}>
                        KD: {kw.difficulty}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {kw.trend === 'up' && <FiTrendingUp size={14} className="text-green-400" />}
                    {kw.trend === 'stable' && <FiArrowRight size={14} className="text-gray-400" />}
                    <button
                      onClick={() => handleCopy(kw.word, i)}
                      className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-violet-500/10 text-gray-400 hover:text-violet-500 transition-all"
                    >
                      {copied === i ? <FiCheck size={13} className="text-green-400" /> : <FiCopy size={13} />}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </Card>

        {/* SEO Score Analyzer */}
        <Card className="overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">SEO Score Analyzer</h3>
              <p className="text-xs text-gray-400 mt-0.5">Analyze your title or description</p>
            </div>
            <Badge variant="purple">AI Powered</Badge>
          </div>
          <div className="p-5">
            <textarea
              rows={4}
              value={seoText}
              onChange={e => setSeoText(e.target.value)}
              placeholder="Paste your YouTube title, description, or any content to analyze its SEO score..."
              className="w-full px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-violet-500 resize-none mb-3"
            />
            <Button onClick={analyzeScore} disabled={scoreLoading} className="w-full justify-center mb-4">
              {scoreLoading ? 'Analyzing...' : 'Analyze SEO Score'}
            </Button>

            {seoScore && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                {/* Overall score */}
                <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-violet-500/10 to-pink-500/10 border border-violet-500/20">
                  <div className="w-16 h-16 rounded-full border-4 border-violet-500 flex items-center justify-center">
                    <span className="text-xl font-bold text-violet-500">{seoScore.overall}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">Overall SEO Score</p>
                    <p className="text-xs text-gray-400">
                      {seoScore.overall >= 80 ? 'Excellent! 🎉' : seoScore.overall >= 65 ? 'Good, but can improve' : 'Needs improvement'}
                    </p>
                  </div>
                </div>
                {/* Breakdown */}
                <div className="space-y-2">
                  {Object.entries(seoScore.breakdown).map(([key, val]) => (
                    <div key={key} className="flex items-center gap-3">
                      <p className="text-xs text-gray-500 capitalize w-24">{key}</p>
                      <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${val}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut' }}
                          className={`h-full rounded-full ${val >= 75 ? 'bg-green-500' : val >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                        />
                      </div>
                      <span className="text-xs font-medium text-gray-600 dark:text-gray-300 w-8">{val}</span>
                    </div>
                  ))}
                </div>
                {/* Suggestions */}
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1">
                    <FiInfo size={12} /> Suggestions
                  </p>
                  {seoScore.suggestions.map((s, i) => (
                    <div key={i} className="flex items-start gap-2 py-1.5">
                      <FiArrowUp size={12} className="text-violet-500 mt-0.5 shrink-0" />
                      <p className="text-xs text-gray-600 dark:text-gray-400">{s}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </Card>
      </div>

      {/* Thumbnail Text Ideas */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">Thumbnail Text Templates</h3>
            <p className="text-sm text-gray-400">Click to copy proven thumbnail text formulas</p>
          </div>
          <Badge variant="green">CTR Optimized</Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {thumbnailIdeas.map((idea, i) => (
            <motion.button
              key={idea}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleCopy(idea, `thumb-${i}`)}
              className="group relative text-left p-4 rounded-xl bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 hover:border-violet-500/50 transition-all"
            >
              <p className="text-sm font-bold text-white leading-snug">{idea}</p>
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                {copied === `thumb-${i}` ? <FiCheck size={14} className="text-green-400" /> : <FiCopy size={14} className="text-gray-400" />}
              </div>
            </motion.button>
          ))}
        </div>
      </Card>
    </div>
  )
}
