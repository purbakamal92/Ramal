import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiZap, FiCopy, FiRefreshCw, FiCheck, FiDownload } from 'react-icons/fi'
import { FaYoutube, FaInstagram, FaFacebook, FaLinkedin, FaWhatsapp } from 'react-icons/fa'
import toast from 'react-hot-toast'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { youtubeIdeas, hashtagSets } from '../data/dummy'
import { copyToClipboard, sleep } from '../utils/helpers'

const platforms = [
  { id: 'youtube', label: 'YouTube', icon: FaYoutube, color: 'text-red-500', desc: 'Titles, descriptions, tags' },
  { id: 'instagram', label: 'Instagram', icon: FaInstagram, color: 'text-pink-500', desc: 'Captions, hashtags, reels' },
  { id: 'facebook', label: 'Facebook', icon: FaFacebook, color: 'text-blue-500', desc: 'Posts, ads, stories' },
  { id: 'linkedin', label: 'LinkedIn', icon: FaLinkedin, color: 'text-blue-600', desc: 'Thought leadership posts' },
  { id: 'whatsapp', label: 'WhatsApp', icon: FaWhatsapp, color: 'text-green-500', desc: 'Marketing messages' },
]

const contentTypes = {
  youtube: ['Video Title', 'SEO Description', 'Tags & Hashtags', 'Viral Ideas', 'Thumbnail Text'],
  instagram: ['Caption', 'Hashtags', 'Story Hook', 'Reel Idea', 'Bio Optimization'],
  facebook: ['Post', 'Ad Copy', 'Story', 'Event Description', 'Group Post'],
  linkedin: ['Thought Leadership', 'Article Hook', 'Comment Idea', 'Connection Message', 'Case Study'],
  whatsapp: ['Broadcast Message', 'Status Update', 'Group Announcement', 'Promotional Message'],
}

export default function ContentGenerator() {
  const [platform, setPlatform] = useState('youtube')
  const [contentType, setContentType] = useState('Video Title')
  const [topic, setTopic] = useState('')
  const [generated, setGenerated] = useState([])
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(null)

  const generate = async () => {
    if (!topic.trim()) {
      toast.error('Please enter a topic first!')
      return
    }
    setLoading(true)
    await sleep(1500)
    setLoading(false)
    const results = platform === 'youtube'
      ? youtubeIdeas.slice(0, 5).map(idea => idea.replace('AI Tools', topic))
      : [
          `🚀 ${topic} - The complete guide you've been waiting for!`,
          `Stop overthinking ${topic}. Here's what actually works in 2025.`,
          `The ${topic} strategy that helped me grow 10x faster.`,
          `Everything you need to know about ${topic} (that nobody tells you).`,
          `I tried 10 ${topic} strategies. Only ONE worked.`,
        ]
    setGenerated(results)
    toast.success('Content generated!')
  }

  const handleCopy = async (text, idx) => {
    await copyToClipboard(text)
    setCopied(idx)
    toast.success('Copied!')
    setTimeout(() => setCopied(null), 2000)
  }

  const downloadAll = () => {
    const content = generated.join('\n\n')
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${platform}-${contentType.replace(/\s/g, '-').toLowerCase()}.txt`
    a.click()
    toast.success('Downloaded!')
  }

  const currentHashtags = hashtagSets[platform] || hashtagSets.youtube

  return (
    <div className="p-6 space-y-6">
      {/* Platform selector */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {platforms.map(p => (
          <motion.button
            key={p.id}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => { setPlatform(p.id); setContentType(contentTypes[p.id][0]); setGenerated([]) }}
            className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${
              platform === p.id
                ? 'bg-violet-500/10 border-violet-500/50 shadow-lg shadow-violet-500/10'
                : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 hover:border-violet-500/30'
            }`}
          >
            <p.icon size={28} className={p.color} />
            <div className="text-center">
              <p className={`text-sm font-semibold ${platform === p.id ? 'text-violet-500' : 'text-gray-700 dark:text-gray-300'}`}>
                {p.label}
              </p>
              <p className="text-xs text-gray-400 hidden sm:block">{p.desc}</p>
            </div>
          </motion.button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input section */}
        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Content Type</h3>
            <div className="space-y-2">
              {contentTypes[platform].map(type => (
                <button
                  key={type}
                  onClick={() => { setContentType(type); setGenerated([]) }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all ${
                    contentType === type
                      ? 'bg-violet-500/10 text-violet-500 font-medium'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Your Topic</h3>
            <input
              type="text"
              value={topic}
              onChange={e => setTopic(e.target.value)}
              placeholder={`e.g., ${platform === 'youtube' ? 'AI productivity tools' : 'morning routines'}`}
              className="w-full px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-violet-500 transition"
            />
            <textarea
              placeholder="Additional context (optional)"
              rows={3}
              className="mt-3 w-full px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-violet-500 transition resize-none"
            />
            <Button onClick={generate} disabled={loading} className="w-full mt-4 justify-center">
              {loading ? <FiRefreshCw size={16} className="animate-spin" /> : <FiZap size={16} />}
              {loading ? 'Generating...' : 'Generate Content'}
            </Button>
          </Card>
        </div>

        {/* Results section */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="p-5 min-h-64">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Generated {contentType}s</h3>
              {generated.length > 0 && (
                <Button variant="outline" size="sm" onClick={downloadAll}>
                  <FiDownload size={14} />
                  Export
                </Button>
              )}
            </div>

            <AnimatePresence mode="wait">
              {loading ? (
                <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                  {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="h-12 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse" style={{ opacity: 1 - i * 0.12 }} />
                  ))}
                </motion.div>
              ) : generated.length > 0 ? (
                <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                  {generated.map((item, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.08 }}
                      className="group flex items-start gap-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 hover:border-violet-500/30 transition-all"
                    >
                      <span className="text-xs font-bold text-violet-500 mt-1 shrink-0 w-5">{idx + 1}.</span>
                      <p className="flex-1 text-sm text-gray-700 dark:text-gray-300">{item}</p>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleCopy(item, idx)}
                        className="shrink-0 p-2 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-violet-500/10 text-gray-400 hover:text-violet-500 transition-all"
                      >
                        {copied === idx ? <FiCheck size={15} className="text-green-400" /> : <FiCopy size={15} />}
                      </motion.button>
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-violet-500/10 flex items-center justify-center mb-4">
                    <FiZap size={28} className="text-violet-500" />
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 font-medium">Ready to generate</p>
                  <p className="text-gray-400 text-sm mt-1">Enter your topic and click Generate</p>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>

          {/* Hashtag section */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Trending Hashtags</h3>
              <Badge variant="purple">{platform}</Badge>
            </div>
            <div className="flex flex-wrap gap-2">
              {currentHashtags.map(tag => (
                <motion.button
                  key={tag}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => { copyToClipboard(tag); toast.success(`Copied ${tag}!`) }}
                  className="px-3 py-1 rounded-full text-xs font-medium bg-violet-500/10 text-violet-400 border border-violet-500/20 hover:bg-violet-500/20 transition-colors"
                >
                  {tag}
                </motion.button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
