import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  FiTarget, FiZap, FiFileText, FiScissors, FiTrendingUp, FiUpload,
  FiChevronRight, FiChevronLeft, FiCheck, FiCopy, FiMusic, FiVideo,
  FiPlay, FiPause, FiDownload, FiRefreshCw, FiPlus, FiTrash2,
} from 'react-icons/fi'
import { FaYoutube, FaTiktok, FaInstagram, FaFacebook, FaTwitter } from 'react-icons/fa'

// ── Constants ──────────────────────────────────────────────────────────────

const STEPS = [
  { id: 'niche',   label: 'Niche',        icon: FiTarget },
  { id: 'idea',    label: 'Video Idea',   icon: FiZap },
  { id: 'script',  label: 'Script',       icon: FiFileText },
  { id: 'editor',  label: 'Video+Audio',  icon: FiScissors },
  { id: 'seo',     label: 'SEO Pack',     icon: FiTrendingUp },
  { id: 'publish', label: 'Publish',      icon: FiUpload },
]

const NICHES = [
  { id: 'music',     label: 'Music',          emoji: '🎵', kw: ['song','music','beat','lyrics','artist','album','track','remix'] },
  { id: 'gaming',    label: 'Gaming',         emoji: '🎮', kw: ['game','gameplay','review','tips','esports','stream','level'] },
  { id: 'tech',      label: 'Tech & Gadgets', emoji: '💻', kw: ['review','unboxing','setup','tutorial','tips','app','software'] },
  { id: 'fitness',   label: 'Fitness',        emoji: '💪', kw: ['workout','training','diet','health','gym','exercise','weight'] },
  { id: 'food',      label: 'Food & Cooking', emoji: '🍕', kw: ['recipe','cooking','restaurant','taste','chef','food','meal'] },
  { id: 'travel',    label: 'Travel',         emoji: '✈️', kw: ['travel','vlog','destination','adventure','explore','trip','country'] },
  { id: 'fashion',   label: 'Fashion',        emoji: '👗', kw: ['outfit','style','trend','lookbook','ootd','fashion','clothes'] },
  { id: 'education', label: 'Education',      emoji: '📚', kw: ['tutorial','learn','tips','guide','how to','explained','course'] },
  { id: 'business',  label: 'Business',       emoji: '💼', kw: ['money','income','startup','entrepreneur','invest','passive','side'] },
  { id: 'lifestyle', label: 'Lifestyle',      emoji: '🌟', kw: ['day in life','routine','morning','productivity','vlog','habits'] },
  { id: 'comedy',    label: 'Comedy',         emoji: '😂', kw: ['funny','prank','reaction','challenge','meme','skit','roast'] },
  { id: 'beauty',    label: 'Beauty',         emoji: '💄', kw: ['makeup','skincare','tutorial','routine','review','glow','products'] },
]

const PLATFORMS = [
  { id: 'youtube',   label: 'YouTube',   Icon: FaYoutube,   color: 'text-red-500',  formats: ['Long-form (10-20 min)','Short (< 1 min)','Tutorial (5-10 min)'] },
  { id: 'tiktok',    label: 'TikTok',    Icon: FaTiktok,    color: 'text-gray-900 dark:text-white', formats: ['Short (15-60s)','Story (1-3 min)'] },
  { id: 'instagram', label: 'Instagram', Icon: FaInstagram, color: 'text-pink-500', formats: ['Reel (15-90s)','Story (15s)','IGTV (5-60 min)'] },
  { id: 'facebook',  label: 'Facebook',  Icon: FaFacebook,  color: 'text-blue-600', formats: ['Short video','Live stream','Watch (3-30 min)'] },
  { id: 'twitter',   label: 'Twitter/X', Icon: FaTwitter,   color: 'text-sky-500',  formats: ['Short clip (< 2 min)','Thread video'] },
]

const AUDIENCES = ['0–1K subs', '1K–10K subs', '10K–100K subs', '100K–1M subs', '1M+ subs']
const GOALS     = ['Get Views', 'Grow Subscribers', 'Drive Traffic', 'Build Brand', 'Make Money']
const DURATIONS = ['Shorts (< 1 min)', '3–5 min', '10 min', '15–20 min', '30+ min']

// ── AI Generators ──────────────────────────────────────────────────────────

