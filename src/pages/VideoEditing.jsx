import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiScissors, FiPackage, FiFilePlus, FiList, FiStar,
  FiCheck, FiClock, FiExternalLink, FiChevronDown,
  FiChevronUp, FiPlay, FiRefreshCw, FiUser, FiMail, FiPhone,
  FiCalendar, FiLink, FiMessageSquare, FiTrendingUp, FiAward,
  FiPlusCircle, FiX, FiEdit3, FiSmartphone, FiSave,
  FiVideo, FiUpload, FiDownload, FiType, FiZap,
  FiCopy, FiTrash2, FiSquare,
} from 'react-icons/fi'
import toast from 'react-hot-toast'

/* ─── Data ─── */
const PACKAGES = [
  {
    id: 'basic',
    name: 'Basic',
    tagline: 'Perfect for Reels & Shorts',
    price: '₹999',
    usd: '$12',
    color: 'from-blue-500 to-cyan-500',
    bg: 'bg-blue-50 dark:bg-blue-900/10',
    border: 'border-blue-200 dark:border-blue-800',
    text: 'text-blue-700 dark:text-blue-300',
    delivery: '2–3 Days',
    revisions: '1 Revision',
    popular: false,
    features: [
      'Reels / Shorts (up to 3 min)',
      'Color grading & correction',
      'Music sync & beat cuts',
      'Transitions & effects',
      'Subtitles / captions',
      'Aspect ratio: 9:16 / 1:1',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'Best for YouTube Videos',
    price: '₹2,499',
    usd: '$30',
    color: 'from-violet-500 to-pink-500',
    bg: 'bg-violet-50 dark:bg-violet-900/10',
    border: 'border-violet-300 dark:border-violet-700',
    text: 'text-violet-700 dark:text-violet-300',
    delivery: '3–5 Days',
    revisions: '3 Revisions',
    popular: true,
    features: [
      'YouTube video (up to 15 min)',
      'Advanced color grading',
      'Custom intro & outro',
      'Text overlays & lower thirds',
      'Thumbnail design included',
      'Background music mixing',
      'Export in multiple resolutions',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    tagline: 'Short Films & Music Videos',
    price: '₹5,999',
    usd: '$72',
    color: 'from-orange-500 to-red-500',
    bg: 'bg-orange-50 dark:bg-orange-900/10',
    border: 'border-orange-200 dark:border-orange-800',
    text: 'text-orange-700 dark:text-orange-300',
    delivery: '7–10 Days',
    revisions: 'Unlimited',
    popular: false,
    features: [
      'Short film / Music video (up to 30 min)',
      'Cinematic color grading & LUTs',
      'Motion graphics & VFX',
      'Sound design & audio mixing',
      'Scene transitions & storytelling',
      'Full format exports (4K / 1080p)',
      'Rush delivery available',
    ],
  },
]

const VIDEO_TYPES = [
  'Instagram Reel', 'YouTube Short', 'YouTube Video', 'Music Video',
  'Short Film', 'Corporate / Brand Video', 'Wedding / Event', 'Other',
]

const STATUS_STEPS = ['Submitted', 'In Review', 'Editing', 'Client Review', 'Delivered']

const STATUS_COLORS = {
  Submitted:       'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400',
  'In Review':     'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
  Editing:         'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300',
  'Client Review': 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300',
  Delivered:       'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
}

const PORTFOLIO = [
  { id:1, title:'KVP Music — Midnight Vibes',      type:'Music Video',     duration:'4:12', views:'120K', thumb:'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg', style:'Cinematic',   year:'2025' },
  { id:2, title:'Brand Reel — Fashion Client',     type:'Instagram Reel',  duration:'0:30', views:'85K',  thumb:'https://img.youtube.com/vi/9bZkp7q19f0/hqdefault.jpg', style:'Dynamic',     year:'2025' },
  { id:3, title:'Travel Vlog — Goa Trip',          type:'YouTube Video',   duration:'12:44',views:'43K',  thumb:'https://img.youtube.com/vi/JGwWNGJdvx8/hqdefault.jpg', style:'Cinematic',   year:'2024' },
  { id:4, title:'Product Launch — Tech Startup',   type:'Corporate Video', duration:'2:15', views:'28K',  thumb:'https://img.youtube.com/vi/e-ORhEE9VVg/hqdefault.jpg', style:'Professional', year:'2025' },
  { id:5, title:'Wedding Highlights — Sharma',     type:'Event Video',     duration:'6:30', views:'12K',  thumb:'https://img.youtube.com/vi/YR5ApYxkU-U/hqdefault.jpg', style:'Emotional',   year:'2024' },
  { id:6, title:'Fitness — 30 Day Challenge',      type:'YouTube Short',   duration:'0:58', views:'210K', thumb:'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg', style:'Energetic',   year:'2025' },
]

const TABS = [
  { id:'editor',    label:'Editor',      icon: FiVideo    },
  { id:'packages',  label:'Packages',    icon: FiPackage  },
  { id:'request',   label:'New Request', icon: FiFilePlus },
  { id:'orders',    label:'My Orders',   icon: FiList     },
  { id:'portfolio', label:'Portfolio',   icon: FiStar     },
]

const EMPTY_FORM = {
  clientName:'', email:'', phone:'', videoType:'', package:'', footageLink:'',
  deadline:'', notes:'', agreed:false,
}

const EMPTY_MANUAL = {
  clientName:'', email:'', phone:'', videoType:'', package:'',
  footageLink:'', deadline:'', notes:'', status:'Submitted', paymentNote:'',
}

function loadOrders() {
  try { return JSON.parse(localStorage.getItem('ramal_video_orders') || '[]') } catch { return [] }
}
function saveOrders(o) { localStorage.setItem('ramal_video_orders', JSON.stringify(o)) }

/* ─── AI Content Data ─── */
const AI_CAPTIONS = {
  'Music Video': [
    '🎵 New music video just dropped! This one hits different — the energy, the visuals, everything came together perfectly. Watch till the end 🔥',
    '✨ Poured my soul into this one. Every frame, every beat — it\'s all for you. Link in bio 🎬 #MusicVideo',
    '🎬 The wait is over! New music video is live. Turn up the volume and let it take you somewhere special 🌟',
  ],
  'Reel/Short': [
    '✨ POV: you found your new favorite creator 😄 Save this for later! Follow for more 🔥',
    '🎯 This took way longer than it looks but it was SO worth it. What do you think? 👇',
    '😮 Did NOT expect this to turn out this well! Which part was your fav? Comment below 💬',
  ],
  'YouTube Video': [
    '🎬 New video is LIVE! I put everything into this one — drop a comment, it means the world 🙏',
    '📺 This video took weeks to make. Hope it gives you exactly what you were looking for. Link in bio!',
    '🔥 Biggest video yet. Watch it before it blows up — early viewers always get the best experience 👀',
  ],
  'Corporate': [
    '💼 Proud to share our latest brand story. This is what we stand for — quality, vision, and impact.',
    '🚀 From concept to screen — our new corporate video is live. See the vision in full.',
    '✅ When your brand speaks for itself. New video out now — watch and share with your team.',
  ],
  'Wedding': [
    '💍 Every love story deserves to be told beautifully. This one gave us all the feels 🥺❤️',
    '🌸 Tears were shed. Memories were made. And we got it all on film. Watch till the very end 💒',
    '✨ Love, laughter, and a whole lot of magic. This wedding highlight is one for the books 💫',
  ],
  'Other': [
    '🎬 New video just dropped and we think you\'re going to love it. Save it, share it, enjoy it! ✨',
    '🔥 This is the content you didn\'t know you needed. Watch, react, share — let\'s go viral together!',
    '💡 Sometimes you just have to hit record and let the magic happen. New video is live — go watch! 🚀',
  ],
}

const AI_SCRIPTS = {
  'Music Video': `🎬 MUSIC VIDEO EDITING GUIDE

[0:00-0:05] HOOK
• Start with the most visually striking moment
• Flash cut or dramatic reveal
• Sync first beat drop

[0:05-0:30] VERSE 1
• Establish the story/mood
• Cross-cuts between performance & narrative
• Color grade: establish signature look

[0:30-1:00] PRE-CHORUS + CHORUS
• Build energy with faster cuts
• Sync cuts to beat hits
• Chorus: wide shots + dynamic movement

[1:00-2:00] VERSE 2
• Deepen the story
• New locations/angles
• B-roll: close-ups, details

[2:00-2:30] BRIDGE
• Most creative section
• Experiment with speed ramps, color shifts
• Build to final chorus

[2:30-END] FINAL CHORUS + OUTRO
• Highest energy cuts
• Callback to opening shot
• Fade or hard cut on final beat

✅ TIPS:
• Use J-cuts and L-cuts for smooth transitions
• Color grade each section slightly different
• Export: 4K/1080p, H.264, 16:9 or 9:16 for Reels`,

  'Reel/Short': `🎬 REEL / SHORT EDITING GUIDE

[0:00-0:02] HOOK (Critical)
• Most shocking/funny/surprising moment first
• No intros — straight into the action
• Text hook on screen: "Wait for it..." or "POV:"

[0:02-0:08] SETUP
• Establish context quickly
• Fast cuts only — every second counts
• Add trending audio underneath

[0:08-0:20] PAYOFF
• Deliver the promise of the hook
• Use transitions, jump cuts, text overlays
• Keep energy high

[0:20-0:30] CTA
• "Follow for more"
• Loop ending if possible — tricks algorithm
• End on a question to drive comments

✅ TIPS:
• 7-15 seconds = sweet spot for watch-time loops
• Captions on every word — 85% watch without sound
• Post at 7AM or 7PM in your audience timezone
• Export: 1080x1920 (9:16), MP4, 30fps`,

  'YouTube Video': `🎬 YOUTUBE VIDEO EDITING GUIDE

[0:00-0:30] INTRO
• Hook: tease the best moment from the video
• "In this video you'll learn/see/discover..."
• Keep under 30 seconds — viewers skip long intros

[0:30-3:00] CONTEXT / SETUP
• Establish the problem or premise
• B-roll to support narration
• Pacing: cut every 3-5 seconds minimum

[3:00-10:00] MAIN CONTENT
• Break into clear sections with title cards
• Use pattern interrupts every 2-3 minutes
• Lower thirds for key points
• Add chapters in description

[10:00-END] CONCLUSION
• Recap key takeaways
• Strong CTA: Like + Subscribe + Comment
• End screen: next video recommendation

✅ TIPS:
• Every 2-3 min: change angle, add B-roll, zoom in
• Silence = viewer leaves — keep audio energy up
• Export: 4K or 1080p, H.264, 16:9`,

  'Corporate': `🎬 CORPORATE VIDEO EDITING GUIDE

[0:00-0:10] BRAND OPEN
• Logo reveal or brand animation
• Establish visual identity immediately
• Music: professional, understated

[0:10-0:45] PROBLEM / OPPORTUNITY
• State the market problem your brand solves
• Stats or data as motion graphics
• Testimonial sound bite (if available)

[0:45-2:00] SOLUTION
• Product/service demo
• Team footage, office B-roll
• Key differentiators as text overlays

[2:00-2:30] SOCIAL PROOF
• Client logos, testimonials, results
• Before/after if applicable

[2:30-END] CTA
• Website URL
• Contact info
• Logo outro

✅ TIPS:
• Color grade: clean, neutral, professional
• Avoid handheld — use stabilized footage
• Export: 4K, H.264 for web / ProRes for broadcast`,

  'Wedding': `🎬 WEDDING HIGHLIGHT EDITING GUIDE

[0:00-0:15] CINEMATIC OPEN
• Best emotional moment from the day
• Slow motion: vows, first look, or first dance
• Music: soft, building instrumental

[0:15-1:00] GETTING READY
• Detail shots: dress, rings, flowers, shoes
• Candid moments: laughs, nerves, excitement
• Fast-paced montage style

[1:00-2:00] CEREMONY
• Processional walk
• Vows — let the audio breathe here
• Ring exchange + kiss

[2:00-3:00] RECEPTION
• First dance
• Speeches (highlight the best 20 seconds)
• Dancing, cake cutting, candid moments

[3:00-END] GOLDEN HOUR + OUTRO
• Sunset shots / romantic B-roll
• Final message / title card
• Music fade out

✅ TIPS:
• Slow-mo at 120fps for emotional moments
• Color grade: warm, golden, timeless
• Export: 4K, H.264, 16:9`,

  'Other': `🎬 GENERAL VIDEO EDITING GUIDE

[0:00-0:10] HOOK
• Open with your most compelling moment
• Avoid black screens or slow fades at start
• State clearly what the viewer will get

[0:10-1:00] INTRODUCTION
• Who you are / what this video is
• Keep it snappy — audiences are impatient
• Set up the structure of the video

[1:00-END] MAIN CONTENT
• Break into logical sections
• Use text titles for each section
• Cut out all pauses, filler words ("um", "uh")
• Add B-roll over talking head portions

[LAST 30 SEC] OUTRO
• Clear call to action
• Subscribe / follow reminder
• What to watch next

✅ TIPS:
• Remove silence with auto-cut tools
• Add music bed at -20dB under speech
• Export: 1080p minimum, H.264`,
}

const AI_HASHTAGS = {
  'Music Video': '#MusicVideo #NewMusic #OfficialVideo #MusicVideoOut #NewSong #MusicRelease #HitSong #SongOfTheDay #MusicFirst #IndieArtist #NewArtist #MusicProducer #BeatMaker #Songwriter #MusicLife #NowPlaying #StreamNow #MusicLover #NewRelease #MusicScene #ViralMusic #MusicCommunity #ArtistLife #RecordingArtist #MusicIsLife #SoundCloud #SpotifyArtist #MusicMarketing #NewMusicFriday #MusicVideo2025',
  'Reel/Short': '#Reels #InstagramReels #ReelItFeelIt #ReelViral #ReelVideo #TrendingReels #ViralReels #FYP #ForYou #ForYouPage #TikTokViral #Trending #Viral #ContentCreator #DigitalCreator #ShortVideo #VideoCreator #CreativeContent #ReelsInstagram #ReelChallenge #ReelOfTheDay #ReelsOfInstagram #ReelTrending #ViralContent #ReelShare #ReelPost #ShortFilm #VideoEditing #CreatorLife #2025Reels',
  'YouTube Video': '#YouTube #YouTubeVideo #NewVideo #YouTubeGrowth #Subscribe #YouTubeCreator #VideoContent #ContentCreator #YouTubeChannel #YouTubeCommunity #SubscribeNow #NewVideoAlert #YouTubeLife #VideoProduction #CreatorEconomy #YouTubeViews #WatchNow #VideoMarketing #YouTubeAlgorithm #ContentStrategy #VideoCreator #YouTubeTips #GrowOnYouTube #ViralYouTube #YouTube2025 #VideoEditing #DigitalMarketing #OnlineVideo #VideoProducer #CreativeVideo',
  'Corporate': '#CorporateVideo #BrandVideo #BusinessVideo #MarketingVideo #VideoMarketing #ContentMarketing #BrandStorytelling #CorporateProduction #BusinessContent #DigitalMarketing #BrandIdentity #VideoProduction #CorporateBranding #MarketingStrategy #ContentStrategy #BrandAwareness #BusinessGrowth #Startup #Entrepreneur #ProfessionalVideo #B2B #BrandContent #VideoStrategy #MarketingContent #CorporateMedia #BusinessMarketing #VideoProducer #CreativeAgency #BrandFilm #DigitalContent',
  'Wedding': '#WeddingVideo #WeddingHighlights #WeddingFilm #CinematicWedding #WeddingVideography #WeddingDay #BridalVideo #WeddingMemories #WeddingCinema #WeddingCinematography #WeddingProduction #WeddingReel #WeddingMoments #LoveStory #WeddingInspiration #BridalInspo #WeddingEdit #WeddingShoot #WeddingPhotographer #WeddingContent #WeddingGoals #WeddingCeremony #WeddingReception #HappyCouple #JustMarried #WeddingFilmmaker #WeddingStory #WeddingLife #WeddingVibes #2025Wedding',
  'Other': '#VideoContent #VideoCreator #ContentCreator #ViralVideo #TrendingVideo #VideoProduction #VideoEditing #DigitalContent #OnlineVideo #VideoMarketing #ContentMarketing #VideoStrategy #CreativeVideo #VideoProducer #NewVideo #WatchNow #VideoLife #CreatorLife #ContentStrategy #DigitalMarketing #VideoMaker #FilmMaker #CreativeContent #VideoShare #VideoPost #VideoClip #ShortVideo #VideoOfTheDay #VideoWorld #VideoArt',
}

const FILTERS = [
  { name: 'Original',   style: 'none',                                                        swatch: '#888' },
  { name: 'Cinematic',  style: 'contrast(1.2) saturate(0.8) brightness(0.9)',                 swatch: '#3a3a5c' },
  { name: 'Warm',       style: 'sepia(0.3) saturate(1.4) brightness(1.05)',                   swatch: '#c8853a' },
  { name: 'Cool',       style: 'hue-rotate(30deg) saturate(1.2)',                              swatch: '#4a7fa5' },
  { name: 'B&W',        style: 'grayscale(1)',                                                 swatch: '#555' },
  { name: 'Vibrant',    style: 'saturate(2) contrast(1.1)',                                    swatch: '#e040fb' },
  { name: 'Fade',       style: 'opacity(0.85) brightness(1.15) contrast(0.85)',               swatch: '#b0b0b0' },
  { name: 'Drama',      style: 'contrast(1.4) brightness(0.85) saturate(1.3)',                swatch: '#1a1a2e' },
]

/* ─── VideoEditorTab (defined OUTSIDE main component) ─── */
function VideoEditorTab() {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const fileInputRef = useRef(null)
  const rafRef = useRef(null)

  const [, setVideoFile] = useState(null) // value unused — only setter needed
  const [videoUrl, setVideoUrl] = useState('')
  const [driveLink, setDriveLink] = useState('')
  const [videoMeta, setVideoMeta] = useState(null) // { name, duration, size }
  const [dragging, setDragging] = useState(false)

  const [activeTool, setActiveTool] = useState('trim')

  // Trim
  const [trimStart, setTrimStart] = useState(0)
  const [trimEnd, setTrimEnd] = useState(0)

  // Text overlays
  const [textInput, setTextInput] = useState('')
  const [textPosition, setTextPosition] = useState('bottom')
  const [textSize, setTextSize] = useState(32)
  const [textColor, setTextColor] = useState('#ffffff')
  const [overlays, setOverlays] = useState([])

  // Filter
  const [activeFilter, setActiveFilter] = useState('Original')
  const [filterStyle, setFilterStyle] = useState('none')

  // AI
  const [aiContentType, setAiContentType] = useState('Music Video')
  const [aiResults, setAiResults] = useState({ captions: [], script: '', hashtags: '' })
  const [aiGenerating, setAiGenerating] = useState(false)
  const [aiAction, setAiAction] = useState(null)

  // Recording
  const [recording, setRecording] = useState(false)
  const [recordedBlob, setRecordedBlob] = useState(null)
  const [recordDuration, setRecordDuration] = useState(0)
  const recorderRef = useRef(null)
  const recTimerRef = useRef(null)

  // Canvas drawing
  useEffect(() => {
    const canvas = canvasRef.current
    const video = videoRef.current
    if (!canvas || !video || !videoUrl) return
    const ctx = canvas.getContext('2d')

    function draw() {
      if (!video.paused && !video.ended) {
        const w = video.videoWidth || 640
        const h = video.videoHeight || 360
        if (canvas.width !== w) canvas.width = w
        if (canvas.height !== h) canvas.height = h
        ctx.drawImage(video, 0, 0)
        overlays.forEach(o => {
          ctx.font = `bold ${o.size}px sans-serif`
          ctx.fillStyle = o.color
          ctx.strokeStyle = 'rgba(0,0,0,0.5)'
          ctx.lineWidth = 2
          ctx.textAlign = 'center'
          const x = canvas.width / 2
          const y = o.position === 'top' ? 50 : o.position === 'bottom' ? canvas.height - 30 : canvas.height / 2
          ctx.strokeText(o.text, x, y)
          ctx.fillText(o.text, x, y)
        })
      }
      rafRef.current = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(rafRef.current)
  }, [videoUrl, overlays])

  function handleFileSelect(file) {
    if (!file || !file.type.startsWith('video/')) { toast.error('Please select a video file'); return }
    const url = URL.createObjectURL(file)
    setVideoFile(file)
    setVideoUrl(url)
    setTrimStart(0)
    setTrimEnd(0)
    setRecordedBlob(null)
    setOverlays([])
    setActiveFilter('Original')
    setFilterStyle('none')
    const vid = document.createElement('video')
    vid.src = url
    vid.onloadedmetadata = () => {
      setVideoMeta({ name: file.name, duration: vid.duration, size: file.size })
      setTrimEnd(Math.round(vid.duration))
    }
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    handleFileSelect(file)
  }

  function handleDriveLink() {
    if (!driveLink.trim()) { toast.error('Paste a Google Drive or YouTube link'); return }
    setVideoUrl(driveLink.trim())
    setVideoMeta({ name: 'Linked Video', duration: 0, size: 0 })
    setTrimStart(0)
    setTrimEnd(0)
    setRecordedBlob(null)
    toast.success('Video link loaded — press play to preview')
  }

  function addCaption() {
    if (!textInput.trim()) { toast.error('Enter caption text'); return }
    setOverlays(prev => [...prev, {
      id: Date.now(),
      text: textInput.trim(),
      position: textPosition,
      size: textSize,
      color: textColor,
    }])
    setTextInput('')
    toast.success('Caption added')
  }

  function removeOverlay(id) {
    setOverlays(prev => prev.filter(o => o.id !== id))
  }

  function applyFilter(f) {
    setActiveFilter(f.name)
    setFilterStyle(f.style === 'none' ? 'none' : f.style)
  }

  function startRecording() {
    const canvas = canvasRef.current
    const video = videoRef.current
    if (!canvas || !video || !videoUrl) { toast.error('Load a video first'); return }
    try {
      const stream = canvas.captureStream(30)
      if (video.captureStream) {
        const videoStream = video.captureStream()
        videoStream.getAudioTracks().forEach(t => stream.addTrack(t))
      }
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm'
      const recorder = new MediaRecorder(stream, { mimeType })
      const chunks = []
      recorder.ondataavailable = e => chunks.push(e.data)
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' })
        setRecordedBlob(blob)
        setRecording(false)
        clearInterval(recTimerRef.current)
        toast.success('Recording done! Click Download to save.')
      }
      video.currentTime = trimStart || 0
      video.play()
      recorder.start()
      recorderRef.current = recorder
      setRecording(true)
      setRecordDuration(0)
      recTimerRef.current = setInterval(() => setRecordDuration(d => d + 1), 1000)

      video.ontimeupdate = () => {
        if (trimEnd && video.currentTime >= trimEnd) {
          recorder.stop()
          video.pause()
        }
      }
      video.onended = () => recorder.stop()
    } catch {
      toast.error('Recording not supported in this browser')
    }
  }

  function stopRecording() {
    if (recorderRef.current && recording) {
      recorderRef.current.stop()
      videoRef.current?.pause()
      clearInterval(recTimerRef.current)
    }
  }

  function downloadBlob() {
    if (!recordedBlob) return
    const a = document.createElement('a')
    a.href = URL.createObjectURL(recordedBlob)
    a.download = 'ramal-edit.webm'
    a.click()
  }

  function downloadInstructions() {
    const lines = [
      '=== RAMAL VIDEO EDIT INSTRUCTIONS ===',
      '',
      `File: ${videoMeta?.name || 'Unknown'}`,
      `Duration: ${videoMeta?.duration ? videoMeta.duration.toFixed(1) + 's' : 'N/A'}`,
      '',
      '--- TRIM ---',
      `Start: ${trimStart}s`,
      `End: ${trimEnd}s`,
      '',
      '--- FILTER ---',
      `Filter: ${activeFilter}`,
      `CSS: ${filterStyle}`,
      '',
      '--- TEXT OVERLAYS ---',
      ...overlays.map(o => `• "${o.text}" | Position: ${o.position} | Size: ${o.size}px | Color: ${o.color}`),
      '',
      '--- AI NOTES ---',
      aiResults.script ? aiResults.script : '(none)',
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'edit-instructions.txt'
    a.click()
  }

  function sendToTeam() {
    const msg = encodeURIComponent(
      `Hi Ramal! I've done a rough edit and need professional help.\n\n` +
      `File: ${videoMeta?.name || 'Video'}\n` +
      `Trim: ${trimStart}s → ${trimEnd}s\n` +
      `Filter: ${activeFilter}\n` +
      `Overlays: ${overlays.map(o => o.text).join(', ') || 'None'}\n\n` +
      `Please finalize this edit for me. Thank you!`
    )
    // TODO: Replace with your actual business WhatsApp number
    const SUPPORT_WHATSAPP = import.meta.env.VITE_SUPPORT_WHATSAPP || ''
    if (!SUPPORT_WHATSAPP) { toast.error('Support contact not configured'); return }
    window.open(`https://wa.me/${SUPPORT_WHATSAPP}?text=${msg}`, '_blank')
  }

  async function generateAI(action) {
    setAiGenerating(true)
    setAiAction(action)
    await new Promise(r => setTimeout(r, 800))
    if (action === 'captions') {
      const caps = AI_CAPTIONS[aiContentType] || AI_CAPTIONS['Other']
      setAiResults(prev => ({ ...prev, captions: caps }))
      toast.success('3 captions generated!')
    } else if (action === 'script') {
      const script = AI_SCRIPTS[aiContentType] || AI_SCRIPTS['Other']
      setAiResults(prev => ({ ...prev, script }))
      toast.success('Edit script generated!')
    } else if (action === 'hashtags') {
      const hashtags = AI_HASHTAGS[aiContentType] || AI_HASHTAGS['Other']
      setAiResults(prev => ({ ...prev, hashtags }))
      toast.success('Hashtag pack generated!')
    }
    setAiGenerating(false)
    setAiAction(null)
  }

  function copyText(text) {
    navigator.clipboard.writeText(text).catch(() => {})
    toast.success('Copied!')
  }

  const fmtTime = s => {
    const m = Math.floor(s / 60)
    const sec = Math.floor(s % 60)
    return `${m}:${sec.toString().padStart(2,'0')}`
  }

  const fmtSize = bytes => {
    if (!bytes) return ''
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  const TOOL_BUTTONS = [
    { id: 'trim',   label: 'Trim',   emoji: '✂️' },
    { id: 'text',   label: 'Text',   emoji: '📝' },
    { id: 'filter', label: 'Filter', emoji: '🎨' },
    { id: 'ai',     label: 'AI',     emoji: '🤖' },
  ]

  const AI_CONTENT_TYPES = ['Music Video', 'Reel/Short', 'YouTube Video', 'Corporate', 'Wedding', 'Other']

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <div className="bg-gradient-to-r from-violet-600 to-pink-600 rounded-2xl p-5 text-white">
        <div className="flex items-center gap-3 mb-1">
          <FiVideo size={20}/>
          <h2 className="text-lg font-bold">Browser Video Editor</h2>
        </div>
        <p className="text-violet-100 text-sm">Upload a video, add captions, apply filters, trim, and export — all in your browser.</p>
      </div>

      {/* Section 1: Upload */}
      {!videoUrl ? (
        <div className="space-y-4">
          <div
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${dragging ? 'border-violet-400 bg-violet-50 dark:bg-violet-900/20' : 'border-gray-300 dark:border-gray-700 hover:border-violet-400 hover:bg-violet-50/50 dark:hover:bg-violet-900/10'}`}
          >
            <FiUpload size={36} className="mx-auto text-gray-400 mb-3"/>
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Drop your video here or click to upload</p>
            <p className="text-xs text-gray-400 mt-1">Supports MP4, MOV, WebM, AVI</p>
            <input ref={fileInputRef} type="file" accept="video/*" className="hidden" onChange={e => handleFileSelect(e.target.files[0])}/>
          </div>

          <div className="flex gap-2 items-center">
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700"/>
            <span className="text-xs text-gray-400 font-medium">or paste a link</span>
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700"/>
          </div>

          <div className="flex gap-2">
            <div className="flex-1 flex items-center gap-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 focus-within:border-violet-400">
              <FiLink size={14} className="text-gray-400 shrink-0"/>
              <input
                value={driveLink}
                onChange={e => setDriveLink(e.target.value)}
                placeholder="Paste Google Drive or YouTube embed link..."
                className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none"
              />
            </div>
            <button onClick={handleDriveLink} className="px-4 py-2.5 bg-violet-500 text-white rounded-xl text-sm font-bold hover:bg-violet-600 transition-colors">
              Load
            </button>
          </div>
        </div>
      ) : (
        /* Video loaded — show meta + option to change */
        <div className="flex items-center gap-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl px-4 py-3">
          <FiVideo size={18} className="text-green-600 shrink-0"/>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-green-800 dark:text-green-300 truncate">{videoMeta?.name || 'Video loaded'}</p>
            <p className="text-xs text-green-600 dark:text-green-400">
              {videoMeta?.duration ? fmtTime(videoMeta.duration) : ''}
              {videoMeta?.size ? ' · ' + fmtSize(videoMeta.size) : ''}
            </p>
          </div>
          <button onClick={() => { setVideoUrl(''); setVideoFile(null); setVideoMeta(null); setOverlays([]); setRecordedBlob(null) }}
            className="text-xs text-green-600 hover:text-green-800 font-semibold underline shrink-0">
            Change
          </button>
        </div>
      )}

      {/* Section 2: Two-column editor */}
      {videoUrl && (
        <div className="grid lg:grid-cols-2 gap-5">
          {/* LEFT: Tools */}
          <div className="space-y-4">
            {/* Tool selector */}
            <div className="flex gap-2">
              {TOOL_BUTTONS.map(t => (
                <button key={t.id} onClick={() => setActiveTool(t.id)}
                  className={`flex-1 flex flex-col items-center gap-1 py-2.5 rounded-xl text-xs font-bold transition-all border-2 ${activeTool === t.id ? 'bg-violet-500 text-white border-violet-500 shadow-md shadow-violet-500/25' : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-violet-300'}`}>
                  <span className="text-base">{t.emoji}</span>
                  {t.label}
                </button>
              ))}
            </div>

            {/* Trim tool */}
            {activeTool === 'trim' && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 space-y-4">
                <p className="text-sm font-bold text-gray-700 dark:text-gray-300">✂️ Trim Video</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Start (seconds)</label>
                    <input type="number" min={0} max={trimEnd - 1} value={trimStart}
                      onChange={e => setTrimStart(Number(e.target.value))}
                      className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 text-sm text-gray-900 dark:text-white outline-none focus:border-violet-400"/>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">End (seconds)</label>
                    <input type="number" min={trimStart + 1} max={videoMeta?.duration || 9999} value={trimEnd}
                      onChange={e => setTrimEnd(Number(e.target.value))}
                      className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 text-sm text-gray-900 dark:text-white outline-none focus:border-violet-400"/>
                  </div>
                </div>

                {/* Visual trim bar */}
                {videoMeta?.duration > 0 && (
                  <div className="space-y-1">
                    <div className="relative h-5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="absolute h-full bg-violet-400 rounded-full opacity-60"
                        style={{
                          left: `${(trimStart / videoMeta.duration) * 100}%`,
                          width: `${((trimEnd - trimStart) / videoMeta.duration) * 100}%`,
                        }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>{fmtTime(trimStart)}</span>
                      <span className="text-violet-500 font-semibold">{fmtTime(trimEnd - trimStart)} selected</span>
                      <span>{fmtTime(videoMeta.duration)}</span>
                    </div>
                  </div>
                )}

                <button
                  onClick={() => {
                    const v = videoRef.current
                    if (v) { v.currentTime = trimStart; v.play() }
                    toast.success(`Playing from ${fmtTime(trimStart)} to ${fmtTime(trimEnd)}`)
                  }}
                  className="w-full py-2.5 rounded-xl bg-violet-500 text-white text-sm font-bold hover:bg-violet-600 transition-colors flex items-center justify-center gap-2">
                  <FiPlay size={14}/> Apply Trim & Preview
                </button>
              </div>
            )}

            {/* Text tool */}
            {activeTool === 'text' && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 space-y-4">
                <p className="text-sm font-bold text-gray-700 dark:text-gray-300">📝 Add Text Overlay</p>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Caption Text</label>
                  <input value={textInput} onChange={e => setTextInput(e.target.value)}
                    placeholder="Enter your caption..."
                    className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 text-sm text-gray-900 dark:text-white outline-none focus:border-violet-400"/>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-2">Position</label>
                  <div className="flex gap-2">
                    {['top','center','bottom'].map(p => (
                      <button key={p} onClick={() => setTextPosition(p)}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold capitalize transition-all ${textPosition === p ? 'bg-violet-500 text-white' : 'bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-violet-300'}`}>
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Size: {textSize}px</label>
                  <input type="range" min={12} max={72} value={textSize} onChange={e => setTextSize(Number(e.target.value))}
                    className="w-full accent-violet-500"/>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-2">Color</label>
                  <div className="flex gap-2">
                    {[
                      { label:'White',  val:'#ffffff' },
                      { label:'Black',  val:'#000000' },
                      { label:'Yellow', val:'#facc15' },
                      { label:'Red',    val:'#ef4444' },
                      { label:'Green',  val:'#22c55e' },
                      { label:'Cyan',   val:'#06b6d4' },
                    ].map(c => (
                      <button key={c.val} onClick={() => setTextColor(c.val)}
                        title={c.label}
                        className={`w-8 h-8 rounded-full border-4 transition-all ${textColor === c.val ? 'border-violet-500 scale-110' : 'border-gray-200 dark:border-gray-700'}`}
                        style={{ backgroundColor: c.val }}/>
                    ))}
                  </div>
                </div>

                <button onClick={addCaption}
                  className="w-full py-2.5 rounded-xl bg-violet-500 text-white text-sm font-bold hover:bg-violet-600 transition-colors flex items-center justify-center gap-2">
                  <FiType size={14}/> Add Caption
                </button>

                {overlays.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-gray-500">Added overlays ({overlays.length})</p>
                    {overlays.map(o => (
                      <div key={o.id} className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2">
                        <div className="w-4 h-4 rounded-full border border-gray-300" style={{ backgroundColor: o.color }}/>
                        <span className="text-xs text-gray-700 dark:text-gray-300 flex-1 truncate">"{o.text}" · {o.position} · {o.size}px</span>
                        <button onClick={() => removeOverlay(o.id)} className="text-red-400 hover:text-red-600 shrink-0"><FiTrash2 size={13}/></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Filter tool */}
            {activeTool === 'filter' && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 space-y-3">
                <p className="text-sm font-bold text-gray-700 dark:text-gray-300">🎨 Video Filters</p>
                <div className="grid grid-cols-4 gap-2">
                  {FILTERS.map(f => (
                    <button key={f.name} onClick={() => applyFilter(f)}
                      className={`relative flex flex-col items-center gap-1.5 p-2.5 rounded-xl border-2 transition-all ${activeFilter === f.name ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-violet-300'}`}>
                      <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: f.swatch }}/>
                      <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 text-center leading-tight">{f.name}</span>
                      {activeFilter === f.name && (
                        <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-violet-500 rounded-full flex items-center justify-center">
                          <FiCheck size={10} className="text-white"/>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* AI tool */}
            {activeTool === 'ai' && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 space-y-4">
                <p className="text-sm font-bold text-gray-700 dark:text-gray-300">🤖 AI Tools</p>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">Content Type</label>
                  <select value={aiContentType} onChange={e => setAiContentType(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-900 dark:text-white outline-none focus:border-violet-400">
                    {AI_CONTENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  {[
                    { action: 'captions', label: 'Generate Captions', desc: '3 viral caption options' },
                    { action: 'script', label: 'Generate Edit Script', desc: 'Full storyboard & editing guide' },
                    { action: 'hashtags', label: 'Hashtag Pack', desc: '30 relevant hashtags' },
                  ].map(btn => (
                    <button key={btn.action} onClick={() => generateAI(btn.action)}
                      disabled={aiGenerating}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-violet-500/10 to-pink-500/10 border border-violet-200 dark:border-violet-800 hover:from-violet-500/20 hover:to-pink-500/20 transition-all disabled:opacity-50">
                      <FiZap size={15} className="text-violet-500 shrink-0"/>
                      <div className="text-left">
                        <p className="text-sm font-bold text-gray-800 dark:text-white">{btn.label}</p>
                        <p className="text-xs text-gray-500">{btn.desc}</p>
                      </div>
                      {aiGenerating && aiAction === btn.action && (
                        <motion.span animate={{rotate:360}} transition={{repeat:Infinity,duration:0.8,ease:'linear'}} className="ml-auto">
                          <FiRefreshCw size={14} className="text-violet-500"/>
                        </motion.span>
                      )}
                    </button>
                  ))}
                </div>

                {/* AI Results */}
                {aiResults.captions.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Generated Captions</p>
                    <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                      {aiResults.captions.map((cap, i) => (
                        <div key={i} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                          <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed mb-2">{cap}</p>
                          <button onClick={() => copyText(cap)}
                            className="flex items-center gap-1 text-xs text-violet-500 font-semibold hover:text-violet-700">
                            <FiCopy size={11}/> Copy
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {aiResults.script && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Edit Script</p>
                      <button onClick={() => copyText(aiResults.script)}
                        className="flex items-center gap-1 text-xs text-violet-500 font-semibold hover:text-violet-700">
                        <FiCopy size={11}/> Copy
                      </button>
                    </div>
                    <pre className="max-h-48 overflow-y-auto text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed bg-gray-50 dark:bg-gray-800 rounded-xl p-3">{aiResults.script}</pre>
                  </div>
                )}

                {aiResults.hashtags && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Hashtag Pack</p>
                      <button onClick={() => copyText(aiResults.hashtags)}
                        className="flex items-center gap-1 text-xs text-violet-500 font-semibold hover:text-violet-700">
                        <FiCopy size={11}/> Copy All
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                      {aiResults.hashtags.split(' ').map((tag, i) => (
                        <span key={i} className="text-xs bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400 px-2 py-0.5 rounded-full border border-violet-200 dark:border-violet-800">{tag}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT: Preview */}
          <div className="space-y-3">
            <div className="relative bg-black rounded-2xl overflow-hidden">
              <video
                ref={videoRef}
                src={videoUrl}
                controls
                className="w-full rounded-2xl"
                style={{ filter: filterStyle === 'none' ? undefined : filterStyle, display: 'block' }}
              />
              <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full pointer-events-none rounded-2xl"
                style={{ opacity: 0 }}
              />
            </div>

            {/* Filter badge + overlays */}
            <div className="flex flex-wrap gap-2 items-center">
              {activeFilter !== 'Original' && (
                <span className="text-xs bg-gray-800 text-white px-3 py-1 rounded-full font-semibold">
                  🎨 {activeFilter}
                </span>
              )}
              {overlays.map(o => (
                <span key={o.id} className="text-xs bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
                  📝 {o.text}
                  <button onClick={() => removeOverlay(o.id)} className="hover:text-red-500">
                    <FiX size={10}/>
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Section 3: Export bar */}
      {videoUrl && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
          <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-4">📤 Export</p>
          <div className="flex flex-wrap gap-3">
            {/* Record & Export */}
            {!recording && !recordedBlob && (
              <button onClick={startRecording}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 text-white text-sm font-bold shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 transition-all">
                <FiSquare size={14}/> Record & Export
              </button>
            )}

            {recording && (
              <button onClick={stopRecording}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-red-500 text-white text-sm font-bold shadow-lg shadow-red-500/25 hover:bg-red-600 transition-all">
                <motion.span animate={{opacity:[1,0.3,1]}} transition={{repeat:Infinity,duration:1}} className="w-3 h-3 bg-white rounded-full inline-block"/>
                Stop · {fmtTime(recordDuration)}
              </button>
            )}

            {recordedBlob && !recording && (
              <button onClick={downloadBlob}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-green-500 text-white text-sm font-bold shadow-lg shadow-green-500/25 hover:bg-green-600 transition-all">
                <FiDownload size={14}/> Download .webm
              </button>
            )}

            {/* Download instructions */}
            <button onClick={downloadInstructions}
              className="flex items-center gap-2 px-5 py-3 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              <FiDownload size={14}/> Download Edit Instructions
            </button>

            {/* Send to team */}
            <button onClick={sendToTeam}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-green-500 text-white text-sm font-bold shadow-lg shadow-green-500/25 hover:bg-green-600 transition-all">
              <FiMessageSquare size={14}/> Send to Our Team
            </button>
          </div>

          {recording && (
            <p className="text-xs text-red-500 mt-3 flex items-center gap-1.5">
              <motion.span animate={{opacity:[1,0,1]}} transition={{repeat:Infinity,duration:1}} className="w-2 h-2 bg-red-500 rounded-full inline-block"/>
              Recording in progress... Play the video to capture. Click Stop when done.
            </p>
          )}
          {recordedBlob && !recording && (
            <p className="text-xs text-green-600 mt-2">Recording saved — {(recordedBlob.size / (1024*1024)).toFixed(1)} MB</p>
          )}
        </div>
      )}
    </div>
  )
}

/* ─── Tab: Packages ─── */
function PackagesTab({ onSelectPackage }) {
  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-violet-600 to-pink-600 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <FiScissors size={22}/>
          <h2 className="text-xl font-bold">Professional Video Editing</h2>
        </div>
        <p className="text-violet-100 text-sm max-w-xl">
          From viral Reels to cinematic Music Videos — we craft content that stops the scroll.
          Fast delivery, unlimited revisions on Premium, and results that speak for themselves.
        </p>
        <div className="flex gap-6 mt-4 text-sm">
          {[{e:'🎬',t:'500+ Videos Edited'},{e:'⭐',t:'4.9 Star Rating'},{e:'⚡',t:'48hr Turnaround'}].map(i=>(
            <div key={i.t} className="flex items-center gap-1.5 text-white/90"><span>{i.e}</span><span className="font-semibold">{i.t}</span></div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {PACKAGES.map(pkg => (
          <motion.div key={pkg.id} whileHover={{ y:-4 }} transition={{ duration:0.2 }}
            className={`relative rounded-2xl border ${pkg.border} ${pkg.bg} p-6 flex flex-col`}>
            {pkg.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-violet-500 to-pink-500 text-white text-xs font-bold px-4 py-1 rounded-full shadow-lg">
                MOST POPULAR
              </div>
            )}
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${pkg.color} flex items-center justify-center mb-4 shadow-lg`}>
              <FiScissors size={18} className="text-white"/>
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">{pkg.name}</h3>
            <p className="text-xs text-gray-500 mb-3">{pkg.tagline}</p>
            <div className="flex items-end gap-2 mb-1">
              <span className={`text-3xl font-black ${pkg.text}`}>{pkg.price}</span>
              <span className="text-sm text-gray-400 mb-1">/ project</span>
            </div>
            <p className="text-xs text-gray-400 mb-4">{pkg.usd} USD</p>
            <div className="flex gap-3 mb-5 text-xs">
              <span className="flex items-center gap-1 text-gray-600 dark:text-gray-400"><FiClock size={11}/>{pkg.delivery}</span>
              <span className="flex items-center gap-1 text-gray-600 dark:text-gray-400"><FiRefreshCw size={11}/>{pkg.revisions}</span>
            </div>
            <ul className="space-y-2 flex-1 mb-5">
              {pkg.features.map(f => (
                <li key={f} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <FiCheck size={13} className={`${pkg.text} shrink-0 mt-0.5`}/>
                  {f}
                </li>
              ))}
            </ul>
            <button
              onClick={() => onSelectPackage(pkg.id)}
              className={`w-full py-2.5 rounded-xl text-sm font-bold transition-all ${pkg.popular
                ? 'bg-gradient-to-r from-violet-500 to-pink-500 text-white shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40'
                : `border-2 ${pkg.border} ${pkg.text} hover:bg-white dark:hover:bg-gray-800`}`}>
              Get Started →
            </button>
          </motion.div>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
        <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3">⚡ Add-Ons (Optional)</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            {n:'Rush Delivery',    p:'₹499', d:'Get it 50% faster'},
            {n:'Extra Revision',   p:'₹299', d:'1 additional revision round'},
            {n:'Social Kit',       p:'₹399', d:'Resize for all platforms'},
            {n:'Thumbnail Design', p:'₹249', d:'Eye-catching YouTube thumbnail'},
          ].map(a => (
            <div key={a.n} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
              <p className="text-xs font-bold text-gray-900 dark:text-white">{a.n}</p>
              <p className="text-xs text-gray-400 mt-0.5">{a.d}</p>
              <p className="text-sm font-black text-violet-600 mt-1">{a.p}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ─── Tab: Request Form ─── */
function RequestTab({ form, sf, onSubmit, submitting }) {
  const minDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <div className="bg-violet-50 dark:bg-violet-900/10 border border-violet-200 dark:border-violet-800 rounded-2xl p-4">
        <p className="text-sm font-bold text-violet-800 dark:text-violet-300">🎬 Submit Your Video Editing Request</p>
        <p className="text-xs text-violet-600 dark:text-violet-400 mt-0.5">Fill in the details below. We'll review and confirm within 24 hours.</p>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 space-y-4">
        <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">👤 Your Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1.5">Full Name *</label>
            <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 focus-within:border-violet-400">
              <FiUser size={14} className="text-gray-400 shrink-0"/>
              <input value={form.clientName} onChange={e => sf('clientName', e.target.value)} placeholder="Your full name"
                className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none"/>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1.5">Email *</label>
            <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 focus-within:border-violet-400">
              <FiMail size={14} className="text-gray-400 shrink-0"/>
              <input value={form.email} onChange={e => sf('email', e.target.value)} type="email" placeholder="your@email.com"
                className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none"/>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1.5">Phone / WhatsApp</label>
            <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 focus-within:border-violet-400">
              <FiPhone size={14} className="text-gray-400 shrink-0"/>
              <input value={form.phone} onChange={e => sf('phone', e.target.value)} placeholder="+91 99999 99999"
                className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none"/>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 space-y-4">
        <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">🎬 Project Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1.5">Video Type *</label>
            <select value={form.videoType} onChange={e => sf('videoType', e.target.value)}
              className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-900 dark:text-white outline-none focus:border-violet-400">
              <option value="">Select video type...</option>
              {VIDEO_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1.5">Package *</label>
            <select value={form.package} onChange={e => sf('package', e.target.value)}
              className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-900 dark:text-white outline-none focus:border-violet-400">
              <option value="">Select package...</option>
              {PACKAGES.map(p => <option key={p.id} value={p.id}>{p.name} — {p.price}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1.5">Raw Footage Link *</label>
          <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 focus-within:border-violet-400">
            <FiLink size={14} className="text-gray-400 shrink-0"/>
            <input value={form.footageLink} onChange={e => sf('footageLink', e.target.value)}
              placeholder="Google Drive / Dropbox / WeTransfer link"
              className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none"/>
          </div>
          <p className="text-xs text-gray-400 mt-1">Upload your raw footage to Google Drive, Dropbox or WeTransfer and paste the sharing link here.</p>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1.5">Deadline *</label>
          <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 focus-within:border-violet-400">
            <FiCalendar size={14} className="text-gray-400 shrink-0"/>
            <input type="date" value={form.deadline} min={minDate} onChange={e => sf('deadline', e.target.value)}
              className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white outline-none"/>
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1.5">Special Instructions</label>
          <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 focus-within:border-violet-400">
            <div className="flex gap-2">
              <FiMessageSquare size={14} className="text-gray-400 shrink-0 mt-0.5"/>
              <textarea value={form.notes} onChange={e => sf('notes', e.target.value)} rows={4}
                placeholder="Describe your vision — style, mood, music preference, references, platform..."
                className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none resize-none"/>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4">
        <label className="flex items-start gap-3 cursor-pointer">
          <div onClick={() => sf('agreed', !form.agreed)}
            className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all ${form.agreed ? 'bg-violet-500 border-violet-500' : 'border-gray-300 dark:border-gray-600'}`}>
            {form.agreed && <FiCheck size={11} className="text-white"/>}
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            I agree that final delivery will be sent via email or WhatsApp. 50% payment is required upfront, remaining after approval. I have the rights to all footage provided.
          </p>
        </label>
      </div>

      <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} onClick={onSubmit} disabled={submitting}
        className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-violet-500 to-pink-500 text-white font-bold text-sm shadow-lg shadow-violet-500/25 flex items-center justify-center gap-2 disabled:opacity-60">
        {submitting
          ? <><motion.span animate={{rotate:360}} transition={{repeat:Infinity,duration:0.8,ease:'linear'}}><FiRefreshCw size={16}/></motion.span> Submitting...</>
          : <><FiFilePlus size={16}/> Submit Editing Request</>}
      </motion.button>
    </div>
  )
}

/* ─── Manual Entry Modal ─── */
function ManualEntryModal({ onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_MANUAL)
  const [saving, setSaving] = useState(false)
  function sf(k, v) { setForm(p => ({ ...p, [k]: v })) }

  async function handleSave() {
    if (!form.clientName.trim()) { toast.error('Enter client name'); return }
    if (!form.videoType)          { toast.error('Select video type'); return }
    if (!form.package)            { toast.error('Select a package'); return }
    setSaving(true)
    await new Promise(r => setTimeout(r, 600))
    onSave({
      id: 'VE-M-' + Date.now(),
      ...form,
      agreed: true,
      source: 'manual',
      submittedAt: new Date().toISOString(),
      statusHistory: [{ status: form.status, at: new Date().toISOString() }],
    })
    setSaving(false)
    toast.success('Order added manually ✅')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ duration: 0.2 }}
        onClick={e => e.stopPropagation()}
        className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800 sticky top-0 bg-white dark:bg-gray-900 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center">
              <FiEdit3 size={16} className="text-white"/>
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-white">Manual Order Entry</p>
              <p className="text-xs text-gray-400">Add order for WhatsApp / phone / offline client</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors">
            <FiX size={15}/>
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div className="flex items-center gap-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl px-3 py-2">
            <FiSmartphone size={13} className="text-amber-500"/>
            <p className="text-xs text-amber-700 dark:text-amber-300 font-medium">This order will be tagged as <span className="font-bold">Manual Entry</span> so you can track its source.</p>
          </div>
          <div className="space-y-3">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Client Details</p>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Full Name *</label>
              <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 focus-within:border-violet-400">
                <FiUser size={13} className="text-gray-400 shrink-0"/>
                <input value={form.clientName} onChange={e => sf('clientName', e.target.value)} placeholder="Client full name"
                  className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none"/>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Email</label>
                <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 focus-within:border-violet-400">
                  <FiMail size={13} className="text-gray-400 shrink-0"/>
                  <input value={form.email} onChange={e => sf('email', e.target.value)} placeholder="email@..." type="email"
                    className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none"/>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Phone / WhatsApp</label>
                <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 focus-within:border-violet-400">
                  <FiPhone size={13} className="text-gray-400 shrink-0"/>
                  <input value={form.phone} onChange={e => sf('phone', e.target.value)} placeholder="+91..."
                    className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none"/>
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Project Details</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Video Type *</label>
                <select value={form.videoType} onChange={e => sf('videoType', e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-900 dark:text-white outline-none focus:border-violet-400">
                  <option value="">Select...</option>
                  {VIDEO_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Package *</label>
                <select value={form.package} onChange={e => sf('package', e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-900 dark:text-white outline-none focus:border-violet-400">
                  <option value="">Select...</option>
                  {PACKAGES.map(p => <option key={p.id} value={p.id}>{p.name} — {p.price}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Deadline</label>
                <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 focus-within:border-violet-400">
                  <FiCalendar size={13} className="text-gray-400 shrink-0"/>
                  <input type="date" value={form.deadline} onChange={e => sf('deadline', e.target.value)}
                    className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white outline-none"/>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Initial Status</label>
                <select value={form.status} onChange={e => sf('status', e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-900 dark:text-white outline-none focus:border-violet-400">
                  {STATUS_STEPS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Footage Link</label>
              <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 focus-within:border-violet-400">
                <FiLink size={13} className="text-gray-400 shrink-0"/>
                <input value={form.footageLink} onChange={e => sf('footageLink', e.target.value)} placeholder="Google Drive / Dropbox / WeTransfer link"
                  className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none"/>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Payment / Notes</label>
              <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 focus-within:border-violet-400">
                <div className="flex gap-2">
                  <FiMessageSquare size={13} className="text-gray-400 shrink-0 mt-0.5"/>
                  <textarea value={form.notes} onChange={e => sf('notes', e.target.value)} rows={3}
                    placeholder="Special instructions, payment status (e.g. 50% paid), project notes..."
                    className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none resize-none"/>
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-3 pt-1">
            <button onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              Cancel
            </button>
            <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} onClick={handleSave} disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 text-white text-sm font-bold shadow-lg shadow-violet-500/25 flex items-center justify-center gap-2 disabled:opacity-60">
              {saving
                ? <><motion.span animate={{rotate:360}} transition={{repeat:Infinity,duration:0.8,ease:'linear'}}><FiRefreshCw size={14}/></motion.span> Saving...</>
                : <><FiPlusCircle size={14}/> Add Order</>}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

/* ─── Edit Order Modal ─── */
function EditOrderModal({ order, onClose, onSave }) {
  const pkg = PACKAGES.find(p => p.id === order.package)
  const [form, setForm] = useState({
    videoType:   order.videoType   || '',
    footageLink: order.footageLink || '',
    deadline:    order.deadline    || '',
    notes:       order.notes       || '',
  })
  const [saving, setSaving] = useState(false)
  function sf(k, v) { setForm(p => ({ ...p, [k]: v })) }

  async function handleSave() {
    setSaving(true)
    await new Promise(r => setTimeout(r, 500))
    onSave(order.id, form)
    setSaving(false)
    toast.success('Order updated!')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ duration: 0.2 }}
        onClick={e => e.stopPropagation()}
        className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800 sticky top-0 bg-white dark:bg-gray-900 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center">
              <FiEdit3 size={16} className="text-white"/>
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-white">Edit Your Order</p>
              <p className="text-xs text-gray-400 font-mono">{order.id}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors">
            <FiX size={15}/>
          </button>
        </div>
        <div className="p-5 space-y-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Locked Fields</p>
              <span className="text-xs text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">cannot be changed</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Client Name</label>
                <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 flex items-center gap-2">
                  <FiUser size={13} className="text-gray-300 dark:text-gray-600 shrink-0"/>
                  <p className="text-sm text-gray-400 dark:text-gray-500">{order.clientName || '—'}</p>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Package</label>
                <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5">
                  <p className="text-sm text-gray-400 dark:text-gray-500">{pkg ? `${pkg.name} — ${pkg.price}` : order.package || '—'}</p>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Email</label>
                <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 flex items-center gap-2">
                  <FiMail size={13} className="text-gray-300 dark:text-gray-600 shrink-0"/>
                  <p className="text-sm text-gray-400 dark:text-gray-500 truncate">{order.email || '—'}</p>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Phone</label>
                <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 flex items-center gap-2">
                  <FiPhone size={13} className="text-gray-300 dark:text-gray-600 shrink-0"/>
                  <p className="text-sm text-gray-400 dark:text-gray-500">{order.phone || '—'}</p>
                </div>
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-gray-400 mb-1">Status</label>
                <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_COLORS[order.status] || 'text-gray-500'}`}>{order.status}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-100 dark:border-gray-800"/>
          <div className="space-y-4">
            <p className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Editable Fields</p>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Video Type</label>
              <select value={form.videoType} onChange={e => sf('videoType', e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-900 dark:text-white outline-none focus:border-violet-400">
                <option value="">Select video type...</option>
                {VIDEO_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Raw Footage Link</label>
              <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 focus-within:border-violet-400">
                <FiLink size={13} className="text-gray-400 shrink-0"/>
                <input value={form.footageLink} onChange={e => sf('footageLink', e.target.value)}
                  placeholder="Google Drive / Dropbox / WeTransfer link"
                  className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none"/>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Deadline</label>
              <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 focus-within:border-violet-400">
                <FiCalendar size={13} className="text-gray-400 shrink-0"/>
                <input type="date" value={form.deadline} onChange={e => sf('deadline', e.target.value)}
                  className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white outline-none"/>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Special Instructions / Notes</label>
              <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 focus-within:border-violet-400">
                <div className="flex gap-2">
                  <FiMessageSquare size={13} className="text-gray-400 shrink-0 mt-0.5"/>
                  <textarea value={form.notes} onChange={e => sf('notes', e.target.value)} rows={4}
                    placeholder="Update your instructions, style preferences, reference links..."
                    className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none resize-none"/>
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-3 pt-1">
            <button onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              Cancel
            </button>
            <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} onClick={handleSave} disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 text-white text-sm font-bold shadow-lg shadow-violet-500/25 flex items-center justify-center gap-2 disabled:opacity-60">
              {saving
                ? <><motion.span animate={{rotate:360}} transition={{repeat:Infinity,duration:0.8,ease:'linear'}}><FiRefreshCw size={14}/></motion.span> Saving...</>
                : <><FiSave size={14}/> Save Changes</>}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

/* ─── Tab: Orders ─── */
function OrdersTab({ orders, expanded, setExpanded, onUpdateStatus, onDelete, onNewRequest, onManualEntry, onEdit }) {
  const stepIdx = s => STATUS_STEPS.indexOf(s)
  if (orders.length === 0) return (
    <div className="text-center py-12">
      <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
        <FiList size={28} className="text-gray-400"/>
      </div>
      <p className="text-gray-500 font-semibold">No orders yet</p>
      <p className="text-gray-400 text-sm mt-1">Client submits a form, or you add one manually</p>
      <div className="flex items-center justify-center gap-3 mt-4">
        <button onClick={onNewRequest} className="px-5 py-2.5 bg-violet-500 text-white rounded-xl text-sm font-bold hover:bg-violet-600 transition-colors flex items-center gap-1.5">
          <FiFilePlus size={14}/> Client Form
        </button>
        <button onClick={onManualEntry} className="px-5 py-2.5 bg-amber-500 text-white rounded-xl text-sm font-bold hover:bg-amber-600 transition-colors flex items-center gap-1.5">
          <FiEdit3 size={14}/> Manual Entry
        </button>
      </div>
    </div>
  )
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{orders.length} order{orders.length !== 1 ? 's' : ''}</p>
        <div className="flex items-center gap-2">
          <button onClick={onManualEntry} className="px-4 py-2 bg-amber-500 text-white rounded-xl text-xs font-bold hover:bg-amber-600 transition-colors flex items-center gap-1.5">
            <FiEdit3 size={13}/> Manual Entry
          </button>
          <button onClick={onNewRequest} className="px-4 py-2 bg-violet-500 text-white rounded-xl text-xs font-bold hover:bg-violet-600 transition-colors flex items-center gap-1.5">
            <FiFilePlus size={13}/> Client Form
          </button>
        </div>
      </div>
      {orders.map(o => {
        const pkg = PACKAGES.find(p => p.id === o.package)
        const isOpen = expanded === o.id
        const sIdx = stepIdx(o.status)
        return (
          <div key={o.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm">
            <div className="flex items-center gap-3 p-4 cursor-pointer" onClick={() => setExpanded(isOpen ? null : o.id)}>
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${pkg?.color || 'from-gray-400 to-gray-500'} flex items-center justify-center shrink-0`}>
                <FiScissors size={16} className="text-white"/>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{o.clientName}</p>
                  <span className="text-xs text-gray-400 font-mono">{o.id}</span>
                  {o.source === 'manual' && (
                    <span className="text-xs font-bold px-1.5 py-0.5 rounded-md bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">MANUAL</span>
                  )}
                </div>
                <p className="text-xs text-gray-500">{o.videoType} · {pkg?.name} Package · {new Date(o.submittedAt).toLocaleDateString()}</p>
              </div>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${STATUS_COLORS[o.status] || ''}`}>{o.status}</span>
              {isOpen ? <FiChevronUp size={15} className="text-gray-400 shrink-0"/> : <FiChevronDown size={15} className="text-gray-400 shrink-0"/>}
            </div>
            <div className="px-4 pb-3">
              <div className="flex items-center gap-1">
                {STATUS_STEPS.map((s, i) => (
                  <div key={s} className="flex items-center flex-1">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-all ${i <= sIdx ? 'bg-violet-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}>
                      {i < sIdx ? <FiCheck size={11}/> : i + 1}
                    </div>
                    {i < STATUS_STEPS.length - 1 && <div className={`h-0.5 flex-1 mx-1 ${i < sIdx ? 'bg-violet-500' : 'bg-gray-200 dark:bg-gray-700'}`}/>}
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-1">
                {STATUS_STEPS.map((s, i) => (
                  <span key={s} className={`text-xs ${i === sIdx ? 'text-violet-600 dark:text-violet-400 font-semibold' : 'text-gray-400'}`} style={{fontSize:'9px'}}>{s}</span>
                ))}
              </div>
            </div>
            <AnimatePresence>
              {isOpen && (
                <motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} transition={{duration:0.2}}
                  className="border-t border-gray-100 dark:border-gray-800 overflow-hidden">
                  <div className="p-4 space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                      <div><p className="text-xs text-gray-400">Email</p><p className="text-gray-800 dark:text-gray-200 font-medium">{o.email}</p></div>
                      {o.phone && <div><p className="text-xs text-gray-400">Phone</p><p className="text-gray-800 dark:text-gray-200 font-medium">{o.phone}</p></div>}
                      <div><p className="text-xs text-gray-400">Deadline</p><p className="text-gray-800 dark:text-gray-200 font-medium">{o.deadline ? new Date(o.deadline).toLocaleDateString() : '—'}</p></div>
                      <div><p className="text-xs text-gray-400">Package</p><p className={`font-bold ${pkg?.text}`}>{pkg?.name} — {pkg?.price}</p></div>
                      <div className="col-span-2">
                        <p className="text-xs text-gray-400">Footage Link</p>
                        {o.footageLink ? (
                          <a href={o.footageLink} target="_blank" rel="noreferrer" className="text-violet-600 text-sm flex items-center gap-1 hover:underline">
                            Open footage <FiExternalLink size={11}/>
                          </a>
                        ) : <p className="text-sm text-gray-400">—</p>}
                      </div>
                    </div>
                    {o.notes && (
                      <div><p className="text-xs text-gray-400 mb-1">Instructions</p><p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2">{o.notes}</p></div>
                    )}
                    <div>
                      <p className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">Update Status</p>
                      <div className="flex flex-wrap gap-2">
                        {STATUS_STEPS.map(s => (
                          <button key={s} onClick={() => onUpdateStatus(o.id, s)}
                            className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all ${o.status === s ? 'bg-violet-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <button onClick={() => onEdit(o)}
                        className="flex items-center gap-1.5 text-xs text-violet-500 hover:text-violet-700 dark:hover:text-violet-300 font-semibold transition-colors">
                        <FiEdit3 size={13}/> Edit Order
                      </button>
                      <button onClick={() => onDelete(o.id)} className="text-xs text-red-400 hover:text-red-600 transition-colors">Delete order</button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}

/* ─── Tab: Portfolio ─── */
function PortfolioTab({ onNewRequest }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        {[
          { e:'🎬', n:'500+', l:'Videos Edited', c:'text-violet-600' },
          { e:'⭐', n:'4.9',  l:'Avg Rating',    c:'text-orange-500' },
          { e:'🌍', n:'12+',  l:'Countries',     c:'text-blue-600'   },
        ].map(s => (
          <div key={s.l} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-4 text-center">
            <p className="text-2xl mb-1">{s.e}</p>
            <p className={`text-2xl font-black ${s.c}`}>{s.n}</p>
            <p className="text-xs text-gray-500">{s.l}</p>
          </div>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {PORTFOLIO.map(v => (
          <motion.div key={v.id} whileHover={{y:-2}} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm">
            <div className="relative bg-gray-900 aspect-video">
              <img src={v.thumb} alt={v.title} className="w-full h-full object-cover opacity-80"
                onError={e => { e.target.style.display = 'none' }}/>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 cursor-pointer transition-all">
                  <FiPlay size={20} className="text-white ml-1"/>
                </div>
              </div>
              <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-0.5 rounded font-mono">{v.duration}</div>
              <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-0.5 rounded">{v.type}</div>
            </div>
            <div className="p-4">
              <p className="text-sm font-bold text-gray-900 dark:text-white">{v.title}</p>
              <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
                <span className="flex items-center gap-1"><FiTrendingUp size={10}/>{v.views} views</span>
                <span className="flex items-center gap-1"><FiAward size={10}/>{v.style}</span>
                <span>{v.year}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      <div className="bg-gradient-to-r from-violet-50 to-pink-50 dark:from-violet-900/20 dark:to-pink-900/20 border border-violet-200 dark:border-violet-800 rounded-2xl p-5 text-center">
        <p className="text-sm font-bold text-violet-800 dark:text-violet-300 mb-1">Want results like these?</p>
        <p className="text-xs text-violet-600 dark:text-violet-400 mb-3">Join 500+ creators and brands who trust us with their content.</p>
        <button onClick={onNewRequest}
          className="px-6 py-2.5 bg-gradient-to-r from-violet-500 to-pink-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 transition-all">
          Start Your Project →
        </button>
      </div>
    </div>
  )
}

/* ─── Main Component ─── */
export default function VideoEditing() {
  const [tab, setTab]               = useState('editor')
  const [form, setForm]             = useState(EMPTY_FORM)
  const [orders, setOrders]         = useState(loadOrders)
  const [expanded, setExpanded]     = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [showManual, setShowManual] = useState(false)
  const [showEdit, setShowEdit]     = useState(false)
  const [editTarget, setEditTarget] = useState(null)

  function sf(k, v) { setForm(p => ({ ...p, [k]: v })) }

  async function submitRequest() {
    if (!form.clientName.trim()) { toast.error('Please enter your name'); return }
    if (!form.email.trim())       { toast.error('Please enter your email'); return }
    if (!form.videoType)          { toast.error('Please select video type'); return }
    if (!form.package)            { toast.error('Please select a package'); return }
    if (!form.footageLink.trim()) { toast.error('Please provide footage link'); return }
    if (!form.deadline)           { toast.error('Please set a deadline'); return }
    if (!form.agreed)             { toast.error('Please agree to the terms'); return }
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 1200))
    const order = {
      id: 'VE-' + Date.now(),
      ...form,
      source: 'client',
      status: 'Submitted',
      submittedAt: new Date().toISOString(),
      statusHistory: [{ status: 'Submitted', at: new Date().toISOString() }],
    }
    const updated = [order, ...orders]
    setOrders(updated)
    saveOrders(updated)
    setForm(EMPTY_FORM)
    setSubmitting(false)
    setTab('orders')
    toast.success("Request submitted! We'll review it within 24 hours. 🎬")
  }

  function addManualOrder(order) {
    const updated = [order, ...orders]
    setOrders(updated)
    saveOrders(updated)
    setTab('orders')
  }

  function updateStatus(orderId, newStatus) {
    const updated = orders.map(o =>
      o.id === orderId
        ? { ...o, status: newStatus, statusHistory: [...(o.statusHistory || []), { status: newStatus, at: new Date().toISOString() }] }
        : o
    )
    setOrders(updated)
    saveOrders(updated)
    toast.success('Status updated to: ' + newStatus)
  }

  function deleteOrder(id) {
    const updated = orders.filter(o => o.id !== id)
    setOrders(updated)
    saveOrders(updated)
    toast.success('Order removed')
  }

  function handleSelectPackage(pkgId) {
    setForm(p => ({ ...p, package: pkgId }))
    setTab('request')
  }

  function openEdit(order) {
    setEditTarget(order)
    setShowEdit(true)
  }

  function handleEditSave(orderId, fields) {
    const updated = orders.map(o => o.id === orderId ? { ...o, ...fields } : o)
    setOrders(updated)
    saveOrders(updated)
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <AnimatePresence>
        {showManual && <ManualEntryModal onClose={() => setShowManual(false)} onSave={addManualOrder}/>}
        {showEdit && editTarget && (
          <EditOrderModal order={editTarget} onClose={() => { setShowEdit(false); setEditTarget(null) }} onSave={handleEditSave}/>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
          <FiScissors className="text-white" size={18}/>
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Video Editing</h1>
          <p className="text-sm text-gray-500">Professional editing for every platform & budget</p>
        </div>
      </div>

      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-2xl p-1 mb-6">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              tab === t.id ? 'bg-white dark:bg-gray-700 text-violet-600 dark:text-violet-400 shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}>
            <t.icon size={14}/>
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:0.15}}>
          {tab === 'editor'    && <VideoEditorTab/>}
          {tab === 'packages'  && <PackagesTab onSelectPackage={handleSelectPackage}/>}
          {tab === 'request'   && <RequestTab form={form} sf={sf} onSubmit={submitRequest} submitting={submitting}/>}
          {tab === 'orders'    && (
            <OrdersTab
              orders={orders}
              expanded={expanded}
              setExpanded={setExpanded}
              onUpdateStatus={updateStatus}
              onDelete={deleteOrder}
              onNewRequest={() => setTab('request')}
              onManualEntry={() => setShowManual(true)}
              onEdit={openEdit}
            />
          )}
          {tab === 'portfolio' && <PortfolioTab onNewRequest={() => setTab('request')}/>}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
