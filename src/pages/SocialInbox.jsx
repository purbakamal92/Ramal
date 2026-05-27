import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiMessageSquare, FiSend, FiZap, FiSearch, FiFilter,
  FiMoreVertical, FiCheck, FiRefreshCw, FiUser, FiAtSign,
  FiMessageCircle, FiMail, FiChevronLeft,
} from 'react-icons/fi'
import { FaInstagram, FaYoutube, FaTwitter, FaLinkedin } from 'react-icons/fa'
import toast from 'react-hot-toast'

// ─── Platform config ───────────────────────────────────────────────────────────
const PLATFORMS = {
  instagram: {
    label: 'Instagram',
    color: 'bg-pink-500',
    textColor: 'text-pink-500',
    borderColor: 'border-pink-500',
    Icon: FaInstagram,
    charLimit: 2200,
  },
  tiktok: {
    label: 'TikTok',
    color: 'bg-black',
    textColor: 'text-gray-900 dark:text-white',
    borderColor: 'border-gray-900',
    Icon: null, // fallback text
    charLimit: 150,
  },
  youtube: {
    label: 'YouTube',
    color: 'bg-red-600',
    textColor: 'text-red-600',
    borderColor: 'border-red-600',
    Icon: FaYoutube,
    charLimit: 10000,
  },
  twitter: {
    label: 'Twitter/X',
    color: 'bg-sky-500',
    textColor: 'text-sky-500',
    borderColor: 'border-sky-500',
    Icon: FaTwitter,
    charLimit: 280,
  },
  linkedin: {
    label: 'LinkedIn',
    color: 'bg-blue-700',
    textColor: 'text-blue-700',
    borderColor: 'border-blue-700',
    Icon: FaLinkedin,
    charLimit: 3000,
  },
}

// ─── Avatar color palette ───────────────────────────────────────────────────────
const AVATAR_COLORS = [
  'bg-violet-500', 'bg-pink-500', 'bg-amber-500', 'bg-emerald-500',
  'bg-sky-500', 'bg-rose-500', 'bg-teal-500', 'bg-indigo-500',
]
function avatarColor(name) {
  let n = 0
  for (let i = 0; i < name.length; i++) n += name.charCodeAt(i)
  return AVATAR_COLORS[n % AVATAR_COLORS.length]
}
function initials(name) {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
}