const IDEAS_DB = {
  music: [
    { title: 'How I Made a Hit Song in 24 Hours (Full Breakdown)', hook: 'I had $0, no studio, and 24 hours. Here\'s what happened...', views: '50K–200K', difficulty: 'Medium' },
    { title: 'Reacting to YOUR Music — Honest Feedback', hook: 'You sent me your tracks. Let\'s see which ones are ACTUALLY good...', views: '20K–80K', difficulty: 'Easy' },
    { title: 'Beat Making Tutorial — From Scratch to Finished Track', hook: 'Most producers skip this one step. It\'s why your beats sound amateur...', views: '80K–300K', difficulty: 'Hard' },
    { title: 'I Studied the Top 10 Viral Songs — Here\'s the Formula', hook: 'Every viral song has these 3 things in common. I tested them all...', views: '100K–500K', difficulty: 'Medium' },
    { title: 'My Home Studio Setup Under $500 — Full Tour', hook: 'You don\'t need thousands of dollars. This setup gets professional results...', views: '30K–150K', difficulty: 'Easy' },
  ],
  gaming: [
    { title: 'I Played This Game for 100 Hours — Honest Review', hook: '100 hours. Thousands of deaths. One brutally honest review...', views: '80K–400K', difficulty: 'Medium' },
    { title: 'Top 10 Tips Pro Players Don\'t Want You to Know', hook: 'These tips are banned in pro circles because they\'re too powerful...', views: '200K–1M', difficulty: 'Easy' },
    { title: 'I Reached Max Level Using ONLY Starter Gear', hook: 'Everyone said it was impossible. I proved them wrong...', views: '100K–600K', difficulty: 'Hard' },
    { title: 'Reacting to the WORST Gaming Takes on the Internet', hook: 'These gaming takes are so bad they\'re actually impressive...', views: '50K–200K', difficulty: 'Easy' },
    { title: '$200 vs $2000 Gaming Setup — Which Actually Wins?', hook: 'The winner surprised everyone. Seriously.', views: '150K–700K', difficulty: 'Medium' },
  ],
  tech: [
    { title: 'I Replaced My Entire Workflow with AI — Here\'s What Happened', hook: '30 days of only AI tools. My productivity either doubled or crashed...', views: '100K–500K', difficulty: 'Medium' },
    { title: 'Best Budget Creator Setup in 2025 — Full Guide', hook: 'You don\'t need a $5,000 setup. This $600 build beats most pros...', views: '80K–400K', difficulty: 'Easy' },
    { title: 'Honest Review After 6 Months of Daily Use', hook: 'Everyone reviewed this on day 1. I waited 6 months. Big difference...', views: '50K–250K', difficulty: 'Easy' },
    { title: '5 Free AI Tools Replacing Paid Software Right Now', hook: 'I cancelled 5 subscriptions this month. Here\'s what replaced them...', views: '200K–1M', difficulty: 'Easy' },
    { title: 'I Built a Full App Using Only AI — Zero Coding Skills', hook: 'Zero coding experience. 48 hours. One working app...', views: '150K–800K', difficulty: 'Hard' },
  ],
  fitness: [
    { title: 'I Worked Out Every Day for 90 Days — Real Results', hook: 'No filters, no editing. Just 90 days of raw transformation...', views: '100K–600K', difficulty: 'Hard' },
    { title: 'The 20-Minute Workout That Replaces 1 Hour at the Gym', hook: 'Science says this is more effective. Here\'s why...', views: '150K–700K', difficulty: 'Medium' },
    { title: 'What 10,000 Steps a Day Does to Your Body After 30 Days', hook: 'I tracked everything. Results were not what I expected...', views: '80K–400K', difficulty: 'Easy' },
    { title: 'I Ate Like a Pro Athlete for 2 Weeks — Full Breakdown', hook: 'Professional athletes eat $800 of food a week. I tried it on $100...', views: '60K–300K', difficulty: 'Medium' },
    { title: '5 Gym Mistakes That Are Wasting Your Time', hook: 'I made all 5 of these. Years of wasted progress. Don\'t do this...', views: '200K–1M', difficulty: 'Easy' },
  ],
  food: [
    { title: 'I Ate Only ONE Country\'s Food for a Week', hook: 'Day 1 was amazing. Day 7 was a disaster...', views: '100K–500K', difficulty: 'Medium' },
    { title: '5 Recipes That Went Viral — Are They Actually Good?', hook: 'I made every viral recipe. Some were great. Some were lies...', views: '80K–400K', difficulty: 'Easy' },
    { title: 'Restaurant vs Homemade — Which is Actually Cheaper?', hook: 'The math will shock you. I tracked every penny...', views: '60K–300K', difficulty: 'Easy' },
    { title: 'I Learned to Cook in 30 Days — Here\'s My Journey', hook: 'I couldn\'t boil water. Now I cook 3-star meals. Here\'s how...', views: '50K–250K', difficulty: 'Medium' },
    { title: 'The Secret Behind Every Perfect Recipe Revealed', hook: 'Chefs don\'t want you to know this one technique...', views: '120K–600K', difficulty: 'Medium' },
  ],
  travel: [
    { title: 'I Traveled to [Country] on $50/Day — Full Guide', hook: 'Everyone said it was impossible. Here\'s how I did it...', views: '100K–500K', difficulty: 'Medium' },
    { title: 'Hidden Gems Nobody Talks About in [City]', hook: 'I spent 30 days finding places tourists never see...', views: '80K–400K', difficulty: 'Easy' },
    { title: 'Solo Travel vs Group Travel — Honest Comparison', hook: 'I\'ve done both 50+ times. The truth might surprise you...', views: '60K–300K', difficulty: 'Easy' },
    { title: 'The Worst Travel Mistakes I Made — Don\'t Copy Me', hook: 'I lost $2,000 on one trip. Here\'s exactly what went wrong...', views: '150K–700K', difficulty: 'Easy' },
    { title: 'I Spent 1 Week in the Most Remote Place on Earth', hook: 'No electricity. No wifi. No other humans for miles...', views: '200K–1M', difficulty: 'Hard' },
  ],
  business: [
    { title: 'How I Made $10K/Month — Step by Step Breakdown', hook: 'I started with $0. Here\'s exactly what I did, month by month...', views: '200K–1M', difficulty: 'Medium' },
    { title: '5 Side Hustles That Actually Work in 2025', hook: 'I tested 20 side hustles. Only 5 made real money...', views: '300K–1M', difficulty: 'Easy' },
    { title: 'I Analyzed 100 Successful Startups — Here\'s the Pattern', hook: 'Every successful startup has these 3 things in common...', views: '100K–500K', difficulty: 'Hard' },
    { title: 'Why 90% of Businesses Fail in Year 1 — The Real Reason', hook: 'It\'s not money, skills, or luck. It\'s something you can fix today...', views: '150K–700K', difficulty: 'Medium' },
    { title: 'The Business Model Nobody Talks About That Prints Money', hook: 'I discovered this by accident. Now it\'s my main income...', views: '200K–900K', difficulty: 'Medium' },
  ],
  education: [
    { title: 'I Learned [Skill] in 30 Days — Here\'s What Actually Works', hook: 'Most tutorials are wrong. This is what the research actually says...', views: '100K–500K', difficulty: 'Medium' },
    { title: 'The Study Method That Doubled My Retention', hook: 'I was failing my exams. Then I found this technique...', views: '80K–400K', difficulty: 'Easy' },
    { title: 'Why Traditional Education is Broken — And What Replaces It', hook: 'I spent $50K on a degree. Here\'s what I wish I knew first...', views: '150K–700K', difficulty: 'Medium' },
    { title: 'Learn Anything 10x Faster With This One Technique', hook: 'NASA uses this. So do Olympic athletes. Here\'s how...', views: '200K–1M', difficulty: 'Easy' },
    { title: 'The Ultimate Beginner Guide to [Topic] — Start Here', hook: 'I\'ll take you from zero to competent in this one video...', views: '100K–600K', difficulty: 'Medium' },
  ],
}

function getIdeas(niche) {
  return (IDEAS_DB[niche] || IDEAS_DB.music).map((idea, i) => ({ ...idea, id: i }))
}

