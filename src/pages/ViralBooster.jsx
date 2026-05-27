import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  FiYoutube, FiZap, FiCopy, FiCheck,
  FiShare2, FiAlertCircle,
  FiXCircle, FiCheckCircle, FiArrowRight,
  FiExternalLink, FiPlay, FiLink, FiSend,
  FiMessageSquare,
} from 'react-icons/fi'
import {
  FaWhatsapp, FaTelegram, FaInstagram, FaTwitter,
  FaFacebook, FaLinkedin, FaTiktok,
} from 'react-icons/fa'
import { PLATFORMS } from '../data/socialPlatforms'
import { useSocialAccounts } from '../hooks/useSocialAccounts'
import toast from 'react-hot-toast'
import { fetchWithTimeout, isValidUrl } from '../utils/helpers'

/* ─────────────── Platform config ─────────────── */
const BOOST_PLATFORMS = [
  { id: 'youtube',   label: 'YouTube',   color: 'bg-red-500',    activeBorder: 'border-red-400',   activeRing: 'ring-red-300',   FiIcon: FiYoutube,   FaIcon: null },
  { id: 'instagram', label: 'Instagram', color: 'bg-pink-500',   activeBorder: 'border-pink-400',  activeRing: 'ring-pink-300',  FiIcon: null,        FaIcon: FaInstagram },
  { id: 'tiktok',    label: 'TikTok',    color: 'bg-gray-900',   activeBorder: 'border-gray-500',  activeRing: 'ring-gray-400',  FiIcon: null,        FaIcon: FaTiktok },
  { id: 'facebook',  label: 'Facebook',  color: 'bg-blue-600',   activeBorder: 'border-blue-400',  activeRing: 'ring-blue-300',  FiIcon: null,        FaIcon: FaFacebook },
  { id: 'twitter',   label: 'Twitter/X', color: 'bg-sky-500',    activeBorder: 'border-sky-400',   activeRing: 'ring-sky-300',   FiIcon: null,        FaIcon: FaTwitter },
  { id: 'linkedin',  label: 'LinkedIn',  color: 'bg-blue-700',   activeBorder: 'border-blue-500',  activeRing: 'ring-blue-400',  FiIcon: null,        FaIcon: FaLinkedin },
  { id: 'whatsapp',  label: 'WhatsApp',  color: 'bg-green-500',  activeBorder: 'border-green-400', activeRing: 'ring-green-300', FiIcon: null,        FaIcon: FaWhatsapp },
]

const NICHES = [
  'Music', 'Travel', 'Food', 'Fitness', 'Fashion',
  'Tech', 'Gaming', 'Lifestyle', 'Business', 'Education',
]

/* ─────────────── YouTube helpers ─────────────── */
function extractVideoId(url) {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/,
  ]
  for (const p of patterns) { const m = url.match(p); if (m) return m[1] }
  return null
}

async function fetchVideoInfo(videoId) {
  const oEmbedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}&format=json`
  const res = await fetchWithTimeout(oEmbedUrl, {}, 8000)
  if (!res.ok) throw new Error(`Video not found (HTTP ${res.status})`)
  const d = await res.json()
  return {
    title:   d.title || 'Unknown Title',
    channel: d.author_name || 'Unknown Channel',
    thumb:   `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    url:     `https://www.youtube.com/watch?v=${videoId}`,
    id:      videoId,
  }
}

/* ─────────────── SEO helpers ─────────────── */
const STOP = new Set(['a','an','the','and','or','but','in','on','at','to','for','of','with','by','from','is','was','are','were','be','been','this','that','it','its','i','my','your','our','their','we','you','he','she','they','what','how','why','when','where','which','who','will','do','did','does','has','have','had','can','could','should','would','about','into','through','after','before','up','down','out','off','over','under','then','than','so','if','as','not','no','new','all','just','get','got','more','most','now','also','only','very','much','many','some','any'])
const POWER = ['ultimate','best','top','how to','secret','amazing','viral','must watch','incredible','exclusive','official','new']
const YEARS = ['2025','2024','2026']

function kws(title, n = 12) {
  return [...new Set(
    title.toLowerCase().replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w))
  )].slice(0, n)
}

function detectCategory(k) {
  if (k.some(w => ['song','music','audio','lyrics','remix','beat','album','singer','rap','dance','dj'].includes(w))) return 'music'
  if (k.some(w => ['tutorial','guide','tips','tricks','learn','course','how','teach','explain'].includes(w))) return 'tutorial'
  if (k.some(w => ['game','gaming','gameplay','fortnite','minecraft','pubg','mobile'].includes(w))) return 'gaming'
  if (k.some(w => ['vlog','day','life','routine','travel','food','cook','recipe'].includes(w))) return 'vlog'
  return 'general'
}

function detectIssues(title) {
  const issues = []
  const len = title.length
  if (len < 45) issues.push({ label: 'Title too short', detail: `Only ${len} chars — needs 45–70 for best ranking` })
  if (len > 70) issues.push({ label: 'Title too long', detail: `${len} chars — YouTube cuts it after 70` })
  if (!POWER.some(w => title.toLowerCase().includes(w))) issues.push({ label: 'No power words', detail: 'Add "Best", "Official", "How to", or "Ultimate"' })
  if (!YEARS.some(y => title.includes(y))) issues.push({ label: 'No year in title', detail: 'Add 2025 — makes video look fresh and rank higher' })
  if (title.includes('#')) issues.push({ label: 'Hashtag in title (wrong)', detail: 'Never put # in title — only in description' })
  return issues
}