// ─── Mock data ──────────────────────────────────────────────────────────────────
const INITIAL_CONVERSATIONS = [
  {
    id: 'c1',
    platform: 'instagram',
    type: 'dm',
    username: 'Sofia Martinez',
    handle: '@sofiamtz',
    unread: 2,
    lastAt: '2m ago',
    messages: [
      { id: 'm1', from: 'them', text: "Hey! I love your content so much. I was wondering if you'd be open to a collaboration? I run a small lifestyle brand and think our audiences would really vibe.", at: '10:14 AM' },
      { id: 'm2', from: 'them', text: "We could do a joint reel or story series. Let me know if you're interested! 🙌", at: '10:15 AM' },
    ],
  },
  {
    id: 'c2',
    platform: 'instagram',
    type: 'dm',
    username: 'Alex Chen',
    handle: '@alexchen_fit',
    unread: 1,
    lastAt: '18m ago',
    messages: [
      { id: 'm1', from: 'them', text: 'Hi there! I saw your post about the new product drop. Is the 500ml bottle still available? I tried to order but it said sold out 😢', at: '9:42 AM' },
      { id: 'm2', from: 'us', text: "Hi Alex! Thanks for reaching out. The 500ml bottle sold out super fast — but don't worry, we're restocking next Friday. I'll DM you as soon as it's live!", at: '9:55 AM' },
      { id: 'm3', from: 'them', text: 'Amazing, thank you! You guys are the best 💙', at: '9:57 AM' },
    ],
  },
  {
    id: 'c3',
    platform: 'instagram',
    type: 'comment',
    username: 'Jamie Rivers',
    handle: '@jamieR_life',
    unread: 0,
    lastAt: '1h ago',
    messages: [
      { id: 'm1', from: 'them', text: 'This is absolutely incredible!! How long did it take you to create this? 🔥🔥', at: '8:30 AM' },
      { id: 'm2', from: 'us', text: 'Thank you so much Jamie! 🙏 This one took about 3 weeks from concept to final cut. Worth every second!', at: '8:45 AM' },
      { id: 'm3', from: 'them', text: 'Wow 3 weeks is wild. The quality shows! Keep it up 💪', at: '8:50 AM' },
    ],
  },
  {
    id: 'c4',
    platform: 'tiktok',
    type: 'comment',
    username: 'dance.with.maya',
    handle: '@dancewithmaya',
    unread: 3,
    lastAt: '2h ago',
    messages: [
      { id: 'm1', from: 'them', text: 'This blew up on my FYP and I cannot stop watching 😭 what song is this??', at: '7:10 AM' },
      { id: 'm2', from: 'them', text: 'Also what editing app do you use?? The transitions are INSANE', at: '7:11 AM' },
      { id: 'm3', from: 'them', text: 'Someone PLEASE answer 😭😭', at: '7:25 AM' },
    ],
  },
  {
    id: 'c5',
    platform: 'tiktok',
    type: 'comment',
    username: 'foodie_chronicles',
    handle: '@foodiechronicles',
    unread: 1,
    lastAt: '3h ago',
    messages: [
      { id: 'm1', from: 'them', text: "This recipe is giving me everything I need today. Can you share the full recipe? I've tried to recreate it three times lol", at: '6:00 AM' },
      { id: 'm2', from: 'us', text: 'Haha love the dedication! Full recipe is in our bio link — check the pinned post 🍳 Let me know how it turns out!', at: '6:30 AM' },
      { id: 'm3', from: 'them', text: 'Found it!! Thank you omg making it tonight', at: '6:35 AM' },
    ],
  },
  {
    id: 'c6',
    platform: 'twitter',
    type: 'mention',
    username: 'TechCreatorNiko',
    handle: '@techcreatorniko',
    unread: 1,
    lastAt: '4h ago',
    messages: [
      { id: 'm1', from: 'them', text: "@ramal_official just tried your AI scheduling tool and honestly?? It saved me 4 hours this week alone. This is the future of content creation 🚀 cc @ProductHunt", at: '5:00 AM' },
    ],
  },
  {
    id: 'c7',
    platform: 'twitter',
    type: 'mention',
    username: 'Sara_Creates',
    handle: '@sara_creates',
    unread: 0,
    lastAt: 'Yesterday',
    messages: [
      { id: 'm1', from: 'them', text: 'Can @ramal_official do automated replies? Asking for a friend who has 47 unread DMs 👀', at: 'Yesterday' },
      { id: 'm2', from: 'us', text: "Haha we hear you @sara_creates! Auto-reply drafts are coming in the next update. Stay tuned 😉 And yes — the inbox feature handles all 47 of those 😄", at: 'Yesterday' },
      { id: 'm3', from: 'them', text: 'BLESS. Following for updates 🙌', at: 'Yesterday' },
    ],
  },
  {
    id: 'c8',
    platform: 'youtube',
    type: 'comment',
    username: 'ProductivityPro99',
    handle: '@productivitypro99',
    unread: 2,
    lastAt: 'Yesterday',
    messages: [
      { id: 'm1', from: 'them', text: 'Great video! At 12:34 you mentioned a "content batching system" — is there a template or resource for that? Would love to implement it.', at: 'Yesterday' },
      { id: 'm2', from: 'them', text: "Also, do you have a course or anything? I'd pay for this level of content.", at: 'Yesterday' },
    ],
  },
  {
    id: 'c9',
    platform: 'youtube',
    type: 'comment',
    username: 'The Real Marco V',
    handle: '@therealmarco',
    unread: 0,
    lastAt: '2 days ago',
    messages: [
      { id: 'm1', from: 'them', text: "5 years of watching YouTube tutorials and this is the clearest explanation of social media algorithms I've ever seen. Subscribed immediately.", at: '2 days ago' },
      { id: 'm2', from: 'us', text: "That honestly means the world, Marco! 🙏 We put a lot into making these as clear and actionable as possible. Welcome to the channel! More deep-dives coming soon.", at: '2 days ago' },
    ],
  },
  {
    id: 'c10',
    platform: 'linkedin',
    type: 'comment',
    username: 'Priya Nambiar',
    handle: 'Head of Marketing @ ScaleStack',
    unread: 1,
    lastAt: '2 days ago',
    messages: [
      { id: 'm1', from: 'them', text: "Really insightful post on creator economy trends. We're seeing similar patterns with our B2B clients — the shift toward authentic, lo-fi content is real even in enterprise. Would love to connect and swap notes.", at: '2 days ago' },
    ],
  },
]