function buildScript(idea, niche, duration) {
  const short = duration && duration.includes('1 min')
  if (short) {
    return {
      '🎣 Hook (0–3s)':     idea.hook,
      '💡 Main Point (3–45s)': `Here's the key:\n\n• Point 1: [Your main insight about "${idea.title}"]\n• Point 2: [Supporting evidence or quick example]\n• Point 3: [The surprise twist that keeps them watching]`,
      '📢 CTA (45–60s)':    `Drop a follow for part 2. Comment "${niche.toUpperCase()}" below and I'll send you the full breakdown.`,
    }
  }
  return {
    '🎣 Hook (0–30s)':        `"${idea.hook}"\n\nShow the end result first → cut to title card → "Here's exactly how I did it, step by step..."`,
    '👋 Intro (30s–2min)':    `Introduce yourself + establish why you're credible on this topic.\nTease the value: "By the end of this video, you'll know exactly how to [main benefit]"\nPattern interrupt: Drop a shocking stat or surprising fact about ${niche}.`,
    '📖 Main Content (2–8min)': `SECTION 1 — The Problem\n→ Why most people struggle with this\n→ The mistake 90% of creators make\n→ Show don't tell — demonstrate with footage\n\nSECTION 2 — The Solution\n→ Step 1: [First actionable step]\n→ Step 2: [Second actionable step]\n→ Step 3: [Third actionable step]\n→ Real example or case study\n\nSECTION 3 — The Results\n→ Show the before/after\n→ Address "but what if..." objections`,
    '📢 CTA (8–9min)':        `"If this helped, smash that like — it takes 2 seconds and helps this channel grow"\n"Subscribe + hit the bell — I post every [day] at [time]"\n"Comment below: [specific question related to your video]"`,
    '🎬 Outro (9–10min)':     `Recap the 3 main points in one sentence each.\nTeaser: "In my next video, I'll show you [related topic]"\n"See you in the next one!"`,
    '🎥 B-Roll Notes':         `• Opening: screen recording + face cam split\n• Section 1: footage of common mistakes\n• Section 2: screen record each step\n• Section 3: before/after split screen\n• Music: lo-fi/upbeat at 20–30% volume`,
  }
}

function buildSEO(idea, niche) {
  const n     = NICHES.find(x => x.id === niche)
  const label = n?.label || niche
  const kw    = n?.kw || []
  const title = idea.title

  const titleVariants = [
    title,
    `${title} (${new Date().getFullYear()})`,
    `[MUST WATCH] ${title}`,
    `${title} | Complete Guide`,
    title.replace('I ', '').replace('My ', ''),
  ]

  const tags = [
    ...kw.slice(0, 6),
    label.toLowerCase(),
    `${label.toLowerCase()} tips`,
    `${label.toLowerCase()} tutorial`,
    `${label.toLowerCase()} for beginners`,
    `${label.toLowerCase()} 2025`,
    `best ${label.toLowerCase()} content`,
    `how to ${kw[0] || 'grow'}`,
    `viral ${niche}`,
    `${niche} growth`,
    `youtube ${niche}`,
    'content creator',
    'social media',
    'digital marketing',
    'grow on youtube',
    'youtube tips 2025',
    'content creation',
    'creator tips',
    'youtube algorithm',
    'viral video',
    'get more views',
    'youtube growth',
    'social media marketing',
    'video marketing',
    'creator economy',
  ].slice(0, 30)

  const description = `${idea.hook}\n\n🔥 In this video, I'll break down exactly how to ${title.toLowerCase()}.\n\nWHAT YOU'LL LEARN:\n✅ [Key insight 1 about ${label}]\n✅ [Key insight 2]\n✅ [The one thing most people miss]\n\n⏱️ TIMESTAMPS:\n0:00 – Introduction\n0:30 – The Setup\n2:00 – Main Content\n5:00 – Results & Tips\n8:00 – Final Thoughts\n9:00 – Recap\n\n🔔 SUBSCRIBE for more ${label} content every week!\n👍 LIKE if this helped you\n💬 COMMENT: Tell me your biggest ${label} challenge\n\n📱 FOLLOW ME:\n→ Instagram: @[your_handle]\n→ TikTok: @[your_handle]\n\n#${label.replace(/\s/g,'')} #${kw[0] || 'content'} #YouTube`

  const bgColor = { music:'#DC2626', gaming:'#7C3AED', tech:'#2563EB', fitness:'#DC2626', food:'#D97706', travel:'#059669', fashion:'#DB2777', education:'#2563EB', business:'#1D4ED8', lifestyle:'#7C3AED', comedy:'#EA580C', beauty:'#BE185D' }[niche] || '#7C3AED'

  return {
    titleVariants,
    tags,
    description,
    thumbnail: {
      line1: title.split('—')[0].trim().toUpperCase().slice(0, 30),
      line2: title.split('—')[1]?.trim().toUpperCase() || 'FULL BREAKDOWN',
      bgColor,
    },
  }
}

function buildChecklist() {
  return [
    { cat: 'Before Upload', items: [
      'Video exported in 1080p minimum (1920×1080)',
      'Audio balanced — no clipping, clear voice',
      'Hook delivers within the first 30 seconds',
      'No unlicensed copyrighted music',
      'Captions / subtitles added',
    ]},
    { cat: 'Upload Settings', items: [
      'Title includes primary keyword naturally',
      'Description has timestamps + links',
      '30 tags added (mix of broad + niche)',
      'Custom thumbnail uploaded (1280×720)',
      'Category set correctly',
      'End screens added (last 20 seconds)',
      'Cards added at key moments',
    ]},
    { cat: 'Post-Upload (First Hour)', items: [
      'Share to all connected social platforms',
      'Pin a comment with key links or question',
      'Post in 2–3 relevant Facebook Groups / Reddit threads',
      'Reply to every comment in first 2 hours (boosts algorithm)',
      'Add video to a relevant playlist',
    ]},
    { cat: 'Growth Actions', items: [
      'Check analytics at 24h, 48h, 7 days',
      'Boost best-performing comment with a heart',
      'Create a short clip of best moment for TikTok/Reels',
      'Reach out to 2–3 similar creators to share or collab',
    ]},
  ]
}

// ── Shared UI ──────────────────────────────────────────────────────────────

