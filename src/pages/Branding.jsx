import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiZap, FiCopy, FiCheck, FiStar, FiRefreshCw } from 'react-icons/fi'
import toast from 'react-hot-toast'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { brandingSlogans, adCopyTemplates } from '../data/dummy'
import { copyToClipboard, sleep } from '../utils/helpers'

const campaignIdeas = [
  { title: '30-Day Challenge Campaign', desc: 'Engage your audience with a daily challenge format', tag: 'Viral' },
  { title: 'Behind The Scenes Series', desc: 'Build authenticity by showing your process', tag: 'Trust' },
  { title: 'User Success Stories', desc: 'Feature testimonials and case studies', tag: 'Social Proof' },
  { title: 'Trending Audio Series', desc: 'Hop on trending audio for maximum reach', tag: 'Reach' },
  { title: 'Collab Campaign', desc: 'Partner with creators in your niche', tag: 'Growth' },
  { title: 'Free Value Giveaway', desc: 'Offer a free resource to grow your email list', tag: 'Leads' },
]

const logoStyles = [
  { name: 'Minimal', colors: ['#000000', '#ffffff'], shape: 'square' },
  { name: 'Gradient', colors: ['#7c3aed', '#ec4899'], shape: 'rounded' },
  { name: 'Neon', colors: ['#00ff88', '#0066ff'], shape: 'circle' },
  { name: 'Bold', colors: ['#ff4d00', '#ffb800'], shape: 'square' },
]

export default function Branding() {
  const [brand, setBrand] = useState('')
  const [niche, setNiche] = useState('')
  const [slogans, setSlogans] = useState([])
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(null)
  const [activeTab, setActiveTab] = useState('slogan')

  const generateSlogans = async () => {
    if (!brand.trim()) { toast.error('Enter your brand name!'); return }
    setLoading(true)
    await sleep(1400)
    setLoading(false)
    const generated = brandingSlogans.map(s =>
      s.replace('Your Voice', brand).replace('Ideas', niche || 'content').replace('AI', brand)
    )
    setSlogans(generated)
    toast.success('Slogans generated!')
  }

  const handleCopy = async (text, idx) => {
    await copyToClipboard(text)
    setCopied(idx)
    toast.success('Copied!')
    setTimeout(() => setCopied(null), 2000)
  }

  const tabs = ['slogan', 'adcopy', 'campaign', 'logo']

  return (
    <div className="p-6 space-y-6">
      {/* Brand input */}
      <Card className="p-6">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-48">
            <label className="text-sm text-gray-500 dark:text-gray-400 mb-1.5 block font-medium">Brand Name</label>
            <input
              type="text"
              value={brand}
              onChange={e => setBrand(e.target.value)}
              placeholder="e.g., CreatorPro"
              className="w-full px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-violet-500"
            />
          </div>
          <div className="flex-1 min-w-48">
            <label className="text-sm text-gray-500 dark:text-gray-400 mb-1.5 block font-medium">Niche</label>
            <input
              type="text"
              value={niche}
              onChange={e => setNiche(e.target.value)}
              placeholder="e.g., content creation, fitness, finance"
              className="w-full px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-violet-500"
            />
          </div>
          <Button onClick={generateSlogans} disabled={loading}>
            {loading ? <FiRefreshCw size={16} className="animate-spin" /> : <FiZap size={16} />}
            {loading ? 'Generating...' : 'Generate Branding'}
          </Button>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-gray-100 dark:bg-gray-800 w-fit">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
              activeTab === tab ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500'
            }`}
          >
            {tab === 'adcopy' ? 'Ad Copy' : tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* Slogans */}
        {activeTab === 'slogan' && (
          <motion.div key="slogan" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {slogans.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {slogans.map((slogan, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.08 }}
                    className="group relative p-6 rounded-2xl bg-gradient-to-br from-violet-500/5 to-pink-500/5 border border-violet-500/20 hover:border-violet-500/50 transition-all"
                  >
                    <FiStar size={18} className="text-violet-400 mb-3" />
                    <p className="text-gray-900 dark:text-white font-semibold leading-snug">{slogan}</p>
                    <button
                      onClick={() => handleCopy(slogan, i)}
                      className="absolute top-3 right-3 p-2 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-violet-500/10 text-gray-400 hover:text-violet-500 transition-all"
                    >
                      {copied === i ? <FiCheck size={14} className="text-green-400" /> : <FiCopy size={14} />}
                    </button>
                  </motion.div>
                ))}
              </div>
            ) : (
              <Card className="flex flex-col items-center justify-center py-20 text-center">
                <FiStar size={40} className="text-violet-500/40 mb-4" />
                <p className="text-gray-700 dark:text-gray-300 font-medium">Enter your brand details above</p>
                <p className="text-gray-400 text-sm mt-1">We'll generate unique brand slogans for you</p>
              </Card>
            )}
          </motion.div>
        )}

        {/* Ad Copy */}
        {activeTab === 'adcopy' && (
          <motion.div key="adcopy" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            {adCopyTemplates.map((ad, i) => (
              <Card key={ad.id} className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="purple">{ad.type}</Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopy(`${ad.headline}\n\n${ad.body}\n\nCTA: ${ad.cta}`, `ad-${i}`)}
                  >
                    {copied === `ad-${i}` ? <FiCheck size={14} className="text-green-400" /> : <FiCopy size={14} />}
                    Copy
                  </Button>
                </div>
                <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{ad.headline}</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 leading-relaxed">{ad.body}</p>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500 text-white text-sm font-medium">
                  {ad.cta}
                </div>
              </Card>
            ))}
          </motion.div>
        )}

        {/* Campaign ideas */}
        {activeTab === 'campaign' && (
          <motion.div key="campaign" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {campaignIdeas.map((idea, i) => (
              <motion.div
                key={idea.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -4 }}
              >
                <Card hover className="p-5 h-full">
                  <div className="flex items-start justify-between mb-3">
                    <Badge variant="purple">{idea.tag}</Badge>
                  </div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">{idea.title}</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{idea.desc}</p>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Logo Inspiration */}
        {activeTab === 'logo' && (
          <motion.div key="logo" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {logoStyles.map((style, i) => (
              <Card key={style.name} hover className="p-6 text-center">
                <div className="flex justify-center mb-4">
                  <div
                    className={`w-20 h-20 flex items-center justify-center text-white text-2xl font-bold ${
                      style.shape === 'circle' ? 'rounded-full' : style.shape === 'rounded' ? 'rounded-2xl' : 'rounded-xl'
                    }`}
                    style={{ background: `linear-gradient(135deg, ${style.colors[0]}, ${style.colors[1]})` }}
                  >
                    {brand ? brand[0].toUpperCase() : 'A'}
                  </div>
                </div>
                <p className="font-semibold text-gray-900 dark:text-white text-sm">{style.name} Style</p>
                <div className="flex justify-center gap-2 mt-3">
                  {style.colors.map(color => (
                    <div key={color} className="w-5 h-5 rounded-full border border-gray-200 dark:border-gray-700" style={{ backgroundColor: color }} />
                  ))}
                </div>
              </Card>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