// ─── AI reply generator ──────────────────────────────────────────────────────────
function generateAISuggestion(conversation) {
  const last = conversation.messages[conversation.messages.length - 1]
  const text = last.text.toLowerCase()
  const platform = conversation.platform
  const type = conversation.type

  const isQuestion = text.includes('?') || text.includes('how') || text.includes('what') || text.includes('when') || text.includes('where') || text.includes('can you')
  const isPositive = text.includes('love') || text.includes('amazing') || text.includes('great') || text.includes('incredible') || text.includes('awesome') || text.includes('best') || text.includes('thank')
  const isCollab = text.includes('collab') || text.includes('partner') || text.includes('brand')

  if (isCollab) {
    return `Hi! Thank you so much for the kind words and for reaching out about a collaboration 🙌 We love connecting with like-minded creators and brands. Could you share more details about your audience size and the type of content you had in mind? We'd love to explore this further! Feel free to send over your media kit if you have one.`
  }
  if (type === 'dm' && isQuestion) {
    return `Hey! Thanks so much for reaching out — we're always happy to help! ${platform === 'instagram' ? "For the quickest answer, check our highlights or bio link where we keep all FAQs updated." : "We'll get back to you as soon as possible with everything you need."} In the meantime, feel free to DM us any follow-up questions! 💙`
  }
  if (type === 'mention') {
    return `Thank you so much for the shoutout — this genuinely made our day! 🚀 We're so glad it's been helpful. If you ever have feedback or feature requests, our DMs are always open. Appreciate you spreading the word! 🙏`
  }
  if (isPositive) {
    return `Thank you so much! 🙏 Your support means everything to us and the whole team. Comments like this remind us why we do what we do — we're so grateful to have you here! Stay tuned, we have a lot more exciting things coming very soon! 🎉`
  }
  if (isQuestion) {
    return `Great question! ${platform === 'youtube' ? "We actually cover this in more detail in the pinned comment — check it out! We'll also be doing a dedicated video on this topic soon." : platform === 'tiktok' ? "Check the link in our bio for the full breakdown! We also have a part 2 coming this week that dives deeper." : "We'd be happy to help! Drop us a DM and we'll walk you through it step by step."} Thanks for engaging — it means a lot! 💙`
  }
  return `Thank you so much for your message! We really appreciate you taking the time to reach out and engage with our content. Your support means the world to us! 🙏 Feel free to reach out anytime — we love hearing from our community.`
}

// ─── Platform Icon component ──────────────────────────────────────────────────
function PlatformIcon({ platform, size = 12 }) {
  const cfg = PLATFORMS[platform]
  if (!cfg) return null
  if (platform === 'tiktok') {
    return (
      <span className={`inline-flex items-center justify-center font-black text-white`} style={{ fontSize: size * 0.7 }}>
        TT
      </span>
    )
  }
  const Icon = cfg.Icon
  return <Icon size={size} className="text-white" />
}