function CopyBtn({ text, label = 'Copy' }) {
  const [copied, setCopied] = useState(false)
  function copy() {
    navigator.clipboard.writeText(text)
    setCopied(true)
    toast.success('Copied!')
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button onClick={copy}
      className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg font-medium transition-all ${copied ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
      {copied ? <FiCheck size={11}/> : <FiCopy size={11}/>} {copied ? 'Copied!' : label}
    </button>
  )
}

function NavButtons({ onBack, onNext, nextLabel = 'Continue', disabled = false }) {
  return (
    <div className="flex justify-between pt-2">
      {onBack ? (
        <button onClick={onBack} className="flex items-center gap-2 px-5 py-2.5 text-sm text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 font-medium">
          <FiChevronLeft size={16}/> Back
        </button>
      ) : <div/>}
      <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
        onClick={onNext} disabled={disabled}
        className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-violet-600 to-pink-600 text-white font-bold rounded-xl shadow-lg shadow-violet-500/25 disabled:opacity-40 disabled:cursor-not-allowed text-sm">
        {nextLabel} <FiChevronRight size={16}/>
      </motion.button>
    </div>
  )
}

// ── Step 1: Niche ──────────────────────────────────────────────────────────

function NicheStep({ data, onChange, onNext }) {
  const ok = data.niche && data.platform && data.audience && data.goal
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-bold text-gray-900 dark:text-white mb-1">What's your content niche?</p>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {NICHES.map(n => (
            <motion.button key={n.id} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => onChange('niche', n.id)}
              className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all ${data.niche === n.id ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-violet-300'}`}>
              <span className="text-2xl">{n.emoji}</span>
              <span className={`text-xs font-semibold ${data.niche === n.id ? 'text-violet-600 dark:text-violet-400' : 'text-gray-600 dark:text-gray-400'}`}>{n.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-bold text-gray-900 dark:text-white mb-2">Primary Platform</p>
        <div className="flex gap-2 flex-wrap">
          {PLATFORMS.map(p => {
            const I = p.Icon
            return (
              <motion.button key={p.id} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                onClick={() => onChange('platform', p.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 text-sm font-semibold transition-all ${data.platform === p.id ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:border-violet-300'}`}>
                <I size={15} className={data.platform === p.id ? 'text-violet-500' : p.color}/> {p.label}
              </motion.button>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-sm font-bold text-gray-900 dark:text-white mb-2">Channel Size</p>
          <div className="space-y-1.5">
            {AUDIENCES.map(a => (
              <button key={a} onClick={() => onChange('audience', a)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm border transition-all ${data.audience === a ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300 font-semibold' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300'}`}>
                {a}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm font-bold text-gray-900 dark:text-white mb-2">Main Goal</p>
          <div className="space-y-1.5">
            {GOALS.map(g => (
              <button key={g} onClick={() => onChange('goal', g)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm border transition-all ${data.goal === g ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300 font-semibold' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300'}`}>
                {g}
              </button>
            ))}
          </div>
        </div>
      </div>

      <NavButtons onNext={onNext} nextLabel="Generate Video Ideas" disabled={!ok}/>
    </div>
  )
}

// ── Step 2: Idea Generator ─────────────────────────────────────────────────

function IdeaStep({ nicheData, onSelect, onNext, onBack }) {
  const [ideas, setIdeas]       = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading]   = useState(false)
  const [duration, setDuration] = useState('10 min')

  function load() {
    setLoading(true)
    setIdeas([])
    setSelected(null)
    setTimeout(() => { setIdeas(getIdeas(nicheData.niche)); setLoading(false) }, 700)
  }

  useEffect(() => { load() }, [])

  function pick(idea) {
    setSelected(idea)
    onSelect({ ...idea, duration })
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-gray-900 dark:text-white">AI-Generated Video Ideas</p>
          <p className="text-xs text-gray-400">
            Niche: <strong>{NICHES.find(n => n.id === nicheData.niche)?.label}</strong> · {nicheData.audience} · {PLATFORMS.find(p => p.id === nicheData.platform)?.label}
          </p>
        </div>
        <button onClick={load} className="flex items-center gap-1 text-xs text-violet-600 dark:text-violet-400 hover:text-violet-700 font-semibold">
          <FiRefreshCw size={13}/> Refresh
        </button>
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-500 mb-2">Video Duration</p>
        <div className="flex gap-2 flex-wrap">
          {DURATIONS.map(d => (
            <button key={d} onClick={() => setDuration(d)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${duration === d ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400' : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-300'}`}>
              {d}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="h-20 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse"/>)}
        </div>
      ) : (
        <div className="space-y-2.5">
          {ideas.map(idea => (
            <motion.button key={idea.id} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
              onClick={() => pick(idea)}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all ${selected?.id === idea.id ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-violet-300 dark:hover:border-violet-700'}`}>
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-gray-900 dark:text-white leading-snug">{idea.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 italic">Hook: "{idea.hook}"</p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="text-xs font-bold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded-full">{idea.views}</span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${idea.difficulty === 'Easy' ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : idea.difficulty === 'Medium' ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400' : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'}`}>{idea.difficulty}</span>
                </div>
              </div>
              {selected?.id === idea.id && (
                <p className="text-xs text-violet-600 dark:text-violet-400 font-semibold mt-1.5 flex items-center gap-1"><FiCheck size={11}/> Selected</p>
              )}
            </motion.button>
          ))}
        </div>
      )}

      <NavButtons onBack={onBack} onNext={onNext} nextLabel="Write Script" disabled={!selected}/>
    </div>
  )
}

// ── Step 3: Script Writer ──────────────────────────────────────────────────

function ScriptStep({ idea, nicheData, onNext, onBack }) {
  const [sections, setSections] = useState(null)
  const [loading, setLoading]   = useState(true)
  const [editing, setEditing]   = useState(false)

  useEffect(() => {
    setLoading(true)
    setTimeout(() => {
      setSections(buildScript(idea, nicheData.niche, idea?.duration))
      setLoading(false)
    }, 1000)
  }, [])

  const fullText = sections ? Object.entries(sections).map(([k, v]) => `${k}\n${v}`).join('\n\n---\n\n') : ''

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-gray-900 dark:text-white">AI Script</p>
          <p className="text-xs text-gray-400 max-w-xs truncate">{idea?.title}</p>
        </div>
        <div className="flex gap-2">
          <CopyBtn text={fullText} label="Copy All"/>
          <button onClick={() => setEditing(!editing)}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium border transition-all ${editing ? 'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 border-violet-300' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700'}`}>
            {editing ? '✅ Done' : '✏️ Edit'}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse"/>)}</div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
          {sections && Object.entries(sections).map(([key, val]) => (
            <div key={key} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-gray-700 dark:text-gray-300">{key}</p>
                <CopyBtn text={val}/>
              </div>
              {editing ? (
                <textarea value={val}
                  onChange={e => setSections(prev => ({ ...prev, [key]: e.target.value }))}
                  className="w-full text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 outline-none resize-none focus:border-violet-400 font-sans"
                  rows={Math.max(3, val.split('\n').length + 1)}/>
              ) : (
                <pre className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-sans leading-relaxed">{val}</pre>
              )}
            </div>
          ))}
        </div>
      )}

      <NavButtons onBack={onBack} onNext={() => onNext(sections)} nextLabel="Open Video Editor" disabled={loading}/>
    </div>
  )
}

// ── Step 4: Video + Audio Editor ───────────────────────────────────────────

const FILTERS = [
  { id: 'original',  label: 'Original',  css: 'none' },
  { id: 'cinematic', label: 'Cinematic', css: 'contrast(1.1) saturate(0.85) brightness(0.95)' },
  { id: 'warm',      label: 'Warm',      css: 'sepia(0.3) saturate(1.3) brightness(1.05)' },
  { id: 'cool',      label: 'Cool',      css: 'saturate(0.9) hue-rotate(20deg) brightness(1.05)' },
  { id: 'bw',        label: 'B&W',       css: 'grayscale(1) contrast(1.1)' },
  { id: 'vibrant',   label: 'Vibrant',   css: 'saturate(1.6) contrast(1.05)' },
  { id: 'fade',      label: 'Fade',      css: 'brightness(1.1) saturate(0.7) contrast(0.9)' },
  { id: 'drama',     label: 'Drama',     css: 'contrast(1.3) saturate(0.8) brightness(0.9)' },
]

function EditorStep({ idea, onNext, onBack }) {
  const videoRef    = useRef(null)
  const audioRef    = useRef(null)
  const canvasRef   = useRef(null)
  const rafRef      = useRef(null)
  const recRef      = useRef(null)
  const chunksRef   = useRef([])

  const [videoFile, setVideoFile]     = useState(null)
  const [audioFile, setAudioFile]     = useState(null)
  const [videoUrl, setVideoUrl]       = useState(null)
  const [audioUrl, setAudioUrl]       = useState(null)
  const [playing, setPlaying]         = useState(false)
  const [recording, setRecording]     = useState(false)
  const [exported, setExported]       = useState(null)
  const [filter, setFilter]           = useState('original')
  const [overlays, setOverlays]       = useState([])
  const [newText, setNewText]         = useState('')
  const [textPos, setTextPos]         = useState('bottom')
  const [audioVol, setAudioVol]       = useState(0.7)
  const [videoVol, setVideoVol]       = useState(1)
  const [audioOffset, setAudioOffset] = useState(0)
  const [trimStart, setTrimStart]     = useState(0)
  const [trimEnd, setTrimEnd]         = useState(100)
  const [duration, setDuration]       = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [tool, setTool]               = useState('audio')

  const filterCss = FILTERS.find(f => f.id === filter)?.css || 'none'
  const fmt = s => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`

  function loadVideo(file) {
    if (!file) return
    setVideoFile(file)
    const url = URL.createObjectURL(file)
    setVideoUrl(url)
    setExported(null)
  }

  function loadAudio(file) {
    if (!file) return
    setAudioFile(file)
    setAudioUrl(URL.createObjectURL(file))
  }

  useEffect(() => {
    const v = videoRef.current
    if (!v || !videoUrl) return
    v.src = videoUrl
    v.onloadedmetadata = () => { setDuration(v.duration); setTrimEnd(v.duration) }
    v.ontimeupdate = () => setCurrentTime(v.currentTime)
  }, [videoUrl])

  useEffect(() => {
    if (audioRef.current && audioUrl) { audioRef.current.src = audioUrl; audioRef.current.volume = audioVol }
  }, [audioUrl])

  useEffect(() => { if (audioRef.current) audioRef.current.volume = audioVol }, [audioVol])
  useEffect(() => { if (videoRef.current) videoRef.current.volume = videoVol }, [videoVol])

  useEffect(() => {
    const canvas = canvasRef.current
    const video  = videoRef.current
    if (!canvas || !video || !videoUrl) return
    const ctx = canvas.getContext('2d')
    function draw() {
      if (video.readyState >= 2) {
        canvas.width  = video.videoWidth  || 640
        canvas.height = video.videoHeight || 360
        ctx.drawImage(video, 0, 0)
        overlays.forEach(o => {
          ctx.font = `bold 36px sans-serif`
          ctx.fillStyle = '#ffffff'
          ctx.strokeStyle = 'rgba(0,0,0,0.6)'
          ctx.lineWidth = 3
          ctx.textAlign = 'center'
          const x = canvas.width / 2
          const y = o.pos === 'top' ? 55 : o.pos === 'middle' ? canvas.height/2 : canvas.height - 45
          ctx.strokeText(o.text, x, y)
          ctx.fillText(o.text, x, y)
        })
      }
      rafRef.current = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(rafRef.current)
  }, [videoUrl, overlays])

  function togglePlay() {
    const v = videoRef.current, a = audioRef.current
    if (!v) return
    if (v.paused) {
      v.currentTime = (trimStart / 100) * duration
      if (a && audioUrl) a.currentTime = Math.max(0, (trimStart/100)*duration + audioOffset)
      v.play(); if (a && audioUrl) a.play()
      setPlaying(true)
    } else {
      v.pause(); if (a) a.pause()
      setPlaying(false)
    }
  }

  function addText() {
    if (!newText.trim()) return
    setOverlays(p => [...p, { id: Date.now(), text: newText, pos: textPos }])
    setNewText('')
    toast.success('Text added!')
  }

  async function startExport() {
    const canvas = canvasRef.current, v = videoRef.current, a = audioRef.current
    if (!canvas || !v) { toast.error('Upload a video first'); return }
    chunksRef.current = []

    const canvasStream = canvas.captureStream(30)
    const tracks = [...canvasStream.getTracks()]

    if (audioUrl && a) {
      try {
        const ctx = new AudioContext()
        const dest = ctx.createMediaStreamDestination()
        const src  = ctx.createMediaElementSource(a)
        src.connect(dest); src.connect(ctx.destination)
        tracks.push(...dest.stream.getTracks())
      } catch { /* audio node already connected */ }
    }

    recRef.current = new MediaRecorder(new MediaStream(tracks), { mimeType: 'video/webm' })
    recRef.current.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data) }
    recRef.current.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' })
      setExported(blob)
      setRecording(false)
      setPlaying(false)
      toast.success('Export done! Click Download to save.')
    }

    v.currentTime = (trimStart/100)*duration
    if (a && audioUrl) a.currentTime = Math.max(0, (trimStart/100)*duration + audioOffset)
    recRef.current.start()
    v.play(); if (a && audioUrl) a.play()
    setRecording(true); setPlaying(true)

    const ms = ((trimEnd - trimStart)/100) * duration * 1000
    setTimeout(() => { recRef.current?.state === 'recording' && recRef.current.stop(); v.pause(); if(a) a.pause() }, ms)
  }

  function download() {
    if (!exported) return
    const a = document.createElement('a')
    a.href = URL.createObjectURL(exported)
    a.download = `${idea?.title?.slice(0,30)||'export'}.webm`
    a.click()
  }

  const TOOLS = [
    { id: 'audio',  label: '🎵 Audio Sync' },
    { id: 'trim',   label: '✂️ Trim' },
    { id: 'text',   label: '📝 Text' },
    { id: 'filter', label: '🎨 Filter' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-gray-900 dark:text-white">Video + Audio Editor</p>
        <span className="text-xs text-gray-400">Browser-based · No watermark · Private</span>
      </div>

      {/* Upload row */}
      <div className="grid grid-cols-2 gap-3">
        <label className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed cursor-pointer transition-all ${videoFile ? 'border-green-400 bg-green-50 dark:bg-green-900/10' : 'border-gray-300 dark:border-gray-700 hover:border-violet-400 bg-gray-50 dark:bg-gray-800/50'}`}>
          <FiVideo size={22} className={videoFile ? 'text-green-500' : 'text-gray-400'}/>
          <span className="text-xs font-semibold text-center text-gray-500 dark:text-gray-400 leading-snug">
            {videoFile ? `✅ ${videoFile.name.slice(0,22)}` : 'Upload Video\nMP4 / MOV / WebM'}
          </span>
          <input type="file" accept="video/*" className="hidden" onChange={e => loadVideo(e.target.files[0])}/>
        </label>

        <label className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed cursor-pointer transition-all ${audioFile ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/10' : 'border-gray-300 dark:border-gray-700 hover:border-violet-400 bg-gray-50 dark:bg-gray-800/50'}`}>
          <FiMusic size={22} className={audioFile ? 'text-blue-500' : 'text-gray-400'}/>
          <span className="text-xs font-semibold text-center text-gray-500 dark:text-gray-400 leading-snug">
            {audioFile ? `✅ ${audioFile.name.slice(0,22)}` : 'Background Music\nMP3 / WAV / AAC'}
          </span>
          <input type="file" accept="audio/*" className="hidden" onChange={e => loadAudio(e.target.files[0])}/>
        </label>
      </div>

      {/* Hidden elements */}
      <video ref={videoRef} style={{ display:'none' }}/>
      <audio ref={audioRef} style={{ display:'none' }}/>

      {/* Preview */}
      {videoUrl ? (
        <div className="relative bg-black rounded-xl overflow-hidden" style={{ aspectRatio:'16/9' }}>
          <canvas ref={canvasRef} style={{ filter: filterCss, width:'100%', height:'100%', objectFit:'contain' }}/>
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
            <div className="flex items-center gap-3">
              <button onClick={togglePlay}
                className="w-8 h-8 flex items-center justify-center bg-white/20 rounded-full hover:bg-white/30">
                {playing ? <FiPause size={15} className="text-white"/> : <FiPlay size={15} className="text-white"/>}
              </button>
              <div className="flex-1 h-1.5 bg-white/20 rounded-full">
                <div className="h-full bg-white rounded-full" style={{ width: `${duration ? (currentTime/duration)*100 : 0}%` }}/>
              </div>
              <span className="text-white text-xs font-mono">{fmt(currentTime)} / {fmt(duration)}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center h-44 bg-gray-100 dark:bg-gray-800 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700">
          <div className="text-center">
            <FiVideo size={30} className="text-gray-300 mx-auto mb-2"/>
            <p className="text-sm text-gray-400">Upload a video to preview</p>
          </div>
        </div>
      )}

      {/* Tool Panel */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="flex border-b border-gray-200 dark:border-gray-800">
          {TOOLS.map(t => (
            <button key={t.id} onClick={() => setTool(t.id)}
              className={`flex-1 py-2.5 text-xs font-semibold transition-colors ${tool === t.id ? 'bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400 border-b-2 border-violet-500' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-4">
          {tool === 'audio' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Video Volume</p>
                  <input type="range" min={0} max={1} step={0.05} value={videoVol} onChange={e => setVideoVol(+e.target.value)} className="w-full accent-violet-500"/>
                  <p className="text-xs text-gray-400 mt-1">{Math.round(videoVol*100)}%</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Music Volume</p>
                  <input type="range" min={0} max={1} step={0.05} value={audioVol} onChange={e => setAudioVol(+e.target.value)} className="w-full accent-violet-500"/>
                  <p className="text-xs text-gray-400 mt-1">{Math.round(audioVol*100)}%</p>
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Music Sync Offset</p>
                <div className="flex items-center gap-3">
                  <input type="range" min={-30} max={30} step={0.5} value={audioOffset} onChange={e => setAudioOffset(+e.target.value)} className="flex-1 accent-violet-500"/>
                  <span className="text-sm font-mono text-gray-700 dark:text-gray-300 w-14 text-right">{audioOffset > 0 ? '+' : ''}{audioOffset}s</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  {audioOffset === 0 ? 'Music and video start together' : audioOffset > 0 ? `Music starts ${audioOffset}s into the video` : `Music starts ${Math.abs(audioOffset)}s before video`}
                </p>
              </div>
              {!audioFile && <p className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-2.5">💡 Upload a background music file (MP3/WAV) above to sync audio</p>}
            </div>
          )}

          {tool === 'trim' && (
            <div className="space-y-3">
              <p className="text-xs font-semibold text-gray-600 dark:text-gray-400">
                Start: {fmt((trimStart/100)*duration)} — End: {fmt((trimEnd/100)*duration)}
                <span className="text-violet-500 ml-2">({fmt(((trimEnd-trimStart)/100)*duration)} total)</span>
              </p>
              <div className="space-y-2.5">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 w-10">Start</span>
                  <input type="range" min={0} max={trimEnd-1} step={0.1} value={trimStart} onChange={e => setTrimStart(+e.target.value)} className="flex-1 accent-violet-500"/>
                  <span className="text-xs font-mono text-gray-500 w-12">{fmt((trimStart/100)*duration)}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 w-10">End</span>
                  <input type="range" min={trimStart+1} max={100} step={0.1} value={trimEnd} onChange={e => setTrimEnd(+e.target.value)} className="flex-1 accent-violet-500"/>
                  <span className="text-xs font-mono text-gray-500 w-12">{fmt((trimEnd/100)*duration)}</span>
                </div>
              </div>
            </div>
          )}

          {tool === 'text' && (
            <div className="space-y-3">
              <div className="flex gap-2">
                <input value={newText} onChange={e => setNewText(e.target.value)} onKeyDown={e => e.key === 'Enter' && addText()}
                  placeholder="Type overlay text..."
                  className="flex-1 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 outline-none focus:border-violet-400 text-gray-900 dark:text-white"/>
                <select value={textPos} onChange={e => setTextPos(e.target.value)}
                  className="text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-2 outline-none text-gray-700 dark:text-gray-300">
                  <option value="top">Top</option>
                  <option value="middle">Middle</option>
                  <option value="bottom">Bottom</option>
                </select>
                <button onClick={addText} className="px-3 py-2 bg-violet-500 text-white rounded-lg hover:bg-violet-600">
                  <FiPlus size={16}/>
                </button>
              </div>
              {overlays.map(o => (
                <div key={o.id} className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 rounded-lg px-3 py-2">
                  <span className="flex-1 text-sm text-gray-700 dark:text-gray-300 truncate">"{o.text}" — {o.pos}</span>
                  <button onClick={() => setOverlays(p => p.filter(x => x.id !== o.id))} className="text-red-400 hover:text-red-600"><FiTrash2 size={13}/></button>
                </div>
              ))}
            </div>
          )}

          {tool === 'filter' && (
            <div className="grid grid-cols-4 gap-2">
              {FILTERS.map(f => (
                <button key={f.id} onClick={() => setFilter(f.id)}
                  className={`py-2.5 px-2 rounded-lg text-xs font-semibold border-2 transition-all ${filter === f.id ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300' : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:border-gray-300'}`}>
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Export Bar */}
      <div className="bg-gray-900 rounded-xl p-4 flex items-center gap-4 flex-wrap">
        {!recording && !exported && (
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={startExport} disabled={!videoUrl}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-pink-600 text-white font-bold text-sm rounded-xl disabled:opacity-40 disabled:cursor-not-allowed">
            <FiVideo size={14}/> Record & Export
          </motion.button>
        )}
        {recording && (
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse"/>
            <span className="text-white text-sm">Recording trim segment...</span>
          </div>
        )}
        {exported && !recording && (
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-green-400 text-sm font-medium">✅ Ready ({(exported.size/1024/1024).toFixed(1)} MB)</span>
            <button onClick={download} className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-bold text-sm rounded-xl">
              <FiDownload size={13}/> Download .webm
            </button>
            <button onClick={() => setExported(null)} className="text-xs text-gray-400 hover:text-gray-200">Re-record</button>
          </div>
        )}
        <span className="text-gray-500 text-xs ml-auto">No server upload · Stays on your device</span>
      </div>

      <NavButtons onBack={onBack} onNext={onNext} nextLabel="Generate SEO Pack"/>
    </div>
  )
}

// ── Step 5: SEO Pack ───────────────────────────────────────────────────────

function SEOStep({ idea, nicheData, onNext, onBack }) {
  const [seo, setSeo]         = useState(null)
  const [loading, setLoading] = useState(true)
  const [titleIdx, setTitleIdx] = useState(0)

  useEffect(() => {
    setLoading(true)
    setTimeout(() => { setSeo(buildSEO(idea, nicheData.niche)); setLoading(false) }, 800)
  }, [])

  if (loading) return <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse"/>)}</div>

  return (
    <div className="space-y-4">
      <p className="text-sm font-bold text-gray-900 dark:text-white">AI SEO Pack</p>

      {/* Titles */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-bold text-gray-700 dark:text-gray-300">🏆 Title Variants — tap to select</p>
          <CopyBtn text={seo.titleVariants[titleIdx]}/>
        </div>
        <div className="space-y-2">
          {seo.titleVariants.map((t, i) => (
            <button key={i} onClick={() => setTitleIdx(i)}
              className={`w-full text-left text-sm px-3 py-2 rounded-lg border transition-all ${titleIdx === i ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20 text-violet-800 dark:text-violet-200 font-semibold' : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300'}`}>
              {titleIdx === i && <FiCheck className="inline mr-1 text-violet-500" size={12}/>}{t}
            </button>
          ))}
        </div>
      </div>

      {/* Description */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-bold text-gray-700 dark:text-gray-300">📝 Description (ready to paste)</p>
          <CopyBtn text={seo.description}/>
        </div>
        <pre className="text-xs text-gray-600 dark:text-gray-400 whitespace-pre-wrap font-sans leading-relaxed max-h-40 overflow-y-auto">{seo.description}</pre>
      </div>

      {/* Tags */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-bold text-gray-700 dark:text-gray-300">🏷️ Tags ({seo.tags.length}/30)</p>
          <CopyBtn text={seo.tags.join(', ')}/>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {seo.tags.map((tag, i) => (
            <span key={i} className="text-xs bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300 px-2.5 py-1 rounded-full border border-violet-200 dark:border-violet-800">{tag}</span>
          ))}
        </div>
      </div>

      {/* Thumbnail Guide */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4">
        <p className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-3">🖼️ Thumbnail Guide (1280×720)</p>
        <div className="flex gap-4 items-center">
          <div className="w-36 h-20 rounded-lg flex flex-col items-center justify-center text-white text-center p-2 shrink-0 shadow" style={{ backgroundColor: seo.thumbnail.bgColor }}>
            <p className="text-xs font-black leading-tight">{seo.thumbnail.line1.slice(0,20)}</p>
            <p className="text-xs opacity-80 mt-0.5 leading-tight">{seo.thumbnail.line2.slice(0,20)}</p>
          </div>
          <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
            <li>• Size: <strong>1280 × 720px</strong></li>
            <li>• Face: Close-up, left side</li>
            <li>• Font: Bold, 80px+, high contrast</li>
            <li>• Background: Simple, not busy</li>
            <li>• Color: High contrast to text</li>
          </ul>
        </div>
      </div>

      <NavButtons onBack={onBack} onNext={() => onNext(seo)} nextLabel="Publish Checklist"/>
    </div>
  )
}

// ── Step 6: Publish Checklist ──────────────────────────────────────────────

function PublishStep({ idea, nicheData, seo, onBack, onReset }) {
  const list            = buildChecklist()
  const [done, setDone] = useState({})

  const total   = list.reduce((a, c) => a + c.items.length, 0)
  const checked = Object.values(done).filter(Boolean).length
  const pct     = Math.round((checked / total) * 100)

  function toggle(catIdx, itemIdx) {
    const k = `${catIdx}-${itemIdx}`
    setDone(p => ({ ...p, [k]: !p[k] }))
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-gray-900 dark:text-white">Publish Checklist</p>
        <span className={`text-sm font-bold px-3 py-1 rounded-full ${pct === 100 ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
          {checked}/{total} done
        </span>
      </div>

      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <motion.div className="h-full bg-gradient-to-r from-violet-500 to-pink-500 rounded-full"
          animate={{ width: `${pct}%` }} transition={{ duration: 0.3 }}/>
      </div>

      {/* Video summary card */}
      <div className="bg-gradient-to-br from-violet-50 to-pink-50 dark:from-violet-900/20 dark:to-pink-900/20 border border-violet-200 dark:border-violet-800 rounded-xl p-4">
        <p className="text-xs font-bold text-violet-600 dark:text-violet-400 mb-1">📋 Your Video</p>
        <p className="text-sm font-bold text-gray-900 dark:text-white leading-snug">{seo?.titleVariants?.[0] || idea?.title}</p>
        <p className="text-xs text-gray-400 mt-1">{PLATFORMS.find(p => p.id === nicheData.platform)?.label} · {idea?.duration} · Est. {idea?.views}</p>
      </div>

      {/* Checklist */}
      <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
        {list.map((cat, ci) => (
          <div key={ci} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4">
            <p className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-3">{cat.cat}</p>
            <div className="space-y-2">
              {cat.items.map((item, ii) => {
                const k = `${ci}-${ii}`
                return (
                  <label key={ii} className="flex items-start gap-2.5 cursor-pointer" onClick={() => toggle(ci, ii)}>
                    <div className={`mt-0.5 w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-all ${done[k] ? 'bg-green-500 border-green-500' : 'border-gray-300 dark:border-gray-600 hover:border-violet-400'}`}>
                      {done[k] && <FiCheck size={10} className="text-white"/>}
                    </div>
                    <span className={`text-sm leading-snug ${done[k] ? 'text-gray-400 line-through' : 'text-gray-700 dark:text-gray-300'}`}>{item}</span>
                  </label>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {pct === 100 && (
        <motion.div initial={{ opacity:0, scale:0.95 }} animate={{ opacity:1, scale:1 }}
          className="bg-green-50 dark:bg-green-900/20 border border-green-300 dark:border-green-700 rounded-xl p-4 text-center">
          <p className="text-green-700 dark:text-green-400 font-bold">🚀 You're 100% ready to publish!</p>
          <p className="text-green-600 dark:text-green-500 text-sm mt-0.5">Go make it viral!</p>
        </motion.div>
      )}

      <div className="flex justify-between">
        <button onClick={onBack} className="flex items-center gap-2 px-5 py-2.5 text-sm text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 font-medium">
          <FiChevronLeft size={16}/> Back
        </button>
        <button onClick={onReset} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-pink-600 text-white font-bold rounded-xl text-sm shadow-lg shadow-violet-500/25">
          <FiRefreshCw size={13}/> Start New Video
        </button>
      </div>
    </div>
  )
}

// ── Main ───────────────────────────────────────────────────────────────────

const EMPTY = { niche:'', platform:'youtube', audience:'', goal:'' }

export default function CreatorStudio() {
  const [step, setStep]               = useState(0)
  const [nicheData, setNicheData]     = useState(EMPTY)
  const [idea, setIdea]               = useState(null)
  const [, setScript]                 = useState(null) // value unused — only setter needed
  const [seo, setSeo]                 = useState(null)

  function setField(k, v) { setNicheData(p => ({ ...p, [k]: v })) }

  function reset() {
    setStep(0); setNicheData(EMPTY); setIdea(null); setScript(null); setSeo(null)
  }

  const steps = [
    <NicheStep  data={nicheData} onChange={setField} onNext={() => setStep(1)}/>,
    <IdeaStep   nicheData={nicheData} onSelect={setIdea} onNext={() => setStep(2)} onBack={() => setStep(0)}/>,
    <ScriptStep idea={idea} nicheData={nicheData} onNext={s => { setScript(s); setStep(3) }} onBack={() => setStep(1)}/>,
    <EditorStep idea={idea} onNext={() => setStep(4)} onBack={() => setStep(2)}/>,
    <SEOStep    idea={idea} nicheData={nicheData} onNext={s => { setSeo(s); setStep(5) }} onBack={() => setStep(3)}/>,
    <PublishStep idea={idea} nicheData={nicheData} seo={seo} onBack={() => setStep(4)} onReset={reset}/>,
  ]

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
          <FiZap className="text-white" size={20}/>
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Creator Studio</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">From zero idea to published — AI does the heavy lifting</p>
        </div>
      </div>

      {/* Step Progress */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 shadow-sm">
        <div className="flex items-center">
          {STEPS.map((s, i) => {
            const Icon = s.icon
            const done   = i < step
            const active = i === step
            return (
              <div key={s.id} className="flex items-center flex-1 min-w-0">
                <div className="flex flex-col items-center gap-1 flex-1 min-w-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all ${done ? 'bg-green-500' : active ? 'bg-gradient-to-br from-violet-500 to-pink-500 shadow-md shadow-violet-500/30' : 'bg-gray-100 dark:bg-gray-800'}`}>
                    {done ? <FiCheck size={13} className="text-white"/> : <Icon size={13} className={active ? 'text-white' : 'text-gray-400'}/>}
                  </div>
                  <span className={`text-xs font-medium hidden sm:block truncate text-center w-full ${active ? 'text-violet-600 dark:text-violet-400' : done ? 'text-green-600 dark:text-green-400' : 'text-gray-400'}`}>
                    {s.label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`h-0.5 flex-shrink-0 w-4 sm:flex-1 mx-1 mb-4 rounded-full ${i < step ? 'bg-green-400' : 'bg-gray-200 dark:bg-gray-700'}`}/>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Step Content */}
      <AnimatePresence mode="wait">
        <motion.div key={step}
          initial={{ opacity:0, x:24 }}
          animate={{ opacity:1, x:0 }}
          exit={{ opacity:0, x:-24 }}
          transition={{ duration:0.2 }}
          className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
          {steps[step]}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
