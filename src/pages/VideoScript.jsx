import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiZap, FiCopy, FiCheck, FiFilm, FiYoutube, FiPlay } from 'react-icons/fi'
import toast from 'react-hot-toast'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { scriptTemplates } from '../data/dummy'
import { copyToClipboard, sleep } from '../utils/helpers'

const scriptTypes = [
  { id: 'short', label: 'YouTube Short', icon: FiPlay, duration: '< 60 sec', color: 'red' },
  { id: 'reel', label: 'Instagram Reel', icon: FiFilm, duration: '15-90 sec', color: 'pink' },
  { id: 'full', label: 'Full YouTube Video', icon: FiYoutube, duration: '5-20 min', color: 'red' },
]

const hookTypes = [
  'Question Hook: Start with a provocative question',
  'Statement Hook: A bold, controversial statement',
  'Story Hook: Begin with a relatable story',
  'Statistic Hook: Open with a surprising fact',
  'Challenge Hook: Pose a challenge to the viewer',
]

const ctaTypes = [
  'Subscribe + Like (Gentle)',
  'Comment Challenge',
  'Download Freebie',
  'Follow for Part 2',
  'Share with a friend',
]

export default function VideoScript() {
  const [scriptType, setScriptType] = useState('short')
  const [topic, setTopic] = useState('')
  const [tone, setTone] = useState('educational')
  const [script, setScript] = useState(null)
  const [loading, setLoading] = useState(false)
  const [copiedSection, setCopiedSection] = useState(null)
  const [hookType, setHookType] = useState(hookTypes[0])
  const [ctaType, setCtaType] = useState(ctaTypes[0])

  const generate = async () => {
    if (!topic.trim()) { toast.error('Enter a topic!'); return }
    setLoading(true)
    await sleep(1800)
    setLoading(false)
    const template = scriptTemplates.find(t =>
      t.type.toLowerCase().includes(scriptType === 'full' ? 'youtube video' : scriptType === 'reel' ? 'reel' : 'short')
    ) || scriptTemplates[0]
    setScript({
      ...template,
      hook: hookType.includes('Question') ? `Have you ever wondered why ${topic} is so hard?` :
            hookType.includes('Statement') ? `${topic} is completely broken — and here's why.` :
            hookType.includes('Story') ? `Last year, I struggled with ${topic} just like you. Then everything changed.` :
            hookType.includes('Statistic') ? `92% of people who try ${topic} fail within the first week.` :
            `I challenge you to try this ${topic} technique for just 7 days.`,
      body: `This is your complete guide to mastering ${topic}. In this ${scriptType === 'full' ? 'video' : 'short'}, I'm going to reveal:\n\n• The #1 mistake everyone makes with ${topic}\n• The proven 3-step framework that actually works\n• Real results from implementing this strategy\n\nLet's dive in...`,
      cta: ctaType.includes('Subscribe') ? `If you got value from this, smash that like button and subscribe for more ${topic} content every week!` :
           ctaType.includes('Comment') ? `Drop a comment below: what's your biggest ${topic} challenge? I'll reply to every single one!` :
           ctaType.includes('Download') ? `Download my FREE ${topic} checklist — link in bio!` :
           ctaType.includes('Part 2') ? `Follow me right now so you don't miss Part 2 where I reveal the secret to ${topic}!` :
           `Share this with one friend who needs to hear about ${topic} — you might just change their life!`,
    })
    toast.success('Script generated!')
  }

  const copySection = async (text, section) => {
    await copyToClipboard(text)
    setCopiedSection(section)
    toast.success('Copied!')
    setTimeout(() => setCopiedSection(null), 2000)
  }

  return (
    <div className="p-6 space-y-6">
      {/* Type selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {scriptTypes.map(type => (
          <motion.button
            key={type.id}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => { setScriptType(type.id); setScript(null) }}
            className={`flex items-center gap-4 p-5 rounded-2xl border transition-all text-left ${
              scriptType === type.id
                ? 'bg-violet-500/10 border-violet-500/50'
                : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 hover:border-violet-500/30'
            }`}
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              scriptType === type.id ? 'bg-violet-500/20' : 'bg-gray-100 dark:bg-gray-800'
            }`}>
              <type.icon size={22} className={scriptType === type.id ? 'text-violet-500' : 'text-gray-400'} />
            </div>
            <div>
              <p className={`font-semibold text-sm ${scriptType === type.id ? 'text-violet-500' : 'text-gray-900 dark:text-white'}`}>
                {type.label}
              </p>
              <p className="text-xs text-gray-400">{type.duration}</p>
            </div>
          </motion.button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Settings panel */}
        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Script Settings</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-500 font-medium mb-1.5 block">Topic / Niche</label>
                <input
                  type="text"
                  value={topic}
                  onChange={e => setTopic(e.target.value)}
                  placeholder="e.g., productivity hacks"
                  className="w-full px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 font-medium mb-1.5 block">Tone</label>
                <select
                  value={tone}
                  onChange={e => setTone(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-violet-500"
                >
                  <option value="educational">Educational</option>
                  <option value="entertaining">Entertaining</option>
                  <option value="motivational">Motivational</option>
                  <option value="conversational">Conversational</option>
                  <option value="professional">Professional</option>
                </select>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">Hook Style</h3>
            <div className="space-y-2">
              {hookTypes.map(h => (
                <button
                  key={h}
                  onClick={() => setHookType(h)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all ${
                    hookType === h ? 'bg-violet-500/10 text-violet-500' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  {h.split(':')[0]}
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">CTA Type</h3>
            <div className="space-y-2">
              {ctaTypes.map(c => (
                <button
                  key={c}
                  onClick={() => setCtaType(c)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all ${
                    ctaType === c ? 'bg-violet-500/10 text-violet-500' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </Card>

          <Button onClick={generate} disabled={loading} className="w-full justify-center">
            {loading ? <FiZap size={16} className="animate-spin" /> : <FiZap size={16} />}
            {loading ? 'Writing Script...' : 'Generate Script'}
          </Button>
        </div>

        {/* Script output */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                {['Hook', 'Main Content', 'Call to Action'].map(s => (
                  <Card key={s} className="p-5 space-y-3">
                    <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" />
                      <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded animate-pulse w-4/5" />
                      <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded animate-pulse w-3/5" />
                    </div>
                  </Card>
                ))}
              </motion.div>
            ) : script ? (
              <motion.div key="script" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                {[
                  { label: '🎬 Hook', key: 'hook', color: 'border-l-red-500', badge: 'Opening' },
                  { label: '📖 Main Content', key: 'body', color: 'border-l-violet-500', badge: 'Body' },
                  { label: '📣 Call to Action', key: 'cta', color: 'border-l-green-500', badge: 'CTA' },
                ].map(section => (
                  <Card key={section.key} className={`p-5 border-l-4 ${section.color}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-gray-900 dark:text-white text-sm">{section.label}</h4>
                        <Badge variant="purple">{section.badge}</Badge>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => copySection(script[section.key], section.key)}
                        className="p-2 rounded-lg hover:bg-violet-500/10 text-gray-400 hover:text-violet-500 transition-colors"
                      >
                        {copiedSection === section.key ? <FiCheck size={15} className="text-green-400" /> : <FiCopy size={15} />}
                      </motion.button>
                    </div>
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                      {script[section.key]}
                    </p>
                  </Card>
                ))}
                <Button
                  variant="outline"
                  onClick={() => copySection(`HOOK:\n${script.hook}\n\nMAIN CONTENT:\n${script.body}\n\nCTA:\n${script.cta}`, 'all')}
                  className="w-full justify-center"
                >
                  {copiedSection === 'all' ? <FiCheck size={16} className="text-green-400" /> : <FiCopy size={16} />}
                  Copy Full Script
                </Button>
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Card className="flex flex-col items-center justify-center py-24 text-center">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500/10 to-pink-500/10 flex items-center justify-center mb-5">
                    <FiFilm size={36} className="text-violet-500" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Ready to write your script</h3>
                  <p className="text-gray-400 text-sm max-w-xs">
                    Select your script type, enter your topic, and let AI craft the perfect script for you.
                  </p>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