// ─── Platform Dot ───────────────────────────────────────────────────────────────
function PlatformDot({ platform }) {
  const cfg = PLATFORMS[platform]
  return (
    <span className={`w-5 h-5 rounded-full ${cfg?.color || 'bg-gray-400'} flex items-center justify-center flex-shrink-0`}>
      <PlatformIcon platform={platform} size={11} />
    </span>
  )
}

// ─── Platform Badge ──────────────────────────────────────────────────────────────
function PlatformBadge({ platform }) {
  const cfg = PLATFORMS[platform]
  if (!cfg) return null
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium text-white ${cfg.color}`}>
      <PlatformIcon platform={platform} size={10} />
      {cfg.label}
    </span>
  )
}

// ─── Type badge ──────────────────────────────────────────────────────────────────
function TypeBadge({ type }) {
  const map = {
    dm: { label: 'DM', icon: FiMail, cls: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300' },
    comment: { label: 'Comment', icon: FiMessageCircle, cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' },
    mention: { label: 'Mention', icon: FiAtSign, cls: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300' },
  }
  const t = map[type]
  if (!t) return null
  const Icon = t.icon
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${t.cls}`}>
      <Icon size={10} />
      {t.label}
    </span>
  )
}

// ─── Avatar ──────────────────────────────────────────────────────────────────────
function Avatar({ name, size = 9 }) {
  const color = avatarColor(name)
  const ini = initials(name)
  return (
    <span className={`w-${size} h-${size} rounded-full ${color} flex items-center justify-center text-white font-bold flex-shrink-0`}
      style={{ width: size * 4, height: size * 4, fontSize: size * 1.5 }}>
      {ini}
    </span>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────────
export default function SocialInbox() {
  const [conversations, setConversations] = useState(INITIAL_CONVERSATIONS)
  const [activeId, setActiveId] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [tab, setTab] = useState('all')
  const [platform, setPlatform] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [aiSuggestion, setAiSuggestion] = useState(null)
  const [generatingAI, setGeneratingAI] = useState(false)
  const [showThread, setShowThread] = useState(false) // mobile toggle
  const threadEndRef = useRef(null)
  const textareaRef = useRef(null)

  const activeConversation = conversations.find(c => c.id === activeId) || null

  // ─── Scroll to bottom on new messages ───────────────────────────────────────
  useEffect(() => {
    if (threadEndRef.current) {
      threadEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [activeConversation?.messages?.length])


  // ─── Filtering logic ─────────────────────────────────────────────────────────
  const filtered = conversations.filter(c => {
    if (tab === 'comments' && c.type !== 'comment') return false
    if (tab === 'dms' && c.type !== 'dm') return false
    if (tab === 'mentions' && c.type !== 'mention') return false
    if (platform !== 'all' && c.platform !== platform) return false
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      if (!c.username.toLowerCase().includes(q) &&
        !c.messages.some(m => m.text.toLowerCase().includes(q))) return false
    }
    return true
  })

  // ─── Unread counts per tab ───────────────────────────────────────────────────
  const unreadCounts = {
    all: conversations.reduce((n, c) => n + (c.unread || 0), 0),
    comments: conversations.filter(c => c.type === 'comment').reduce((n, c) => n + (c.unread || 0), 0),
    dms: conversations.filter(c => c.type === 'dm').reduce((n, c) => n + (c.unread || 0), 0),
    mentions: conversations.filter(c => c.type === 'mention').reduce((n, c) => n + (c.unread || 0), 0),
  }

  // ─── Select conversation ─────────────────────────────────────────────────────
  function selectConversation(id) {
    setActiveId(id)
    setShowThread(true)
    setReplyText('')
    setAiSuggestion(null)
    setConversations(prev => prev.map(c => c.id === id ? { ...c, unread: 0 } : c))
  }

  // ─── Send reply ──────────────────────────────────────────────────────────────
  function sendReply() {
    if (!replyText.trim() || !activeId) return
    const newMsg = {
      id: `m${Date.now()}`,
      from: 'us',
      text: replyText.trim(),
      at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setConversations(prev => prev.map(c =>
      c.id === activeId
        ? { ...c, messages: [...c.messages, newMsg], lastAt: 'just now', unread: 0 }
        : c
    ))
    setReplyText('')
    setAiSuggestion(null)
    toast.success('Reply sent!', { icon: '✅' })
  }

  // ─── Mark as replied ─────────────────────────────────────────────────────────
  function markReplied() {
    toast.success('Marked as replied', { icon: '✔️' })
  }

  // ─── Generate AI reply ───────────────────────────────────────────────────────
  function generateReply() {
    if (!activeConversation) return
    setGeneratingAI(true)
    setAiSuggestion(null)
    setTimeout(() => {
      setAiSuggestion(generateAISuggestion(activeConversation))
      setGeneratingAI(false)
    }, 1200)
  }

  // ─── Use AI suggestion ───────────────────────────────────────────────────────
  function useSuggestion() {
    if (aiSuggestion) {
      setReplyText(aiSuggestion)
      setAiSuggestion(null)
      textareaRef.current?.focus()
    }
  }

  const charLimit = activeConversation ? PLATFORMS[activeConversation.platform]?.charLimit : null
  const overLimit = charLimit && replyText.length > charLimit

  const TABS = [
    { id: 'all', label: 'All' },
    { id: 'comments', label: 'Comments' },
    { id: 'dms', label: 'DMs' },
    { id: 'mentions', label: 'Mentions' },
  ]

  const PLATFORM_FILTERS = [
    { id: 'all', label: 'All' },
    { id: 'instagram', label: 'Instagram' },
    { id: 'tiktok', label: 'TikTok' },
    { id: 'youtube', label: 'YouTube' },
    { id: 'twitter', label: 'Twitter/X' },
    { id: 'linkedin', label: 'LinkedIn' },
  ]

  return (
    <div className="flex h-[calc(100vh-64px)] bg-gray-50 dark:bg-gray-950 overflow-hidden">

      {/* ── Left Panel: Conversation List ── */}
      <div className={`
        flex flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800
        w-full md:w-[350px] flex-shrink-0
        ${showThread ? 'hidden md:flex' : 'flex'}
      `}>

        {/* Panel header */}
        <div className="px-4 pt-4 pb-3 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <FiMessageSquare className="text-violet-500" size={18} />
              Social Inbox
              {unreadCounts.all > 0 && (
                <span className="bg-violet-600 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                  {unreadCounts.all}
                </span>
              )}
            </h2>
            <button className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors">
              <FiFilter size={16} />
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 dark:border-gray-800 px-4 pt-3 gap-1 overflow-x-auto scrollbar-hide">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-all mb-3 ${
                tab === t.id
                  ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              {t.label}
              {unreadCounts[t.id] > 0 && (
                <span className={`text-xs font-bold px-1 py-0 rounded-full leading-4 ${
                  tab === t.id ? 'bg-violet-600 text-white' : 'bg-blue-500 text-white'
                }`}>
                  {unreadCounts[t.id]}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Platform filter chips */}
        <div className="flex gap-1.5 px-4 py-2.5 overflow-x-auto scrollbar-hide border-b border-gray-100 dark:border-gray-800">
          {PLATFORM_FILTERS.map(p => (
            <button
              key={p.id}
              onClick={() => setPlatform(p.id)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all flex-shrink-0 ${
                platform === p.id
                  ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {p.id !== 'all' && (
                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${PLATFORMS[p.id]?.color}`} />
              )}
              {p.label}
            </button>
          ))}
        </div>

        {/* Conversation list */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence>
            {filtered.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center h-full py-16 text-center px-6"
              >
                <FiMessageSquare size={32} className="text-gray-300 dark:text-gray-700 mb-3" />
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">No conversations found</p>
                <p className="text-xs text-gray-400 dark:text-gray-600 mt-1">Try adjusting your filters</p>
              </motion.div>
            ) : (
              filtered.map((conv, idx) => (
                <motion.button
                  key={conv.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  onClick={() => selectConversation(conv.id)}
                  className={`w-full text-left px-4 py-3 border-b border-gray-100 dark:border-gray-800 transition-all hover:bg-gray-50 dark:hover:bg-gray-800/60 ${
                    activeId === conv.id
                      ? 'bg-violet-50 dark:bg-violet-900/20 border-l-2 border-l-violet-500'
                      : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* Avatar + platform dot */}
                    <div className="relative flex-shrink-0 mt-0.5">
                      <Avatar name={conv.username} size={9} />
                      <span className="absolute -bottom-1 -right-1">
                        <PlatformDot platform={conv.platform} />
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className={`text-sm font-semibold truncate ${
                          conv.unread > 0 ? 'text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'
                        }`}>
                          {conv.username}
                        </span>
                        <span className="text-[11px] text-gray-400 dark:text-gray-500 ml-2 flex-shrink-0">
                          {conv.lastAt}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <TypeBadge type={conv.type} />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <p className={`text-xs truncate leading-relaxed ${
                          conv.unread > 0 ? 'text-gray-700 dark:text-gray-300 font-medium' : 'text-gray-400 dark:text-gray-500'
                        }`}>
                          {conv.messages[conv.messages.length - 1].text}
                        </p>
                        {conv.unread > 0 && (
                          <span className="bg-blue-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0">
                            {conv.unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.button>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── Right Panel: Thread + Composer ── */}
      <div className={`
        flex-1 flex flex-col bg-gray-50 dark:bg-gray-950
        ${showThread ? 'flex' : 'hidden md:flex'}
      `}>
        {!activeConversation ? (
          /* Empty state */
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col items-center justify-center text-center px-6"
          >
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500/20 to-pink-500/20 flex items-center justify-center mb-5">
              <FiMessageSquare size={36} className="text-violet-500" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
              Select a Conversation
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs leading-relaxed">
              Choose a conversation from the list to view messages and reply to your audience across all platforms.
            </p>
            <div className="mt-6 flex items-center gap-2 text-xs text-gray-400 dark:text-gray-600">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              {conversations.reduce((n, c) => n + c.unread, 0)} unread messages
            </div>
          </motion.div>
        ) : (
          <>
            {/* Thread header */}
            <div className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm">
              <div className="flex items-center gap-3">
                {/* Mobile back button */}
                <button
                  onClick={() => setShowThread(false)}
                  className="md:hidden p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-colors"
                >
                  <FiChevronLeft size={18} />
                </button>
                <Avatar name={activeConversation.username} size={8} />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-gray-900 dark:text-white text-sm">
                      {activeConversation.username}
                    </span>
                    <PlatformBadge platform={activeConversation.platform} />
                    <TypeBadge type={activeConversation.type} />
                  </div>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                    {activeConversation.handle}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={markReplied}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-all border border-emerald-200 dark:border-emerald-800"
                >
                  <FiCheck size={12} />
                  Mark as replied
                </motion.button>
                <button className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 dark:text-gray-500 transition-colors">
                  <FiMoreVertical size={16} />
                </button>
              </div>
            </div>

            {/* Message thread */}
            <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
              <AnimatePresence initial={false}>
                {activeConversation.messages.map((msg, i) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 12, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.25, delay: i * 0.04 }}
                    className={`flex ${msg.from === 'us' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.from !== 'us' && (
                      <div className="mr-2 flex-shrink-0 mt-auto mb-1">
                        <Avatar name={activeConversation.username} size={7} />
                      </div>
                    )}
                    <div className={`max-w-[75%] ${msg.from === 'us' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                      <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        msg.from === 'us'
                          ? 'bg-violet-600 text-white rounded-br-sm shadow-sm'
                          : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-bl-sm shadow-sm border border-gray-100 dark:border-gray-700'
                      }`}>
                        {msg.text}
                      </div>
                      <span className="text-[11px] text-gray-400 dark:text-gray-600 px-1">{msg.at}</span>
                    </div>
                    {msg.from === 'us' && (
                      <div className="ml-2 flex-shrink-0 mt-auto mb-1">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-600 to-pink-500 flex items-center justify-center">
                          <FiUser size={12} className="text-white" />
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
              <div ref={threadEndRef} />
            </div>

            {/* AI suggestion */}
            <AnimatePresence>
              {(aiSuggestion || generatingAI) && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 16 }}
                  className="mx-4 mb-2"
                >
                  <div className="bg-gradient-to-r from-violet-50 to-pink-50 dark:from-violet-900/20 dark:to-pink-900/20 border border-violet-200 dark:border-violet-800 rounded-xl p-3.5">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-5 h-5 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center">
                        <FiZap size={10} className="text-white" />
                      </div>
                      <span className="text-xs font-semibold text-violet-700 dark:text-violet-300">AI Reply Suggestion</span>
                    </div>
                    {generatingAI ? (
                      <div className="flex items-center gap-2 py-2">
                        <div className="flex gap-1">
                          {[0, 1, 2].map(i => (
                            <motion.span
                              key={i}
                              animate={{ y: [0, -4, 0] }}
                              transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }}
                              className="w-1.5 h-1.5 rounded-full bg-violet-400"
                            />
                          ))}
                        </div>
                        <span className="text-xs text-violet-500 dark:text-violet-400">Generating reply...</span>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed mb-3">{aiSuggestion}</p>
                        <div className="flex items-center gap-2">
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={useSuggestion}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-violet-600 text-white hover:bg-violet-700 transition-colors shadow-sm"
                          >
                            <FiCheck size={11} />
                            Use this reply
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={generateReply}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-violet-600 dark:text-violet-400 hover:bg-violet-100 dark:hover:bg-violet-900/30 transition-colors"
                          >
                            <FiRefreshCw size={11} />
                            Regenerate
                          </motion.button>
                          <button
                            onClick={() => setAiSuggestion(null)}
                            className="ml-auto text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors px-2 py-1.5"
                          >
                            Dismiss
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Reply composer */}
            <div className="px-4 pb-4 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 pt-3">
              <div className="flex items-start gap-2 mb-2">
                <div className="flex-1 relative">
                  <textarea
                    ref={textareaRef}
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) sendReply()
                    }}
                    placeholder={`Reply via ${PLATFORMS[activeConversation.platform]?.label}...`}
                    rows={3}
                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl border resize-none bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                      overLimit
                        ? 'border-red-400 focus:ring-red-400'
                        : 'border-gray-200 dark:border-gray-700 focus:ring-violet-500 focus:border-transparent'
                    }`}
                  />
                </div>
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={sendReply}
                  disabled={!replyText.trim() || overLimit}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white text-sm font-semibold rounded-xl transition-all shadow-sm disabled:cursor-not-allowed self-stretch"
                >
                  <FiSend size={14} />
                  <span className="hidden sm:inline">Send</span>
                </motion.button>
              </div>

              {/* Footer: char counter + AI button + hint */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={generateReply}
                    disabled={generatingAI}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-gradient-to-r from-violet-500 to-pink-500 text-white hover:from-violet-600 hover:to-pink-600 transition-all shadow-sm disabled:opacity-60"
                  >
                    <FiZap size={11} />
                    ✨ Generate AI Reply
                  </motion.button>
                  {charLimit && (
                    <span className="text-xs text-gray-400 dark:text-gray-600">
                      {PLATFORMS[activeConversation.platform]?.label}: {charLimit.toLocaleString()} char limit
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {charLimit && (
                    <span className={`text-xs font-mono ${
                      overLimit ? 'text-red-500 font-semibold' : 'text-gray-400 dark:text-gray-600'
                    }`}>
                      {replyText.length}/{charLimit}
                    </span>
                  )}
                  <span className="text-[11px] text-gray-300 dark:text-gray-700 hidden sm:inline">
                    ⌘↵ to send
                  </span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