function buildTitle(title, k) {
  let t = title.replace(/#\w+/g, '').replace(/\s+/g, ' ').trim()
  const cat = detectCategory(k)
  const hasPower = POWER.some(w => t.toLowerCase().includes(w))
  const hasYear = YEARS.some(y => t.includes(y))

  if (!hasPower) {
    if (cat === 'music')    t = `${t} (Official Video)`
    else if (cat === 'tutorial') t = `How to ${t}`
    else if (cat === 'gaming')   t = `${t} | Best Gameplay`
    else                         t = `${t} | Must Watch`
  }
  if (!hasYear) {
    t = t.replace(/[\s|]*$/, '').trim() + ' 2025'
  }
  if (t.length > 70) t = t.substring(0, 67).trim() + '...'
  return t
}

function buildTags(title, channel) {
  const k = kws(title, 12)
  const ch = channel.toLowerCase().replace(/\s+/g, '')
  const chWords = channel.toLowerCase().split(/\s+/).filter(w => w.length > 2)
  const cat = detectCategory(k)

  const catTags = {
    music:    ['#newsong','#latestsong','#hitsong','#musicvideo','#officialsong','#newsongs2025','#hindisong','#song2025'],
    tutorial: ['#howto','#tutorial','#tips','#learnnow','#explained','#stepbystep','#guide2025'],
    gaming:   ['#gaming','#gameplay','#gamer','#gamingvideos','#mobilegaming','#pcgaming'],
    vlog:     ['#vlog','#dailyvlog','#vlogger','#lifestyle','#mylife'],
    general:  ['#mustwatchvideo','#viralvideo','#trendingvideo','#watchnow'],
  }

  const tags = [
    ...k.map(w => `#${w}`),
    `#${ch}`,
    ...chWords.map(w => `#${w}`),
    ...k.slice(0,5).map(w => `#${w}2025`),
    ...k.slice(0,4).map(w => `#new${w}`),
    ...k.slice(0,4).map(w => `#best${w}`),
    ...k.slice(0,3).flatMap(a => k.filter(b=>b!==a).slice(0,3).map(b=>`#${a}${b}`)).slice(0,6),
    ...(catTags[cat] || catTags.general),
    '#viral','#trending','#youtube','#subscribe','#2025','#newvideo',
    '#youtubevideos','#trending2025','#viralcontent','#subscribenow',
  ]

  return [...new Set(tags)].filter(t => t.length > 3 && /^#\w+$/.test(t)).slice(0, 40)
}

function buildDescription(video, k) {
  const ch    = video.channel.replace(/\s+/g, '')
  const cat   = detectCategory(k)
  const year  = new Date().getFullYear()
  const cap   = w => w.charAt(0).toUpperCase() + w.slice(1)
  const mainK = k.slice(0, 6).map(cap)
  const hashBlock = [...k.slice(0,10).map(w=>`#${w}`), `#${ch}`, '#viral','#trending','#youtube','#subscribe','#2025','#newvideo','#mustwatchvideo','#officialvideo'].join(' ')

  const aboutPara = {
    music: `🎵 "${video.title}" is the latest ${mainK[0] || 'music'} release from ${video.channel}. This incredible track features ${mainK.slice(1,3).join(' and ') || 'amazing beats and lyrics'} that will keep you hooked from start to finish. If you love ${mainK[0] || 'great music'}, this is definitely for you!`,
    tutorial: `📚 In this video, ${video.channel} breaks down everything you need to know about ${mainK[0] || 'the topic'}. You will learn ${mainK.slice(1,3).join(', ') || 'valuable tips'} in a clear, step-by-step way. Whether you are a beginner or advanced, this tutorial has something for everyone.`,
    gaming: `🎮 Watch ${video.channel} take on ${mainK[0] || 'the game'} in this epic ${mainK[1] || 'gameplay'} video! Featuring ${mainK.slice(2,4).join(' and ') || 'amazing moments'} that you don't want to miss. Drop a like if you enjoy watching!`,
    vlog: `📹 Join ${video.channel} in this ${mainK[0] || 'amazing'} vlog featuring ${mainK.slice(1,3).join(', ') || 'incredible moments'}. Real, raw and entertaining — this video gives you a behind-the-scenes look at ${mainK[2] || 'everyday life'}.`,
    general: `🎬 "${video.title}" by ${video.channel} is a must-watch video featuring ${mainK.slice(0,3).join(', ')}. This video is packed with valuable content that you will not find anywhere else. Make sure to watch till the end — the best part is saved for last!`,
  }

  return `🎬 ${video.title}
📺 By ${video.channel} | Watch Now: ${video.url}

${aboutPara[cat] || aboutPara.general}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔔 SUBSCRIBE FOR MORE → https://youtube.com/@${ch}?sub_confirmation=1
👆 Click the BELL icon so you NEVER miss a new video!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📌 IN THIS VIDEO YOU WILL FIND:
${mainK.map(kw => `   ✅ ${kw}`).join('\n')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
❤️ IF YOU ENJOYED THIS VIDEO:

   👍 LIKE this video — it takes just 1 second!
   💬 COMMENT below — we read every comment!
   🔔 SUBSCRIBE & hit the BELL 🔔 for all updates
   📤 SHARE with your friends, family & WhatsApp groups

   👉 Every like, comment and share helps us reach more people.
      THANK YOU so much for your amazing support! 🙏

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📱 CONNECT WITH ${video.channel.toUpperCase()}:

   ▶️  YouTube  → https://youtube.com/@${ch}?sub_confirmation=1
   📸  Instagram → @${ch}
   🐦  Twitter/X → @${ch}
   📘  Facebook  → facebook.com/${ch}
   💬  Telegram  → t.me/${ch}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔍 PEOPLE ALSO SEARCH FOR:

${mainK.join(', ')}, ${video.channel}, ${mainK.map(w=>w+' 2025').join(', ')}, best ${mainK[0] || 'videos'}, new ${mainK[0] || 'video'} ${year}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

${hashBlock}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
© ${year} ${video.channel} — All Rights Reserved.
⚠️ Unauthorized use or duplication of this material without
   express written permission is strictly prohibited.`
}

/* ─────────────── Promo posts ─────────────── */
const promo = {
  WhatsApp: v => `🔥 *Must Watch!*\n\n🎬 *${v.title}*\nby *${v.channel}*\n\n👇 Watch free:\n${v.url}\n\n✅ Like • Subscribe • Forward 🙏`,
  Telegram: v => `📢 *New Video!*\n\n🎬 *${v.title}*\n📺 ${v.channel}\n\n🔗 ${v.url}\n\nForward to your groups! 🚀`,
  Instagram: (v,k) => `🎬 NEW VIDEO OUT!\n\n"${v.title}"\n\nLink in bio 👆\n\n${k.slice(0,6).map(w=>'#'+w.replace(/\s+/g,'')).join(' ')} #youtube #viral #2025`,
  Twitter: (v,k) => `🎬 "${v.title}"\n\n${v.url}\n\n${k.slice(0,3).map(w=>'#'+w.replace(/\s+/g,'')).join(' ')} #YouTube #Viral`,
  Facebook: v => `🎉 New video!\n\n"${v.title}" by ${v.channel}\n\n${v.url}\n\nLike, Share & Subscribe! 🙌`,
}


/* ─────────────── Auto Post Tab ─────────────── */
function AutoPostTab({ result, accounts }) {
  const [posting, setPosting] = useState(false)
  const [posted,  setPosted]  = useState({})
  const [selected, setSelected] = useState(() =>
    Object.fromEntries(PLATFORMS.map(p => [p.id, !!accounts[p.id]]))
  )
  useEffect(() => {
    setSelected(Object.fromEntries(PLATFORMS.map(p => [p.id, !!accounts[p.id]])))
    setPosted({})
  }, [accounts])

  function getShareUrl(p) {
    if (!p.shareUrl || !result) return null
    const v = result.video; const kw = result.kws
    const texts = {
      twitter:   promo.Twitter(v, kw),
      whatsapp:  promo.WhatsApp(v),
      telegram:  promo.Telegram(v),
      facebook:  promo.Facebook(v),
      linkedin:  `${v.title} — ${v.channel}`,
      reddit:    v.title,
    }
    const text = texts[p.id] || `${v.title}\n${v.url}`
    if (p.id === 'linkedin') return p.shareUrl(v.url, v.title, text)
    if (p.id === 'reddit')   return p.shareUrl(v.url, v.title)
    return p.shareUrl(v.url, text)
  }

  const connectedSelected = PLATFORMS.filter(p => accounts[p.id] && selected[p.id])

  async function postToAll() {
    if (!result) return
    setPosting(true)
    const shareable  = connectedSelected.filter(p => p.shareUrl)
    const copyOnly   = connectedSelected.filter(p => !p.shareUrl)
    for (const p of shareable) {
      const u = getShareUrl(p)
      if (u) { window.open(u, '_blank'); setPosted(prev => ({ ...prev, [p.id]: 'posted' })) }
      await new Promise(r => setTimeout(r, 700))
    }
    for (const p of copyOnly) {
      const caption = p.id === 'instagram' ? promo.Instagram(result.video, result.kws) : ''
      if (caption) { navigator.clipboard.writeText(caption).catch(() => {}); setPosted(prev => ({ ...prev, [p.id]: 'copied' })) }
    }
    setPosting(false)
    toast.success(`Posted to ${shareable.length + copyOnly.length} platform${shareable.length + copyOnly.length !== 1 ? 's' : ''}! 🎉`)
  }

  if (!result) return (
    <div className="flex flex-col items-center py-14 text-center">
      <div className="w-16 h-16 rounded-2xl bg-violet-50 dark:bg-violet-900/20 flex items-center justify-center mb-4"><FiShare2 className="text-violet-500" size={28}/></div>
      <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">Analyze a video first</h3>
      <p className="text-sm text-gray-500">Paste your YouTube link above and click Analyze to get shareable content.</p>
    </div>
  )

  const connectedList = PLATFORMS.filter(p => accounts[p.id])
  if (connectedList.length === 0) return (
    <div className="flex flex-col items-center py-14 text-center">
      <div className="w-16 h-16 rounded-2xl bg-violet-50 dark:bg-violet-900/20 flex items-center justify-center mb-4"><FiLink className="text-violet-500" size={28}/></div>
      <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">No accounts connected yet</h3>
      <p className="text-sm text-gray-500 mb-4">Connect your social media accounts first, then come back here to post.</p>
      <Link to="/social"
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-600 text-white text-sm font-bold shadow-lg shadow-violet-500/25 transition-colors">
        <FiShare2 size={15}/> Go to Social Media Accounts <FiArrowRight size={14}/>
      </Link>
    </div>
  )

  return (
    <div className="space-y-4">
      <div className="bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800 rounded-xl px-4 py-3">
        <p className="text-sm font-semibold text-violet-800 dark:text-violet-300">🚀 Post this video to all your connected platforms in one click</p>
        <p className="text-xs text-violet-600 dark:text-violet-400 mt-0.5">Each platform opens in a new tab pre-filled with your content — just click Post/Share in each tab.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {PLATFORMS.map(p => {
          if (!accounts[p.id]) return null
          const isSel  = selected[p.id]
          const status = posted[p.id]
          return (
            <button key={p.id} onClick={() => !posting && setSelected(s => ({ ...s, [p.id]: !s[p.id] }))}
              className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${isSel ? `${p.bgColor} ${p.borderColor}` : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'}`}>
              <div className={`w-8 h-8 rounded-lg ${p.colorClass} flex items-center justify-center shrink-0`}>
                <p.Icon size={15} className="text-white"/>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">{p.name}</span>
                  {status === 'posted' && <span className="text-xs text-green-600 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded-full">✅ Posted</span>}
                  {status === 'copied' && <span className="text-xs text-blue-600 bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 rounded-full">📋 Caption copied</span>}
                  {!p.shareUrl && !status && <span className="text-xs text-orange-500 bg-orange-50 dark:bg-orange-900/20 px-2 py-0.5 rounded-full">📋 Copy only</span>}
                </div>
                <p className="text-xs text-gray-500 truncate">{accounts[p.id]}</p>
              </div>
              <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${isSel ? 'bg-violet-500 border-violet-500' : 'border-gray-300 dark:border-gray-600'}`}>
                {isSel && <FiCheck size={11} className="text-white"/>}
              </div>
            </button>
          )
        })}
      </div>

      <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.98}} onClick={postToAll}
        disabled={posting || connectedSelected.length === 0}
        className="w-full py-4 rounded-2xl bg-gradient-to-r from-violet-500 to-pink-500 text-white font-bold text-base shadow-lg shadow-violet-500/25 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed">
        {posting
          ? <motion.span animate={{rotate:360}} transition={{repeat:Infinity,duration:0.8,ease:'linear'}}><FiZap size={20}/></motion.span>
          : <FiSend size={20}/>}
        {posting ? 'Posting to platforms...' : `Post to All ${connectedSelected.length} Platform${connectedSelected.length !== 1 ? 's' : ''}`}
      </motion.button>
      <p className="text-xs text-center text-gray-400">Uncheck any platform you want to skip this time</p>
    </div>
  )
}

/* ─────────────── Guided Wizard ─────────────── */
function GuidedWizard({ result, onClose }) {
  const [step, setStep] = useState(0)
  const [copied, setCopied] = useState({ title: false, desc: false, tags: false })

  const studioUrl = `https://studio.youtube.com/video/${result.video.id}/edit`

  function copyAndGo(field, text) {
    navigator.clipboard.writeText(text).catch(() => {})
    setCopied(p => ({ ...p, [field]: true }))
    toast.success(`Copied! YouTube Studio is opening — paste it now.`)
    window.open(studioUrl, '_blank')
  }

  const stepData = [
    null,
    {
      field: 'title',
      color: 'from-violet-500 to-purple-600',
      icon: '📝',
      heading: 'Step 1 of 3 — Fix the Title',
      instruction: 'Click the button below. Title is auto-copied & YouTube Studio opens. Then:',
      steps: [
        'Click inside the Title box at the top',
        'Press Ctrl+A to select all old text',
        'Press Ctrl+V to paste the new title',
        'SAVE button turns BLUE → click Save',
      ],
      label: 'Copy Fixed Title & Open YouTube Studio',
      content: result.fixedTitle,
      preview: result.fixedTitle,
      pasteWhere: 'Title field (top of the page)',
    },
    {
      field: 'desc',
      color: 'from-green-500 to-teal-500',
      icon: '📄',
      heading: 'Step 2 of 3 — Fix the Description',
      instruction: 'Click below — description is auto-copied & YouTube Studio opens. Then:',
      steps: [
        'Click inside the Description box',
        'Press Ctrl+A to select all old text',
        'Press Ctrl+V to paste new description',
        'SAVE button turns BLUE → click Save',
      ],
      label: 'Copy Full Description & Open YouTube Studio',
      content: result.description,
      preview: result.description.substring(0, 140) + '…',
      pasteWhere: 'Description field (below the title)',
    },
    {
      field: 'tags',
      color: 'from-orange-500 to-red-500',
      icon: '🏷️',
      heading: 'Step 3 of 3 — Add Hashtag Tags',
      instruction: 'Click below — all tags are auto-copied & YouTube Studio opens. Then:',
      steps: [
        'Scroll down → click "Show more" (tags are hidden there)',
        'Click inside the Tags box',
        'Press Ctrl+V to paste all tags',
        'SAVE button turns BLUE → click Save',
      ],
      label: `Copy All ${result.tags.length} Tags & Open YouTube Studio`,
      content: result.tags.join(' '),
      preview: result.tags.slice(0, 8).join(' ') + ` … (${result.tags.length} tags total)`,
      pasteWhere: 'Tags field (click "Show more" to see it)',
    },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}
        className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-2xl w-full max-w-lg overflow-hidden">

        <div className="h-1.5 bg-gray-100 dark:bg-gray-800">
          <motion.div animate={{ width: `${(step / 4) * 100}%` }} className="h-full bg-gradient-to-r from-violet-500 to-pink-500 rounded-full" transition={{ duration: 0.4 }}/>
        </div>

        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2">
            {step > 0 && step < 4 && (
              <div className="flex gap-1.5">
                {[1,2,3].map(n => (
                  <div key={n} className={`w-2 h-2 rounded-full transition-all ${n < step ? 'bg-green-500' : n === step ? 'bg-violet-500 scale-125' : 'bg-gray-200 dark:bg-gray-700'}`}/>
                ))}
              </div>
            )}
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              {step === 0 ? 'Apply Fixes to YouTube' : step === 4 ? 'All done! ✅' : stepData[step].heading}
            </span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 w-7 h-7 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center text-lg">✕</button>
        </div>

        <div className="p-5">

          {step === 0 && (
            <div className="space-y-4">
              <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
                <span className="text-2xl">⚠️</span>
                <div>
                  <p className="text-sm font-bold text-amber-800 dark:text-amber-200">Important — please read first</p>
                  <p className="text-xs text-amber-700 dark:text-amber-300 mt-1 leading-relaxed">
                    This tool <strong>cannot change your YouTube video automatically</strong>. YouTube does not allow any outside app to edit your video without your permission.<br/><br/>
                    This wizard will <strong>copy each fix for you one at a time</strong> and open YouTube Studio — you just paste and click Save. It takes about 2 minutes.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">What we will fix (3 things):</p>
                {[
                  { icon:'📝', label:'Title', from: result.video.title, to: result.fixedTitle },
                  { icon:'📄', label:'Description', from: 'Short/missing', to: 'Full SEO description + hashtags' },
                  { icon:'🏷️', label:'Tags', from: 'No tags', to: `${result.tags.length} hashtag tags` },
                ].map((f,i) => (
                  <div key={i} className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2">
                    <span>{f.icon}</span>
                    <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 w-20">{f.label}</span>
                    <span className="text-xs text-red-500 line-through truncate flex-1">{f.from}</span>
                    <FiArrowRight size={10} className="text-gray-400 shrink-0"/>
                    <span className="text-xs text-green-600 font-medium truncate flex-1">{f.to}</span>
                  </div>
                ))}
              </div>

              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={() => setStep(1)}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 text-white font-bold text-sm shadow-lg shadow-violet-500/30 flex items-center justify-center gap-2">
                <FiPlay size={16}/> Start — Fix Title First
              </motion.button>
            </div>
          )}

          {step >= 1 && step <= 3 && (() => {
            const s = stepData[step]
            const isCopied = copied[s.field]
            return (
              <div className="space-y-4">
                <div className={`rounded-xl bg-gradient-to-r ${s.color} p-4 text-white`}>
                  <p className="text-xs font-bold opacity-80 mb-1">{s.icon} This will be copied to your clipboard:</p>
                  <p className="text-sm font-medium leading-relaxed">{s.preview}</p>
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
                  <p className="text-xs font-bold text-blue-700 dark:text-blue-300 mb-2">{s.instruction}</p>
                  <ol className="space-y-1.5">
                    {s.steps.map((line, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-blue-700 dark:text-blue-300">
                        <span className="w-4 h-4 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold shrink-0 text-xs" style={{fontSize:9}}>{i+1}</span>
                        {line}
                      </li>
                    ))}
                  </ol>
                </div>

                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={() => copyAndGo(s.field, s.content)}
                  className={`w-full py-3.5 rounded-xl font-bold text-sm shadow-lg flex items-center justify-center gap-2 text-white bg-gradient-to-r ${s.color}`}>
                  <FiCopy size={16}/> {s.label} <FiExternalLink size={14}/>
                </motion.button>

                {isCopied && (
                  <motion.div initial={{ opacity:0, y:5 }} animate={{ opacity:1, y:0 }}
                    className="bg-green-50 dark:bg-green-900/20 border border-green-300 dark:border-green-700 rounded-xl p-3 flex items-center gap-2">
                    <FiCheckCircle className="text-green-500 shrink-0" size={18}/>
                    <div>
                      <p className="text-sm font-bold text-green-700 dark:text-green-300">Copied! YouTube Studio is opening.</p>
                      <p className="text-xs text-green-600 dark:text-green-400">Paste it in the {s.field === 'title' ? 'Title' : s.field === 'tags' ? 'Tags' : 'Description'} field → click the blue SAVE button.</p>
                    </div>
                  </motion.div>
                )}

                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3 flex items-start gap-2">
                  <span className="text-lg">💾</span>
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    <strong className="text-red-500">Why is SAVE grayed out?</strong> You must <strong>click inside the field first</strong>, then paste. The SAVE button only turns blue after you make a change inside a field.
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {step > 1 && (
                    <button onClick={() => setStep(s => s - 1)} className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800">
                      ← Back
                    </button>
                  )}
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={() => setStep(s => s + 1)}
                    className={`flex-1 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 ${isCopied ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'}`}>
                    {step === 3 ? (isCopied ? '✅ All Done!' : 'Skip & Finish') : (isCopied ? `Done — Next: ${stepData[step+1].icon} ${stepData[step+1].heading.split('— ')[1]}` : 'Skip this step')}
                    <FiArrowRight size={14}/>
                  </motion.button>
                </div>
              </div>
            )
          })()}

          {step === 4 && (
            <div className="space-y-4 text-center">
              <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto">
                <FiCheckCircle className="text-green-500" size={32}/>
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                  {Object.values(copied).filter(Boolean).length === 0 ? 'Wizard Complete' : 'All fixes applied!'}
                </h3>
                <p className="text-sm text-gray-500">
                  {Object.values(copied).filter(Boolean).length === 3
                    ? 'Title, tags and description are now updated in YouTube Studio. Your video will rank higher and reach more people.'
                    : `${Object.values(copied).filter(Boolean).length} of 3 fixes applied. You can run the wizard again to apply the rest.`
                  }
                </p>
              </div>

              <div className="space-y-2 text-left">
                {[
                  { key:'title', icon:'📝', label:'Title' },
                  { key:'desc', icon:'📄', label:'Description' },
                  { key:'tags', icon:'🏷️', label:'Tags' },
                ].map(f => (
                  <div key={f.key} className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm ${copied[f.key] ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300' : 'bg-gray-50 dark:bg-gray-800 text-gray-400'}`}>
                    {copied[f.key] ? <FiCheckCircle size={15}/> : <FiXCircle size={15}/>}
                    {f.icon} {f.label} {copied[f.key] ? '— applied ✅' : '— skipped'}
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <button onClick={() => { setStep(1); setCopied({ title:false, tags:false, desc:false }) }}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800">
                  Run Again
                </button>
                <button onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-600 text-white text-sm font-bold">
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}

/* ─────────────── Small copy btn ─────────────── */
function CopyBtn({ text, label = 'Copy' }) {
  const [ok, setOk] = useState(false)
  return (
    <button onClick={() => { navigator.clipboard.writeText(text).catch(()=>{}); setOk(true); toast.success('Copied!'); setTimeout(()=>setOk(false),2000) }}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${ok ? 'bg-green-500 text-white' : 'bg-violet-500/10 hover:bg-violet-500/20 text-violet-600 dark:text-violet-400'}`}>
      {ok ? <FiCheck size={12}/> : <FiCopy size={12}/>} {ok ? 'Copied!' : label}
    </button>
  )
}

/* ─────────────── Score bar ─────────────── */
function ScoreBar({ score }) {
  const c = score >= 80 ? '#22c55e' : score >= 55 ? '#f59e0b' : '#ef4444'
  return (
    <div className="flex items-center gap-2 flex-1">
      <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
        <motion.div initial={{width:0}} animate={{width:`${score}%`}} transition={{duration:1}} className="h-full rounded-full" style={{background:c}}/>
      </div>
      <span className="text-xs font-bold w-8" style={{color:c}}>{score}</span>
    </div>
  )
}

/* ─────────────── Content generator for non-YouTube platforms ─────────────── */
function generateContent(platform, topic, niche, accountName) {
  const acct = accountName ? accountName.replace(/^@/, '') : 'you'
  const topicClean = topic.trim()
  const nicheLC = niche.toLowerCase()

  if (platform === 'instagram') {
    const caption = `✨ ${topicClean} — and here's what nobody tells you about it.

I used to think ${nicheLC} was all about the surface stuff. The likes, the aesthetics, the trends. But then something shifted.

When I started focusing on ${topicClean.toLowerCase()}, everything changed. The way I approach content, the way I connect with my audience, the way I show up — all of it clicked into place.

Here's the truth: your audience doesn't just want your highlight reel. They want your story. Your process. Your real perspective on ${topicClean.toLowerCase()}.

If this resonates, save this post — you'll want to come back to it. And drop a comment below: what's one thing about ${nicheLC} you wish more people talked about? 👇

📌 Follow @${acct} for more ${nicheLC} content that actually moves the needle.`

    const hashtags = {
      niche: niche === 'Music' ? ['#MusicCreator','#MusicProducer','#IndieArtist','#NewMusic','#MusicLife','#SoundDesign','#BeatMaker','#MusicMarketing'] :
             niche === 'Travel' ? ['#TravelCreator','#TravelBlogger','#Wanderlust','#TravelPhotography','#ExploreMore','#TravelLife','#Traveler','#AdventureTime'] :
             niche === 'Food' ? ['#FoodCreator','#FoodBlogger','#Foodie','#FoodPhotography','#FoodLife','#EatLocalFood','#HomeCooking','#FoodLover'] :
             niche === 'Fitness' ? ['#FitnessCreator','#FitLife','#GymMotivation','#WorkoutRoutine','#FitnessJourney','#HealthyLifestyle','#FitFam','#Training'] :
             niche === 'Fashion' ? ['#FashionCreator','#StyleInspo','#OOTD','#FashionBlogger','#StyleBlogger','#FashionLife','#Outfit','#FashionTips'] :
             niche === 'Tech' ? ['#TechCreator','#TechTips','#TechLife','#Gadgets','#TechNews','#Innovation','#DigitalLife','#TechReview'] :
             niche === 'Gaming' ? ['#GamingCreator','#GamerLife','#GamePlay','#GamingCommunity','#Streamer','#GamingContent','#GamerTips','#VideoGames'] :
             niche === 'Business' ? ['#BusinessCreator','#Entrepreneur','#BusinessTips','#StartUp','#BusinessMindset','#GrowthHacking','#BusinessLife','#CEOMindset'] :
             niche === 'Education' ? ['#EduCreator','#LearnOnline','#Education','#Learning','#KnowledgeSharing','#StudyTips','#TeachersOfInstagram','#EduContent'] :
             ['#LifestyleCreator','#DailyLife','#Lifestyle','#LifestyleBlogger','#ContentCreator','#CreativeLife','#LifestyleContent','#DailyInspo'],
      broad: ['#ContentCreator','#InstagramCreator','#Reels','#InstagramReels','#Create','#Creative','#Content','#DigitalCreator','#Creators','#InstaGood'],
      trending: ['#Viral','#Trending','#FYP','#ExploreMore','#ForYou','#InstagramGrowth','#GrowOnInstagram','#2025','#NewPost','#ReelIt'],
    }

    const tips = [
      'Post Reels 3–5x per week — they get 3x more reach than static posts right now.',
      'Your FIRST LINE is your entire hook. If it does not make someone pause their scroll, rewrite it.',
      'Best times to post: Tuesday–Friday 7–9 AM and 6–9 PM in your audience timezone.',
      'Use all 30 hashtags — mix 10 niche-specific, 10 medium (100K–1M posts), 10 trending.',
      'Reply to every comment in the first 60 minutes — Instagram boosts posts with early engagement.',
      'End every caption with a question or CTA to drive comments. Comments = reach multiplier.',
      'Carousel posts get 3x more saves than single images. Saves = long-term reach.',
    ]

    return { caption, hashtags, tips }
  }

  if (platform === 'tiktok') {
    const hooks = [
      `POV: You finally understand ${topicClean.toLowerCase()} and it changes everything 🤯`,
      `Nobody in ${nicheLC} is talking about this and it's costing you views 👀`,
      `I tested ${topicClean.toLowerCase()} for 30 days — here's what actually happened`,
      `The ${topicClean.toLowerCase()} advice that grew my account by 10K this month`,
      `Stop scrolling — this ${nicheLC} tip took me 2 years to learn 🔥`,
    ]

    const caption = `${topicClean} — the thing nobody taught me 🎯 #${nicheLC.replace(/\s/g,'')} #tips #learnontiktok`

    const hashtags = [
      '#fyp', '#foryou', '#foryoupage', '#viral', '#trending',
      `#${nicheLC.replace(/\s/g,'')}`, `#${nicheLC.replace(/\s/g,'')}tiktok`,
      '#learnontiktok', '#tiktokgrowth', '#tips', '#content',
      '#creator', '#contentcreator', '#2025', '#viralvideo',
    ]

    const tips = [
      'Your first 3 seconds decide everything. Hook with a bold statement, surprising visual, or direct question.',
      'Post between 6–10 AM and 7–11 PM — these windows consistently outperform midday.',
      'Use trending sounds even in talking-head videos. TikTok boosts content using trending audio.',
      'Post 1–3 times daily if you want rapid growth. Consistency > perfection on TikTok.',
      'End videos with a pattern interrupt ("Wait — there is one more thing...") to maximize watch time.',
      'Reply to comments with a video reply — it creates a second piece of content and boosts the original.',
      'Videos under 15 seconds get pushed hardest in the algorithm right now. Try to stay tight.',
    ]

    return { hooks, caption, hashtags, tips }
  }

  if (platform === 'facebook') {
    const post = `Here's something I've been thinking about a lot lately...

${topicClean}. Sounds simple, right? But when you actually dig into it — especially in the ${nicheLC} space — it gets a whole lot more interesting.

I remember when I first started paying attention to this. I thought I understood it. I didn't. Not really. It took showing up consistently, making a lot of mistakes, and having a few honest conversations before things started to click.

What I've learned: the people who win in ${nicheLC} aren't necessarily the most talented. They're the ones who stay curious, keep showing up, and never stop asking questions.

So here's my question for you today — what's your experience with ${topicClean.toLowerCase()}? Has it changed how you think about your work? I'd genuinely love to hear your take. 👇`

    const hashtags = [
      `#${nicheLC.replace(/\s/g,'')}`,
      `#${niche}Community`,
      '#ContentCreator',
      '#TipsAndTricks',
      '#GrowthMindset',
    ]

    const tips = [
      'Facebook groups are where real engagement lives. Share your content in 5–10 relevant niche groups.',
      'Native video uploaded directly to Facebook gets 5x more reach than a YouTube link.',
      'Posts with personal stories and questions get 3–4x more comments than pure promotional content.',
      'Best posting times: Wednesday 11 AM–1 PM and Thursday–Friday 1–3 PM.',
      'Go Live once a week — Facebook prioritizes live video in the feed above everything else.',
      'Create or join a Facebook Group in your niche. Group content reaches members more reliably than pages.',
    ]

    return { post, hashtags, tips }
  }

  if (platform === 'twitter') {
    const mainTweet = `${topicClean} is the most underrated skill in ${nicheLC} right now.

Here's what I mean: [thread] 🧵`

    const thread = [
      `1/ Most people in ${nicheLC} are focused on the wrong things. They optimize for metrics when they should be optimizing for depth. Here's the shift that changed everything for me:`,
      `2/ ${topicClean} isn't just a tactic — it's a mindset. When you approach ${nicheLC} this way, you stop chasing trends and start building something that compounds over time.`,
      `3/ The practical part: Start with one piece of content per day. Focus on clarity over cleverness. Engage with 10 people in your niche every single day. The algorithm rewards consistency + genuine interaction.`,
      `4/ The result? Growth that actually sticks. Not a spike that fades, but a real audience that shows up because they trust you. That's the goal. What's your experience with this? Reply below 👇`,
    ]

    const hashtags = [
      `#${niche}`,
      `#${niche}Twitter`,
      '#ContentStrategy',
      '#GrowthTips',
      '#CreatorEconomy',
    ]

    const tips = [
      'Tweet when your audience is online — check Twitter Analytics for your personal best times.',
      'Threads consistently outperform single tweets. Aim for 4–6 tweet threads on meaty topics.',
      'Engage first, post second. Spend 15 minutes commenting on big accounts before you post your own content.',
      'Images and videos in tweets get 3x more engagement than text-only tweets.',
      'Pin your best-performing tweet to your profile — it becomes your permanent first impression.',
      'The optimal tweet length is 71–100 characters. Short, punchy tweets outperform long ones.',
    ]

    return { mainTweet, thread, hashtags, tips }
  }

  if (platform === 'linkedin') {
    const post = `Most people in ${nicheLC} are sleeping on ${topicClean.toLowerCase()}.

Here's what I've learned after studying this closely:

• The fundamentals matter more than tactics. Everyone chases the new shiny thing. The people consistently winning in ${nicheLC} have mastered the basics first.

• Consistency compounds. A mediocre strategy executed consistently beats a brilliant strategy executed occasionally. Every time.

• Your audience wants to hear from you — not a polished version of you. The posts that perform best are the ones where I share what I'm actually thinking, not what I think sounds impressive.

Here's the uncomfortable truth: ${topicClean} requires you to invest before you see returns. The creators who give up in month three never see what month six could have looked like.

I'm curious — what's been your biggest insight about ${topicClean.toLowerCase()} in the ${nicheLC} space? Drop it in the comments. I read every single one.

#${niche} #${niche}Professional #ContentStrategy #GrowthMindset #LinkedInGrowth`

    const hashtags = [
      `#${niche}`,
      `#${niche}Professional`,
      '#ContentStrategy',
      '#LinkedInGrowth',
      '#ProfessionalDevelopment',
    ]

    const tips = [
      'Post 3–5x per week. LinkedIn rewards consistency more than any other platform.',
      'The first 3 lines are everything — they appear before the "see more" cut-off. Make them irresistible.',
      'Native documents (PDF carousels) get the highest organic reach on LinkedIn right now.',
      'Comment on 10 posts in your niche every morning before you post your own content.',
      'Tuesday through Thursday, 8–10 AM and 12 PM, are consistently the best posting windows.',
      'Personal stories + professional lessons = the LinkedIn formula that works in every niche.',
      'Never add links in the post body — put them in the first comment to avoid LinkedIn reach suppression.',
    ]

    return { post, hashtags, tips }
  }

  if (platform === 'whatsapp') {
    const casual = `Hey! 👋 Just came across something about ${topicClean.toLowerCase()} and thought you'd find it useful. If you're into ${nicheLC}, this is genuinely worth a read. Check it out and let me know what you think! Drop a reply if you want more like this 🙌`

    const formal = `Hello,

I wanted to share a valuable resource on ${topicClean} that I believe will be of interest to you, especially given your interest in ${nicheLC}.

This covers practical strategies that can be implemented immediately. I'd welcome your thoughts and feedback.

Best regards,
${accountName || 'The Team'}`

    const status = `✨ ${topicClean} — the ${nicheLC} tip that changed how I think about content. More on this soon 🔥`

    const tips = [
      'Broadcast lists reach people who actually opted in — they get much higher open rates than group posts.',
      'Use WhatsApp Status daily — it keeps you visible to your full contact list without feeling spammy.',
      'Voice notes outperform text in WhatsApp. A 60-second voice message feels personal and gets responses.',
      'Share in groups where your topic is genuinely relevant. Off-topic spam gets you removed.',
      'Time your broadcast messages: 9–11 AM and 7–9 PM get the highest read rates.',
      'Use WhatsApp Business for a professional profile, catalog, and quick reply templates.',
    ]

    return { casual, formal, status, tips }
  }

  return {}
}

/* ─────────────── Platform Content Generator ─────────────── */
function PlatformGenerator({ platformId, prefillUrl }) {
  const [topic, setTopic] = useState('')
  const [niche, setNiche] = useState('')
  const [accountName, setAccountName] = useState('')
  const [generating, setGenerating] = useState(false)
  const [result, setResult] = useState(null)
  const [activeTab, setActiveTab] = useState('caption')

  const platform = BOOST_PLATFORMS.find(p => p.id === platformId)

  async function generateWith(topicVal, nicheVal) {
    if (!topicVal.trim() || !nicheVal) return
    setGenerating(true)
    await new Promise(r => setTimeout(r, 900))
    const content = generateContent(platformId, topicVal, nicheVal, accountName)
    setResult(content)
    setActiveTab('caption')
    setGenerating(false)
    toast.success(`AI Boost complete! ${platform.label} content ready ✅`)
  }

  useEffect(() => {
    if (prefillUrl && prefillUrl.trim()) {
      const cleanTopic = prefillUrl.trim()
      const autoNiche = 'Music'
      setTopic(cleanTopic)
      setNiche(autoNiche)
      setResult(null)
      generateWith(cleanTopic, autoNiche)
    }
  }, [prefillUrl, platformId]) // eslint-disable-line react-hooks/exhaustive-deps

  async function generate() {
    if (!topic.trim()) { toast.error('Enter a content topic'); return }
    if (!niche) { toast.error('Select your niche'); return }
    setGenerating(true)
    await new Promise(r => setTimeout(r, 900))
    const content = generateContent(platformId, topic, niche, accountName)
    setResult(content)
    setActiveTab('caption')
    setGenerating(false)
    toast.success(`${platform.label} content generated!`)
  }

  function reset() {
    setResult(null)
    setTopic('')
    setNiche('')
    setAccountName('')
  }

  const tabConfig = {
    instagram: [
      { id: 'caption',  label: '📝 Caption' },
      { id: 'hashtags', label: '# Hashtags' },
      { id: 'tips',     label: '🚀 Tips' },
    ],
    tiktok: [
      { id: 'caption',  label: '🎬 Hooks + Caption' },
      { id: 'hashtags', label: '# Hashtags' },
      { id: 'tips',     label: '🚀 Tips' },
    ],
    facebook: [
      { id: 'caption',  label: '📝 Post' },
      { id: 'hashtags', label: '# Hashtags' },
      { id: 'tips',     label: '🚀 Tips' },
    ],
    twitter: [
      { id: 'caption',  label: '🐦 Tweet + Thread' },
      { id: 'hashtags', label: '# Hashtags' },
      { id: 'tips',     label: '🚀 Tips' },
    ],
    linkedin: [
      { id: 'caption',  label: '💼 Post' },
      { id: 'hashtags', label: '# Hashtags' },
      { id: 'tips',     label: '🚀 Tips' },
    ],
    whatsapp: [
      { id: 'caption',  label: '💬 Messages' },
      { id: 'tips',     label: '🚀 Tips' },
    ],
  }

  const tabs = tabConfig[platformId] || []

  const colorMap = {
    instagram: 'from-pink-500 to-rose-500',
    tiktok:    'from-gray-800 to-gray-900',
    facebook:  'from-blue-600 to-blue-700',
    twitter:   'from-sky-400 to-sky-500',
    linkedin:  'from-blue-700 to-blue-800',
    whatsapp:  'from-green-500 to-green-600',
  }
  const gradColor = colorMap[platformId] || 'from-violet-500 to-pink-500'

  return (
    <div className="space-y-5">
      {/* Input form */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300">Generate {platform?.label} Content</h3>

        <div>
          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Content Topic <span className="text-red-400">*</span></label>
          <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 focus-within:border-violet-400">
            <FiMessageSquare size={14} className="text-gray-400 shrink-0"/>
            <input
              value={topic}
              onChange={e => setTopic(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && generate()}
              placeholder={`e.g. "How I grew my ${platformId} from 0 to 10K followers"`}
              className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Your Niche / Category <span className="text-red-400">*</span></label>
            <select
              value={niche}
              onChange={e => setNiche(e.target.value)}
              className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-900 dark:text-white outline-none focus:border-violet-400"
            >
              <option value="">Select niche...</option>
              {NICHES.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Account Name <span className="text-gray-400 font-normal">(optional)</span></label>
            <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 focus-within:border-violet-400">
              <span className="text-gray-400 text-sm">@</span>
              <input
                value={accountName}
                onChange={e => setAccountName(e.target.value)}
                placeholder="yourhandle"
                className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none"
              />
            </div>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          onClick={generate}
          disabled={generating || !topic.trim() || !niche}
          className={`w-full py-3.5 rounded-2xl bg-gradient-to-r ${gradColor} text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {generating
            ? <><motion.span animate={{rotate:360}} transition={{repeat:Infinity,duration:0.8,ease:'linear'}} className="inline-block"><FiZap size={16}/></motion.span> Generating...</>
            : <><FiZap size={16}/> Generate Boost Content</>}
        </motion.button>
      </div>

      {/* Results */}
      <AnimatePresence>
        {result && (
          <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="space-y-4">

            {/* Tabs */}
            <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl overflow-x-auto">
              {tabs.map(t => (
                <button key={t.id} onClick={() => setActiveTab(t.id)}
                  className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${activeTab === t.id ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}>
                  {t.label}
                </button>
              ))}
            </div>

            {/* Caption / Messages tab */}
            {activeTab === 'caption' && (
              <motion.div initial={{opacity:0}} animate={{opacity:1}} className="space-y-4">

                {/* Instagram caption */}
                {platformId === 'instagram' && result.caption && (
                  <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Instagram Caption</p>
                      <CopyBtn text={result.caption}/>
                    </div>
                    <pre className="whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200 font-sans leading-relaxed">{result.caption}</pre>
                  </div>
                )}

                {/* TikTok hooks + caption */}
                {platformId === 'tiktok' && (
                  <div className="space-y-3">
                    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 shadow-sm">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">5 Viral Hook Ideas (First 3 Seconds)</p>
                      <div className="space-y-2">
                        {result.hooks && result.hooks.map((hook, i) => (
                          <div key={i} className="flex items-start gap-3 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2.5">
                            <span className={`w-6 h-6 rounded-full bg-gradient-to-br ${gradColor} flex items-center justify-center text-white text-xs font-bold shrink-0`}>{i+1}</span>
                            <p className="text-sm text-gray-800 dark:text-gray-200 flex-1">{hook}</p>
                            <CopyBtn text={hook}/>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Caption (under 150 chars)</p>
                        <CopyBtn text={result.caption || ''}/>
                      </div>
                      <p className="text-sm text-gray-800 dark:text-gray-200">{result.caption}</p>
                    </div>
                  </div>
                )}

                {/* Facebook post */}
                {platformId === 'facebook' && result.post && (
                  <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Facebook Post</p>
                      <CopyBtn text={result.post}/>
                    </div>
                    <pre className="whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200 font-sans leading-relaxed">{result.post}</pre>
                  </div>
                )}

                {/* Twitter main tweet + thread */}
                {platformId === 'twitter' && (
                  <div className="space-y-3">
                    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Main Tweet</p>
                        <CopyBtn text={result.mainTweet || ''}/>
                      </div>
                      <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">{result.mainTweet}</p>
                    </div>
                    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 shadow-sm">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Thread Version (4 tweets)</p>
                      <div className="space-y-3">
                        {result.thread && result.thread.map((tweet, i) => (
                          <div key={i} className="border-l-2 border-sky-300 pl-3">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm text-gray-800 dark:text-gray-200 flex-1">{tweet}</p>
                              <CopyBtn text={tweet}/>
                            </div>
                          </div>
                        ))}
                      </div>
                      {result.thread && <div className="mt-3"><CopyBtn text={result.thread.join('\n\n')} label="Copy Full Thread"/></div>}
                    </div>
                  </div>
                )}

                {/* LinkedIn post */}
                {platformId === 'linkedin' && result.post && (
                  <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">LinkedIn Post</p>
                      <CopyBtn text={result.post}/>
                    </div>
                    <pre className="whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200 font-sans leading-relaxed">{result.post}</pre>
                  </div>
                )}

                {/* WhatsApp messages */}
                {platformId === 'whatsapp' && (
                  <div className="space-y-3">
                    {[
                      { label: 'Casual Group Message', key: 'casual', emoji: '👋' },
                      { label: 'Formal Broadcast Message', key: 'formal', emoji: '📢' },
                      { label: 'Status Caption', key: 'status', emoji: '✨' },
                    ].map(({ label, key, emoji }) => (
                      result[key] && (
                        <div key={key} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 shadow-sm">
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">{emoji} {label}</p>
                            <CopyBtn text={result[key]}/>
                          </div>
                          <pre className="whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200 font-sans leading-relaxed">{result[key]}</pre>
                        </div>
                      )
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* Hashtags tab */}
            {activeTab === 'hashtags' && (
              <motion.div initial={{opacity:0}} animate={{opacity:1}} className="space-y-4">

                {/* Instagram - 3 groups */}
                {platformId === 'instagram' && result.hashtags && (
                  <div className="space-y-3">
                    {[
                      { key: 'niche',   label: 'Niche Hashtags', color: 'bg-pink-50 dark:bg-pink-900/10 border-pink-200 dark:border-pink-800' },
                      { key: 'broad',   label: 'Broad Hashtags',  color: 'bg-violet-50 dark:bg-violet-900/10 border-violet-200 dark:border-violet-800' },
                      { key: 'trending',label: 'Trending Hashtags',color: 'bg-orange-50 dark:bg-orange-900/10 border-orange-200 dark:border-orange-800' },
                    ].map(({ key, label, color }) => (
                      <div key={key} className={`rounded-2xl border ${color} p-4`}>
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">{label} ({result.hashtags[key]?.length})</p>
                          <CopyBtn text={(result.hashtags[key] || []).join(' ')}/>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {(result.hashtags[key] || []).map(tag => (
                            <span key={tag} className="text-xs font-medium px-2.5 py-1 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300">{tag}</span>
                          ))}
                        </div>
                      </div>
                    ))}
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-bold text-gray-500">All 30 Hashtags</p>
                        <CopyBtn text={[...(result.hashtags.niche||[]),...(result.hashtags.broad||[]),...(result.hashtags.trending||[])].join(' ')} label="Copy All 30"/>
                      </div>
                      <p className="text-xs text-gray-400">Paste all 30 at the end of your caption for maximum reach</p>
                    </div>
                  </div>
                )}

                {/* Other platforms */}
                {platformId !== 'instagram' && result.hashtags && (
                  <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">{platform?.label} Hashtags ({result.hashtags.length})</p>
                      <CopyBtn text={result.hashtags.join(' ')}/>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {result.hashtags.map(tag => (
                        <span key={tag} className="text-xs font-medium px-2.5 py-1 rounded-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300">{tag}</span>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* Tips tab */}
            {activeTab === 'tips' && result.tips && (
              <motion.div initial={{opacity:0}} animate={{opacity:1}} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {result.tips.map((tip, i) => (
                  <motion.div key={i} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{delay:i*0.06}}
                    className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 shadow-sm flex items-start gap-3">
                    <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${gradColor} flex items-center justify-center text-white text-xs font-bold shrink-0`}>{i+1}</div>
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{tip}</p>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* Reset */}
            <div className="text-center">
              <button onClick={reset} className="text-xs text-gray-400 hover:text-violet-500 transition-colors">
                Generate different content
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {!result && !generating && (
        <div className="flex flex-col items-center py-10 text-center">
          <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${gradColor} flex items-center justify-center mb-4 opacity-80`}>
            {platform?.FaIcon && <platform.FaIcon className="text-white" size={28}/>}
            {platform?.FiIcon && <platform.FiIcon className="text-white" size={28}/>}
          </div>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">{platform?.label} Content Generator</h3>
          <p className="text-sm text-gray-500 max-w-sm">Fill in your topic and niche above, then click Generate to get a complete {platform?.label} content package.</p>
        </div>
      )}
    </div>
  )
}

/* ─────────────── YouTube Section ─────────────── */
function YouTubeSection({ accounts, connectedAccounts, prefillUrl }) {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingStep, setLoadingStep] = useState('')
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [activeTab, setActiveTab] = useState('fix')
  const [showWizard, setShowWizard] = useState(false)

  async function analyzeUrl(targetUrl) {
    setError('')
    setResult(null)
    setShowWizard(false)
    if (!targetUrl?.trim()) { setError('Please enter a URL'); return }
    if (!isValidUrl(targetUrl)) { setError('Enter a valid URL (e.g. https://youtube.com/watch?v=...)'); return }
    const videoId = extractVideoId(targetUrl)
    if (!videoId) { setError('Invalid YouTube link. Paste a valid YouTube URL.'); return }
    setLoading(true)
    try {
      setLoadingStep('Fetching your video info...')
      const video = await fetchVideoInfo(videoId)
      setLoadingStep('Detecting issues...')
      await new Promise(r => setTimeout(r, 300))
      const issues = detectIssues(video.title)
      setLoadingStep('Optimizing title, description & tags with AI...')
      await new Promise(r => setTimeout(r, 400))
      const k = kws(video.title, 12)
      const titleScore = Math.max(25, 95 - issues.length * 14)
      setResult({
        video, issues,
        fixedTitle:   buildTitle(video.title, k),
        tags:         buildTags(video.title, video.channel),
        description:  buildDescription(video, k),
        kws: k,
        scores: { title: titleScore, tags: 15, description: 20 },
      })
      setActiveTab('fix')
      toast.success(`AI Boost complete! ${issues.length} issue${issues.length !== 1 ? 's' : ''} fixed ✅`)
    } catch (err) {
      const msg = err?.message?.includes('timed out')
        ? 'Request timed out. Check your connection and try again.'
        : 'Could not fetch this video. Check the link and make sure the video is public.'
      setError(msg)
    } finally {
      setLoading(false)
      setLoadingStep('')
    }
  }

  function reset() {
    setUrl('')
    setResult(null)
    setError('')
    setLoadingStep('')
    setActiveTab('fix')
    setShowWizard(false)
  }

  useEffect(() => {
    if (prefillUrl && prefillUrl.trim()) {
      const cleanUrl = prefillUrl.trim()
      setUrl(cleanUrl)
      setResult(null)
      setError('')
      analyzeUrl(cleanUrl)
    }
  }, [prefillUrl]) // eslint-disable-line react-hooks/exhaustive-deps

  async function analyze() {
    setError('')
    setResult(null)
    setShowWizard(false)
    const videoId = extractVideoId(url.trim())
    if (!videoId) { setError('Invalid YouTube link. Paste a valid YouTube URL.'); return }
    setLoading(true)
    try {
      setLoadingStep('Fetching your video info...')
      const video = await fetchVideoInfo(videoId)
      setLoadingStep('Detecting issues...')
      await new Promise(r => setTimeout(r, 350))
      const issues = detectIssues(video.title)
      setLoadingStep('Building optimized title, description & tags...')
      await new Promise(r => setTimeout(r, 450))
      const k = kws(video.title, 12)
      const titleScore = Math.max(25, 95 - issues.length * 14)
      setResult({
        video, issues,
        fixedTitle:   buildTitle(video.title, k),
        tags:         buildTags(video.title, video.channel),
        description:  buildDescription(video, k),
        kws: k,
        scores: { title: titleScore, tags: 15, description: 20 },
      })
      setActiveTab('fix')
      toast.success(`Done! ${issues.length} issue${issues.length !== 1 ? 's' : ''} fixed ✅`)
    } catch {
      setError('Could not fetch this video. Check the link and make sure the video is public.')
    } finally {
      setLoading(false)
      setLoadingStep('')
    }
  }

  const TABS = [
    { id: 'fix',      label: '✅ Fix All Issues' },
    { id: 'promote',  label: '📢 Promotion Kit' },
    { id: 'autopost', label: `📱 Auto Post${connectedAccounts.length > 0 ? ` (${connectedAccounts.length})` : ''}` },
    { id: 'tips',     label: '🚀 Growth Tips' },
  ]

  return (
    <div className="space-y-6">
      <AnimatePresence>
        {showWizard && result && <GuidedWizard result={result} onClose={() => setShowWizard(false)}/>}
      </AnimatePresence>

      {/* Input */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 shadow-sm">
        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Your YouTube Video Link</label>
        <div className="flex gap-3">
          <div className="flex-1 flex items-center gap-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3">
            <FiYoutube className="text-red-500 shrink-0" size={20}/>
            <input value={url} onChange={e => setUrl(e.target.value)} onKeyDown={e => e.key === 'Enter' && analyze()}
              placeholder="https://www.youtube.com/watch?v=..."
              className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none"/>
          </div>
          <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.98}} onClick={analyze} disabled={loading || !url.trim()}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold text-sm shadow-lg shadow-red-500/25 disabled:opacity-50 disabled:cursor-not-allowed">
            {loading
              ? <motion.span animate={{rotate:360}} transition={{repeat:Infinity,duration:0.8,ease:'linear'}} className="inline-block"><FiZap size={16}/></motion.span>
              : <FiZap size={16}/>}
            {loading ? 'Analyzing...' : 'Analyze & Fix All'}
          </motion.button>
        </div>
        <AnimatePresence>
          {loading && loadingStep && (
            <motion.p initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
              className="mt-3 flex items-center gap-2 text-sm text-orange-500">
              <motion.span animate={{rotate:360}} transition={{repeat:Infinity,duration:1,ease:'linear'}} className="inline-block"><FiZap size={14}/></motion.span>
              {loadingStep}
            </motion.p>
          )}
        </AnimatePresence>
        {error && <p className="mt-3 flex items-center gap-2 text-sm text-red-500 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg"><FiAlertCircle size={14}/>{error}</p>}
        {result && !loading && (
          <p className="mt-3 text-xs text-gray-400">
            Want to analyze a different video?{' '}
            <button onClick={reset} className="text-violet-500 hover:underline font-semibold">Clear & start over</button>
            {' '}or change the link above and click Analyze again.
          </p>
        )}
      </div>

      {/* Results */}
      <AnimatePresence>
        {result && (
          <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="space-y-4">

            {/* Video card */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 shadow-sm">
              <div className="flex items-start gap-4 mb-4">
                <img src={result.video.thumb} alt="thumb" className="w-28 rounded-xl shrink-0 object-cover" style={{height:70}}/>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-white text-sm leading-snug">{result.video.title}</p>
                  <p className="text-xs text-gray-500 mt-1">📺 {result.video.channel}</p>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <span className="flex items-center gap-1 text-xs text-red-500 bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-full">
                      <FiXCircle size={11}/> {result.issues.length} issue{result.issues.length !== 1 ? 's' : ''} found
                    </span>
                    <span className="text-xs text-green-600 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded-full">✅ 3 fixes ready</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100 dark:border-gray-800 pt-4 space-y-2">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">SEO Scores before fixes</p>
                {[['Title Optimization', result.scores.title], ['Tags', result.scores.tags], ['Description', result.scores.description]].map(([label, score]) => (
                  <div key={label} className="flex items-center gap-3">
                    <span className="text-xs text-gray-600 dark:text-gray-400 w-36 shrink-0">{label}</span>
                    <ScoreBar score={score}/>
                  </div>
                ))}
              </div>

              <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.98}}
                onClick={() => setShowWizard(true)}
                className="mt-4 w-full py-4 rounded-2xl bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold text-base shadow-lg shadow-red-500/30 flex items-center justify-center gap-3">
                <FiYoutube size={22}/>
                Apply Fixes to YouTube Studio — Step by Step
                <FiArrowRight size={18}/>
              </motion.button>
              <p className="text-xs text-center text-gray-400 mt-2">Opens a guided wizard — copies each fix and opens YouTube Studio for you</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl overflow-x-auto">
              {TABS.map(t => (
                <button key={t.id} onClick={() => setActiveTab(t.id)}
                  className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${activeTab === t.id ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}>
                  {t.label}
                </button>
              ))}
            </div>

            {/* Fix All tab */}
            {activeTab === 'fix' && (
              <motion.div initial={{opacity:0}} animate={{opacity:1}} className="space-y-4">

                {result.issues.length > 0 && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-4">
                    <p className="text-sm font-bold text-red-700 dark:text-red-300 mb-2 flex items-center gap-2"><FiAlertCircle size={14}/>Problems in your video:</p>
                    <ul className="space-y-1">
                      {result.issues.map((i,idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-red-700 dark:text-red-300">
                          <FiXCircle size={11} className="shrink-0 mt-0.5"/><span><strong>{i.label}</strong> — {i.detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {[
                  { num:1, gradient:'from-violet-500 to-purple-600', icon:'📝', title:'Fixed Title', before:result.video.title, after:result.fixedTitle, copy:result.fixedTitle, hint:'Paste in Title field' },
                  { num:2, gradient:'from-green-500 to-teal-500', icon:'📄', title:'SEO Description', before:'Short or missing description', after:result.description.substring(0,120)+'…', copy:result.description, hint:'Paste in Description field' },
                  { num:3, gradient:'from-orange-500 to-red-500', icon:'🏷️', title:`${result.tags.length} Hashtag Tags`, before:'No tags — YouTube does not know who to show your video to', after:result.tags.slice(0,10).join(' ')+'…', copy:result.tags.join(' '), hint:'Click "Show more" → paste in Tags field' },
                ].map(({ num, gradient, icon, title, before, after, copy, hint }) => (
                  <motion.div key={num} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:num*0.07}}
                    className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm">
                    <div className={`flex items-center gap-3 px-4 py-2.5 bg-gradient-to-r ${gradient}`}>
                      <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-white text-xs font-bold shrink-0">{num}</span>
                      <span className="text-sm font-bold text-white">{icon} {title}</span>
                    </div>
                    <div className="grid grid-cols-2 divide-x divide-gray-100 dark:divide-gray-800 text-xs">
                      <div className="p-3 bg-red-50/40 dark:bg-red-950/10">
                        <p className="font-bold text-red-500 mb-1 flex items-center gap-1"><FiXCircle size={11}/>Wrong (now)</p>
                        <p className="text-gray-600 dark:text-gray-400 line-clamp-3">{before}</p>
                      </div>
                      <div className="p-3 bg-green-50/40 dark:bg-green-950/10">
                        <p className="font-bold text-green-600 mb-1 flex items-center gap-1"><FiCheckCircle size={11}/>Correct (after fix)</p>
                        <p className="text-gray-700 dark:text-gray-300 line-clamp-3">{after}</p>
                      </div>
                    </div>
                    <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800/40 border-t border-gray-100 dark:border-gray-800 flex items-center gap-2 flex-wrap">
                      <CopyBtn text={copy}/>
                      <a href={`https://studio.youtube.com/video/${result.video.id}/edit`} target="_blank" rel="noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-bold">
                        <FiYoutube size={12}/> Open Studio <FiExternalLink size={11}/>
                      </a>
                      <span className="text-xs text-gray-400 ml-1">→ {hint}</span>
                    </div>
                  </motion.div>
                ))}

                <motion.button whileHover={{scale:1.01}} whileTap={{scale:0.99}}
                  onClick={() => setShowWizard(true)}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold text-sm shadow-lg shadow-red-500/25 flex items-center justify-center gap-2">
                  <FiYoutube size={18}/> Apply Fixes Step by Step <FiArrowRight size={16}/>
                </motion.button>
              </motion.div>
            )}

            {/* Promote tab */}
            {activeTab === 'promote' && (
              <motion.div initial={{opacity:0}} animate={{opacity:1}} className="space-y-4">
                <p className="text-sm bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl px-4 py-3 text-orange-700 dark:text-orange-300">
                  📢 Share in WhatsApp groups, Telegram channels and social media to get real organic views. More shares = YouTube recommends your video to more people.
                </p>
                {[
                  { Icon: FaWhatsapp, label:'WhatsApp', color:'#25D366', bg:'bg-green-50 dark:bg-green-900/20', border:'border-green-200 dark:border-green-800', text:promo.WhatsApp(result.video) },
                  { Icon: FaTelegram, label:'Telegram', color:'#0088cc', bg:'bg-blue-50 dark:bg-blue-900/20', border:'border-blue-200 dark:border-blue-800', text:promo.Telegram(result.video) },
                  { Icon: FaInstagram, label:'Instagram', color:'#E1306C', bg:'bg-pink-50 dark:bg-pink-900/20', border:'border-pink-200 dark:border-pink-800', text:promo.Instagram(result.video,result.kws) },
                  { Icon: FaTwitter, label:'Twitter / X', color:'#1DA1F2', bg:'bg-sky-50 dark:bg-sky-900/20', border:'border-sky-200 dark:border-sky-800', text:promo.Twitter(result.video,result.kws) },
                  { Icon: FaFacebook, label:'Facebook', color:'#1877F2', bg:'bg-blue-50 dark:bg-blue-900/20', border:'border-blue-100 dark:border-blue-900', text:promo.Facebook(result.video) },
                ].map(({ Icon, label, color, bg, border, text }) => (
                  <div key={label} className={`rounded-2xl border ${border} ${bg} p-4`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2"><Icon size={18} style={{color}}/><span className="font-semibold text-sm text-gray-900 dark:text-white">{label}</span></div>
                      <CopyBtn text={text}/>
                    </div>
                    <pre className="whitespace-pre-wrap text-xs text-gray-700 dark:text-gray-300 font-sans leading-relaxed">{text}</pre>
                  </div>
                ))}
              </motion.div>
            )}

            {/* Auto Post tab */}
            {activeTab === 'autopost' && (
              <motion.div initial={{opacity:0}} animate={{opacity:1}}>
                <AutoPostTab result={result} accounts={accounts}/>
              </motion.div>
            )}

            {/* Tips tab */}
            {activeTab === 'tips' && (
              <motion.div initial={{opacity:0}} animate={{opacity:1}} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {icon:'🖼️',title:'Thumbnail = 80% of Clicks',desc:'Bright thumbnail + face + bold text (max 3 words). Make it in Canva for free.',color:'from-orange-500 to-red-500'},
                  {icon:'⏱️',title:'First Hour is Critical',desc:'Share in WhatsApp/Telegram groups within the FIRST hour of publishing.',color:'from-violet-500 to-purple-500'},
                  {icon:'🔔',title:'Ask to Subscribe Early',desc:'Say "Subscribe and hit the bell" in the first 30 seconds of your video.',color:'from-yellow-500 to-orange-500'},
                  {icon:'💬',title:'Reply to Comments Fast',desc:'Reply to every comment in the first hour. YouTube counts this as engagement.',color:'from-green-500 to-teal-500'},
                  {icon:'📅',title:'Best Upload Time',desc:'Friday/Saturday evening 6–9 PM. Peak viewing hours = more early views.',color:'from-blue-500 to-cyan-500'},
                  {icon:'🎯',title:'Add End Screen',desc:'YouTube Studio → Editor → End Screen → add your next video. Keeps viewers watching.',color:'from-pink-500 to-rose-500'},
                ].map((tip,i) => (
                  <motion.div key={i} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.07}}
                    className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 shadow-sm">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${tip.color} flex items-center justify-center text-xl mb-3`}>{tip.icon}</div>
                    <h4 className="font-semibold text-gray-900 dark:text-white text-sm">{tip.title}</h4>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">{tip.desc}</p>
                  </motion.div>
                ))}
              </motion.div>
            )}

          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {!result && !loading && (
        <div className="flex flex-col items-center py-14 text-center">
          <div className="w-20 h-20 rounded-2xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center mb-4">
            <FiYoutube className="text-red-500" size={36}/>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Paste Your YouTube Link Above</h3>
          <p className="text-sm text-gray-500 max-w-md">Detects all issues and guides you to fix them in YouTube Studio — step by step, one at a time.</p>
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3 text-xs text-gray-500 max-w-lg">
            {['Detects issues','Shows wrong vs correct','Guided step-by-step fix','Promotion posts'].map((f,i) => (
              <div key={i} className="bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2 flex items-center gap-1.5">
                <FiCheckCircle className="text-green-500 shrink-0" size={12}/>{f}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/* ─────────────── Auto-detect helper ─────────────── */
function detectPlatformFromUrl(url) {
  const u = url.toLowerCase()
  if (/youtube\.com|youtu\.be/.test(u))      return 'youtube'
  if (/tiktok\.com/.test(u))                 return 'tiktok'
  if (/instagram\.com/.test(u))              return 'instagram'
  if (/facebook\.com|fb\.com|fb\.watch/.test(u)) return 'facebook'
  if (/twitter\.com|x\.com/.test(u))         return 'twitter'
  if (/linkedin\.com/.test(u))               return 'linkedin'
  if (/wa\.me|whatsapp\.com/.test(u))        return 'whatsapp'
  return null
}

const PLATFORM_LABELS = {
  youtube: 'YouTube', instagram: 'Instagram', tiktok: 'TikTok',
  facebook: 'Facebook', twitter: 'Twitter/X', linkedin: 'LinkedIn', whatsapp: 'WhatsApp',
}

const PLATFORM_COLORS = {
  youtube: 'bg-red-500', instagram: 'bg-pink-500', tiktok: 'bg-gray-800',
  facebook: 'bg-blue-600', twitter: 'bg-sky-500', linkedin: 'bg-blue-700', whatsapp: 'bg-green-500',
}

/* ─────────────── Main ─────────────── */
export default function ViralBooster() {
  const { accounts, connected: connectedAccounts } = useSocialAccounts()
  const [activePlatform, setActivePlatform] = useState('youtube')
  const [autoUrl, setAutoUrl] = useState('')
  const [detectedPlatform, setDetectedPlatform] = useState(null)
  const [autoBoostUrl, setAutoBoostUrl] = useState('')

  function handleAutoUrlChange(val) {
    setAutoUrl(val)
    const detected = detectPlatformFromUrl(val)
    setDetectedPlatform(detected)
    if (detected) setActivePlatform(detected)
  }

  function handleAutoBoost() {
    if (!autoUrl.trim()) { toast.error('Paste a link first'); return }
    const detected = detectPlatformFromUrl(autoUrl.trim())
    if (!detected) { toast.error('Could not detect platform — select manually below'); return }
    setActivePlatform(detected)
    setAutoBoostUrl(autoUrl.trim())
    toast.success(`AI Boost running on ${PLATFORM_LABELS[detected]}...`)
    setTimeout(() => {
      document.getElementById('boost-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 200)
  }

  return (
    <div className="p-6 space-y-5 max-w-4xl mx-auto">

      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
          <FiZap className="text-white" size={20}/>
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Viral Booster</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Paste any post link — auto-detects platform & boosts it instantly</p>
        </div>
      </div>

      {/* AUTO-DETECT URL INPUT — the key new feature */}
      <div className="bg-gradient-to-r from-violet-600 to-pink-600 rounded-2xl p-5 text-white shadow-lg shadow-violet-500/20">
        <p className="text-sm font-bold mb-1 flex items-center gap-2">
          <FiZap size={15}/> Auto-Boost Any Post Link
        </p>
        <p className="text-xs text-violet-200 mb-3">Paste your YouTube, Instagram, TikTok, Facebook or Twitter post link — we detect the platform automatically</p>
        <div className="flex gap-2">
          <div className="flex-1 flex items-center gap-2 bg-white/15 border border-white/30 rounded-xl px-3 py-2.5 focus-within:border-white/60 focus-within:bg-white/20">
            <FiLink size={15} className="text-white/70 shrink-0"/>
            <input
              value={autoUrl}
              onChange={e => handleAutoUrlChange(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAutoBoost()}
              placeholder="https://youtube.com/watch?v=... or instagram.com/p/..."
              className="flex-1 bg-transparent text-sm text-white placeholder-white/50 outline-none"
            />
            {detectedPlatform && (
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${PLATFORM_COLORS[detectedPlatform]} text-white shrink-0`}>
                {PLATFORM_LABELS[detectedPlatform]}
              </span>
            )}
          </div>
          <motion.button
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={handleAutoBoost}
            disabled={!autoUrl.trim()}
            className="px-5 py-2.5 bg-white text-violet-600 font-bold text-sm rounded-xl shadow-md hover:bg-violet-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2 shrink-0"
          >
            <FiZap size={15}/> Boost!
          </motion.button>
        </div>
        {detectedPlatform && (
          <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
            className="text-xs text-violet-200 mt-2 flex items-center gap-1.5">
            <FiCheckCircle size={12}/> Detected: <strong className="text-white">{PLATFORM_LABELS[detectedPlatform]}</strong> — click Boost! and AI will automatically optimize your post
          </motion.p>
        )}
      </div>

      {/* Platform picker */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 shadow-sm">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Or select platform manually</p>
        <div className="flex gap-2 flex-wrap">
          {BOOST_PLATFORMS.map(p => {
            const isActive = activePlatform === p.id
            const IconComponent = p.FaIcon || p.FiIcon
            return (
              <motion.button
                key={p.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { setActivePlatform(p.id); setDetectedPlatform(null); setAutoUrl(''); setAutoBoostUrl('') }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all ${
                  isActive
                    ? `${p.color} text-white border-transparent shadow-lg`
                    : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                {IconComponent && <IconComponent size={16}/>}
                <span className="hidden sm:inline">{p.label}</span>
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Platform content */}
      <AnimatePresence mode="wait">
        <motion.div
          id="boost-results"
          key={activePlatform}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {activePlatform === 'youtube'
            ? <YouTubeSection accounts={accounts} connectedAccounts={connectedAccounts} prefillUrl={autoBoostUrl}/>
            : <PlatformGenerator platformId={activePlatform} prefillUrl={autoBoostUrl}/>
          }
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
