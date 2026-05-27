import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  FiArrowLeft, FiArrowRight, FiUpload, FiImage, FiFilm,
  FiMapPin, FiMusic, FiX, FiCheck, FiEye, FiZap,
  FiTrendingUp, FiDollarSign, FiCheckCircle,
  FiAlertCircle, FiRefreshCw, FiSend, FiAtSign
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import { PLATFORMS } from '../data/socialPlatforms'
import { useSocialAccounts } from '../hooks/useSocialAccounts'
import { storageGet, storageSet, generateId, STORAGE_KEYS } from '../utils/helpers'
import { scoreCaption } from '../utils/aiEngine'

/* ─── Steps ─── */
const STEPS = [
  { n:1, id:'create',   label:'Create'    },
  { n:2, id:'optimize', label:'AI Optimize'},
  { n:3, id:'preview',  label:'Preview'   },
  { n:4, id:'boost',    label:'Boost'     },
  { n:5, id:'live',     label:'Live 🚀'   },
]

/* ─── Caption quality score widget ─── */
const SCORE_COLORS = {
  green:  { bar: 'bg-green-400',  text: 'text-green-400',  bg: 'bg-green-400/10' },
  blue:   { bar: 'bg-blue-400',   text: 'text-blue-400',   bg: 'bg-blue-400/10'  },
  yellow: { bar: 'bg-yellow-400', text: 'text-yellow-400', bg: 'bg-yellow-400/10' },
  red:    { bar: 'bg-red-400',    text: 'text-red-400',    bg: 'bg-red-400/10'   },
  gray:   { bar: 'bg-gray-400',   text: 'text-gray-400',   bg: 'bg-gray-400/10'  },
}
function CaptionScore({ caption }) {
  const { score, label, color, tips } = scoreCaption(caption)
  if (!caption.trim()) return null
  const cls = SCORE_COLORS[color] || SCORE_COLORS.gray
  return (
    <div className={`mt-2 rounded-xl p-2.5 ${cls.bg} border border-white/5`}>
      <div className="flex items-center gap-2 mb-1.5">
        <div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            transition={{ duration: 0.5 }}
            className={`h-full rounded-full ${cls.bar}`}
          />
        </div>
        <span className={`text-xs font-bold shrink-0 ${cls.text}`}>{label} ({score})</span>
      </div>
      {tips.length > 0 && (
        <p className="text-xs text-gray-500 dark:text-gray-400">{tips[0]}</p>
      )}
    </div>
  )
}

/* ─── Content type detection ─── */
function detectType(text) {
  const t = (text||'').toLowerCase()
  if (/food|eat|cook|recipe|meal|restaurant|cafe|pizza|burger|delicious|tasty|yummy|chef|dish|cuisine|lunch|dinner|breakfast/.test(t)) return 'food'
  if (/travel|trip|tour|vacation|beach|mountain|explore|adventure|journey|destination|wanderlust|holiday|flight|hotel/.test(t)) return 'travel'
  if (/fitness|gym|workout|yoga|run|sport|health|train|exercise|muscle|gains|diet|cardio|weights/.test(t)) return 'fitness'
  if (/fashion|outfit|dress|style|ootd|wear|look|clothes|aesthetic|vibe|model/.test(t)) return 'fashion'
  if (/tech|phone|laptop|gadget|app|code|developer|software|computer|review|unboxing|setup|digital/.test(t)) return 'tech'
  if (/music|song|beat|concert|guitar|sing|rap|album|track|melody|rhythm|studio|producer|artist/.test(t)) return 'music'
  if (/game|gaming|stream|fortnite|minecraft|console|play|esports|gamer|fps/.test(t)) return 'gaming'
  if (/nature|forest|sky|cloud|flower|plant|animal|wildlife|bird|tree|garden|sunset|sunrise|landscape|ocean/.test(t)) return 'nature'
  return 'lifestyle'
}
function Cap(w) { return w.charAt(0).toUpperCase()+w.slice(1) }

/* ─── Hashtag pools by content type (30 per category) ─── */
const TYPE_TAGS = {
  food:      ['#FoodLovers','#Foodie','#FoodPhotography','#InstaFood','#FoodBlogger','#Delicious','#Yummy','#HomeCooking','#ChefLife','#RecipeOfTheDay','#FoodInspiration','#EatLocal','#FoodCommunity','#FoodArt','#HealthyEating','#FoodOfInstagram','#Foodstagram','#TastyFood','#GoodEats','#MealPrep','#CookingLife','#FoodHeaven','#FoodObsessed','#MustEat','#FoodGoals','#CookingTime','#FoodPorn','#FlavourPacked','#FoodAddict','#FoodNation'],
  travel:    ['#Travel','#Wanderlust','#TravelPhotography','#Adventure','#Explore','#TravelBlogger','#TravelLife','#Tourism','#TravelGram','#InstaTravel','#Backpacker','#NatureLovers','#TravelInspiration','#WorldTravel','#DiscoverEarth','#TravelAddict','#GoPlaces','#Traveler','#TravelStoke','#ExploreMore','#SeeTheWorld','#TravelVibes','#PassportStamps','#TravelTheWorld','#WanderlustLife','#GetOutside','#TravelDiaries','#TravelGoals','#AdventureTime','#TravelIsLife'],
  fitness:   ['#Fitness','#GymLife','#Workout','#FitLife','#HealthyLifestyle','#FitnessMotivation','#Training','#GymMotivation','#FitnessGoals','#Health','#ActiveLife','#FitFam','#Gains','#WorkoutRoutine','#BodyTransformation','#StrongNotSkinny','#SweatSesh','#NoPainNoGain','#FitnessFreak','#HealthyLiving','#GetFit','#FitnessJourney','#GymRat','#FitInspiration','#PhysicalFitness','#TrainHard','#BeastMode','#GymTime','#HealthFirst','#FitGoals'],
  fashion:   ['#Fashion','#OOTD','#Style','#FashionBlogger','#Outfit','#FashionPhotography','#StreetStyle','#FashionInspo','#Trendy','#Aesthetic','#FashionLovers','#StyleInspo','#WhatIWore','#FashionDaily','#Fashionista','#OutfitOfTheDay','#FashionKilla','#StyleFile','#StreetwearDaily','#DailyLook','#FashionGram','#CasualStyle','#FashionVibes','#StyleGoals','#FashionPost','#StyleDiary','#OutfitPost','#LookBook','#FashionIcon','#TrendAlert'],
  tech:      ['#Technology','#Tech','#TechLovers','#Innovation','#Gadgets','#TechReview','#TechCommunity','#Software','#Developer','#Coding','#TechNews','#Digital','#Programming','#TechLife','#Startup','#AI','#FutureTech','#TechWorld','#DevLife','#CodeLife','#TechGeek','#DigitalLife','#TechBlogger','#TechTips','#SmartTech','#TechSetup','#TechDaily','#LatestTech','#TechPhotography','#Programmer'],
  music:     ['#Music','#MusicLovers','#NewMusic','#Musician','#MusicIsLife','#MusicBlogger','#IndieMusic','#MusicVideo','#MusicProducer','#Song','#Concert','#LiveMusic','#MusicCommunity','#MusicVibes','#MusicLife','#HipHop','#RnB','#Pop','#BeatMaker','#MusicArtist','#MusicGram','#MusicNerd','#MusicDaily','#SongWriter','#MusicMood','#PlayList','#MusicWorld','#Spotify','#Underground','#MusicScene'],
  gaming:    ['#Gaming','#Gamer','#GamersOfInstagram','#VideoGames','#GamingCommunity','#GameLife','#Streamer','#GamingSetup','#PCGaming','#Console','#GamingLife','#GameDay','#Esports','#GamingMemes','#GameNight','#GamersUnite','#RetroGaming','#GamingContent','#Level','#GameOn','#PowerGamer','#GamingPC','#GamingPhotography','#GamingIsLife','#TwitchStreamer','#YouTubeGaming','#FPS','#RPG','#GamingBoy','#GamingGirl'],
  nature:    ['#Nature','#NaturePhotography','#NatureLovers','#Wildlife','#Outdoors','#NatureBeauty','#EarthPix','#NaturalLight','#Landscape','#Photography','#GreenLife','#Sunset','#NatureVibes','#EcoFriendly','#Biodiversity','#NaturalWorld','#NatureCaptures','#WildNature','#NatureScenes','#NatureGram','#EcoLife','#NatureAdventure','#NatureWalk','#NatureHeals','#BeautifulEarth','#NaturePics','#NatureInspired','#NaturePhotographer','#NatureShots','#Earthday'],
  lifestyle: ['#Lifestyle','#LifestyleBlogger','#DailyLife','#LifestylePhotography','#Motivation','#Inspiration','#PositiveVibes','#MindfulLiving','#GoodVibes','#LifeIsGood','#Daily','#InspireDaily','#WellBeing','#ContentCreator','#CreateContent','#LifeStyle','#Influencer','#BloggerLife','#DailyInspiration','#LifestyleGoals','#LivingMyBestLife','#HappyLife','#MindfulLife','#DailyMotivation','#LifestyleDesign','#LifestylePost','#LifestyleVibes','#Blessed','#GratefulHeart','#InstaGood'],
}
function pickTags(type, n=25) {
  const pool = TYPE_TAGS[type] || TYPE_TAGS.lifestyle
  return [...pool].sort(()=>0.5-Math.random()).slice(0,n)
}

/* ─── Auto-caption templates per content type ─── */
const AUTO_CAPTIONS = {
  food: [
    "This dish is absolutely incredible! 😍 Made with love and the freshest ingredients. Food that hits different every single time. You have to try this!",
    "Good food = good mood! 🍽️ This one has been on my mind all week and it did NOT disappoint. Every bite is pure perfection.",
    "They say food is the way to the heart, and I completely agree! 🤌 Look at this masterpiece — the flavors are absolutely unreal.",
  ],
  travel: [
    "Not all who wander are lost — some of us are just finding the best views! 🌍✈️ Every trip changes you a little. This place has my whole heart.",
    "The world is too beautiful to stay in one place. 🌅 This moment right here? Absolutely priceless. No filter needed — reality is better.",
    "Adventure awaits and I am READY! 🏔️ There's nothing like the feeling of discovering somewhere new. Adding this to my permanent memory.",
  ],
  fitness: [
    "No days off when you're building your best self! 💪 Progress over perfection, every single day. The journey IS the destination.",
    "The only bad workout is the one you didn't do. 🔥 Show up, put in the work, and results will follow. Consistency is everything.",
    "Your body can do it. It's your mind you have to convince. 🏋️ Pushing limits daily and loving every second of the grind.",
  ],
  fashion: [
    "Outfit check! ✨ Because feeling good in what you wear changes your whole energy for the day. This look? It's giving EVERYTHING.",
    "Style is a way of saying who you are without having to speak. 👗 This look is speaking VOLUMES today. You feel it too, right?",
    "OOTD vibes only! 🔥 Dressing up is self-care and I'm fully here for it. Life is too short for boring outfits.",
  ],
  tech: [
    "Tech that actually makes your life better! 💻 This setup has completely changed my workflow. Productivity through the roof!",
    "The future is already here and it's incredible! 🚀 Tested this out so you know exactly what to expect — honest thoughts below.",
    "Unboxing vibes! 📦 First impressions, honest thoughts, and everything you need to know before you buy.",
  ],
  music: [
    "Music is the language the soul speaks when words aren't enough. 🎵 This one hits different. Turn up the volume and feel it.",
    "Can't stop listening to this! 🎶 Some songs just find you at exactly the right moment. Pure emotions in 3 minutes.",
    "Pure vibes, pure energy! 🎸 Music has this incredible power to change your entire mood. This track is everything right now.",
  ],
  gaming: [
    "Game on! 🎮 Another day, another victory. The grind never stops and neither do I. Let's go!",
    "This moment right here is why I game. 🕹️ Nothing beats that feeling of pure skill paying off after all the practice.",
    "Level up! ⬆️ Every session is a chance to get better and today was a GREAT session. The progress is real.",
  ],
  nature: [
    "Nature has this magical way of putting everything into perspective. 🌿 Take a breath and look up. We are so lucky to be alive.",
    "The earth is so beautiful if you just take the time to notice. 🌸 Pure peace in this moment. No phone, no stress — just this.",
    "This view is proof that the best things in life really are free! 🌅 Grateful for moments like these that remind me what matters.",
  ],
  lifestyle: [
    "Living life one beautiful moment at a time! ✨ Every day is a new opportunity to create something amazing. Make it count.",
    "This is what living looks like! 🙌 Grateful for every experience, big and small. Life is happening right now — be present.",
    "Just a reminder that life is happening right now. 💫 Make it count, make memories, and share what brings you joy.",
  ],
}
function getAutoCaption(type) {
  const pool = AUTO_CAPTIONS[type] || AUTO_CAPTIONS.lifestyle
  return pool[Math.floor(Math.random()*pool.length)]
}

/* ─── Parse "Song · Artist" field ─── */
function parseMusicField(music) {
  if (!music) return { song:'', artist:'', hashtags:[] }
  const parts = music.split(/\s*[·\-–|]\s*/)
  const song   = parts[0]?.trim() || ''
  const artist = parts[1]?.trim() || ''
  const toHash = s => '#' + s.replace(/\s+/g,'').replace(/[^a-zA-Z0-9]/g,'')
  const hashtags = [song, artist].filter(Boolean).map(toHash).filter(h=>h.length>1)
  return { song, artist, hashtags }
}

/* ─── Build "Connect With Me" block from connected accounts ─── */
function buildSocialLinks(accounts) {
  const MAP = {
    youtube:   '📺 YouTube',
    instagram: '📸 Instagram',
    facebook:  '📘 Facebook',
    twitter:   '🐦 Twitter / X',
    telegram:  '✈️ Telegram',
    whatsapp:  '💬 WhatsApp',
    linkedin:  '💼 LinkedIn',
    reddit:    '🔴 Reddit',
  }
  const lines = Object.entries(accounts).filter(([,v])=>v).map(([k,v])=>`   ${MAP[k]||k}: ${v}`)
  return lines.length ? lines.join('\n') : ''
}

/* ─── Extract handle hashtags from connected account URLs / @handles ─── */
function getHandleHashtags(accounts) {
  const tags = Object.values(accounts).filter(Boolean).flatMap(v => {
    const m = v.match(/@([\w]+)/) || v.match(/\.com\/([\w]+)/)
    return (m?.[1] && m[1].length > 1) ? ['#' + m[1]] : []
  })
  return [...new Set(tags)]
}

/* ─── AI content generator ─── */
function generateContent(pid, { caption, tags, location, music, contentType, accounts={} }) {
  const type = contentType || detectType(caption)
  const tagStr = tags.map(t=>`@${t}`).join(' ')
  const locLine = location ? `📍 ${location}` : ''
  const yr = new Date().getFullYear()
  const words = caption.replace(/[^\w\s]/g,' ').split(/\s+/).filter(w=>w.length>3)
  const topW = words.slice(0,4).map(Cap)
  const { song, artist, hashtags: songTags } = parseMusicField(music)
  const socialLinks = buildSocialLinks(accounts)
  const handleTags  = getHandleHashtags(accounts)

  const YT_TITLES = {
    food:      [`I Tried This ${topW[0]||'Amazing'} Recipe Every Day for a Week 🍽️`, `The Secret ${topW[0]||'Food'} Hack That Changed Everything!`, `This ${topW[0]||'Dish'} Is Going Viral Right Now (I Tried It!)`],
    travel:    [`I Spent 7 Days in ${location||topW[0]||'Paradise'} | Honest Travel Vlog 🌍`, `This ${location||topW[0]||'Hidden'} Destination Will Blow Your Mind!`, `The TRUTH About ${location||topW[0]||'This Place'} That Nobody Tells You`],
    fitness:   [`I Did This ${topW[0]||'Workout'} Every Day for 30 Days | Real Results 💪`, `The ${topW[0]||'Fitness'} Routine That Actually Works (No BS Guide)`, `How I Transformed My Body with This ${topW[0]||'Training'} Method`],
    fashion:   [`I Wore Only This Style for 7 Days | Fashion Challenge 👗`, `Building the Perfect Wardrobe on a Budget | ${topW.slice(0,2).join(' ')||'Style Guide'}`, `The Fashion Trend That Completely Changed My ${topW[0]||'Style'}`],
    tech:      [`I Tested EVERY ${topW[0]||'Tech'} Tool So You Don't Have To 💻`, `This ${topW[0]||'Tech'} Setup Changed My Productivity Forever`, `Honest ${topW[0]||'Tech'} Review | The Good, Bad & Ugly Truth`],
    music:     [song ? song + (artist ? ' — ' + artist : '') + ' | Official Music Video 🎵' : 'New Music Video | Full Behind The Scenes 🎵', song ? song + ' | Official Audio 🎶 | ' + yr : 'This New Track Will Change How You Hear Music', song ? song + (artist ? ' ft. ' + artist : '') + ' | Official Video' + (location ? ' | ' + location : '') : 'Making A Beat From Scratch | Full Studio Session 🎵'],
    gaming:    [`I Played for 100 Hours | Everything I Learned About ${topW[0]||'This Game'} 🎮`, `The Strategy That Made Me #1 Ranked | ${topW.slice(0,2).join(' ')||'Gaming'} Guide`, `Is ${topW[0]||'This Game'} Worth It in ${yr}? Brutally Honest Review`],
    nature:    [`This ${location||topW[0]||'Hidden'} Natural Wonder Left Me Speechless 🌿`, `I Photographed ${location||'Nature'} Every Day for 30 Days | Results`, `The Wildlife Encounter That Changed My Perspective Forever`],
    lifestyle: [`I Changed One Daily Habit and It Transformed My Life ✨`, `The Morning Routine That Gave Me 4 Extra Productive Hours | ${yr}`, `My Honest Day in the Life | ${topW.slice(0,2).join(' ')||'Nothing'} | Unfiltered`],
  }

  if (pid==='youtube') {
    const templates = YT_TITLES[type] || YT_TITLES.lifestyle
    const title = templates[Math.floor(Math.random()*templates.length)].slice(0,70)
    const ytTags = [...pickTags(type,10), ...songTags, ...handleTags]
    const songSection = music
      ? '\n🎵 MUSIC IN THIS VIDEO:\n' +
        '   🎶 Song: ' + (song || music) + '\n' +
        (artist ? '   🎤 Artist: ' + artist + '\n' : '') +
        '   🎧 Stream now:\n' +
        '      → Spotify: https://open.spotify.com/search/' + encodeURIComponent(music) + '\n' +
        '      → YouTube Music: https://music.youtube.com/search?q=' + encodeURIComponent(music) + '\n' +
        '      → Apple Music: https://music.apple.com/search?term=' + encodeURIComponent(music) + '\n'
      : ''
    const connectSection = socialLinks
      ? '\n━━━━━━━━━━━━━━━━━━━━━━━━━━━\n🔗 CONNECT WITH ME:\n' + socialLinks + '\n━━━━━━━━━━━━━━━━━━━━━━━━━━━'
      : ''
    const tagPeople = tags.length ? '\n👥 Featuring:\n' + tags.map(t => '   @' + t).join('\n') : ''
    const desc = caption + '\n\n' +
      (locLine ? locLine + '\n' : '') +
      songSection +
      '\n━━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
      '🔔 SUBSCRIBE & HIT THE BELL — Never miss a video!\n' +
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n' +
      '📌 CHAPTERS:\n00:00 — Intro\n01:30 — Main Content\n05:00 — Key Takeaways\n08:00 — Outro\n\n' +
      '💬 COMMENT — What do you think?\n' +
      '👍 LIKE if this helped or inspired you!\n' +
      '📤 SHARE with someone who needs to hear this!\n' +
      tagPeople +
      connectSection + '\n\n' +
      '🏷️ TAGS:\n' + ytTags.join(' ') + ' #YouTube #' + yr + ' #Trending #Viral'
    return { title, description:desc, hashtags:[...ytTags.slice(0,8), ...songTags, ...handleTags] }
  }

  if (pid==='instagram') {
    const HOOKS = {
      food:      ["Okay, this one hits different. 🍽️","I cannot stop thinking about this. 😍","Food that makes you forget everything else? This is it. 🤌"],
      travel:    ["Some places stay with you forever. 🌍","This view? Absolutely no filter needed. 🌅","Not all who wander are lost — some find THIS. ✈️"],
      fitness:   ["Every rep gets you closer to the goal. 💪","Your future self will thank you for this session. 🔥","Tired? Good. That means you're working. 🏋️"],
      fashion:   ["Look good, feel unstoppable. 👗","The outfit? Speaking entirely for itself. ✨","Wearing my confidence out loud today. 🔥"],
      tech:      ["Tech that actually changes your daily life. 💻","I tested it so you can make an informed decision. 🚀","Upgrade season is officially here. ⚡"],
      music:     ["When words aren't enough, music speaks. 🎵","This sound? Pure soul, no skips. 🎶","Can't stop playing this one on repeat. 🎸"],
      gaming:    ["Game mode: permanently ON. 🎮","Another day, another victory secured. 🕹️","Level up — the grind is real and it's working. ⬆️"],
      nature:    ["Nature never fails to take my breath away. 🌿","This view is proof: slow down and actually look up. 🌅","The earth is so beautiful when you pay attention. 🌸"],
      lifestyle: ["Living every day with intention. ✨","Every single moment counts. 💫","This is what choosing yourself actually looks like. 🙌"],
    }
    const hookPool = HOOKS[type] || HOOKS.lifestyle
    const hook = hookPool[Math.floor(Math.random()*hookPool.length)]
    const igTags = [...pickTags(type,20), ...songTags, ...handleTags, '#instagood','#explore','#viral','#reels','#fyp']
    const ytLink = accounts.youtube ? '\n📺 New video out on YouTube: ' + accounts.youtube : ''
    const igSongLine = music ? '\n🎵 ' + (song || music) + (artist ? ' — ' + artist : '') : ''
    const igTagPeople = tags.length ? '\n👥 ' + tags.map(t => '@' + t).join(' ') : ''
    const desc = hook + '\n\n' + caption + '\n\n' +
      (tagStr ? tagStr + '\n' : '') +
      (locLine ? locLine + '\n' : '') +
      (igSongLine ? igSongLine + '\n' : '') +
      igTagPeople +
      '\n\n💬 Drop your thoughts in the comments!\n❤️ Double tap if this made your day!\n📤 Share with someone who needs to hear this!' +
      (ytLink ? ytLink + '\n' : '') +
      '\n.\n.\n.\n' + igTags.join(' ')
    return { title:'', description:desc, hashtags:igTags.slice(0,12) }
  }

  if (pid==='twitter') {
    const TWIT_HOOKS = {
      food:      [`This ${type} just changed my whole day 🍽️ ${locLine}`,`Hot take: ${caption.slice(0,130)} 🔥`,`I cannot stop thinking about this. Someone come get me. 😍`],
      travel:    [`PSA: ${location||'This destination'} is absolutely incredible and criminally underrated 🌍`,`${location||'Here'} just earned a permanent spot on my bucket list ✈️`,`Thread incoming on why you NEED to visit ${location||'this place'} 👇`],
      fitness:   [`Progress update: ${caption.slice(0,150)} 💪`,`Unpopular fitness opinion: consistency > motivation every single time 🔥`,`No shortcuts. No excuses. Just results. Here's mine: ${caption.slice(0,120)}`],
      fashion:   [`OOTD check — ${caption.slice(0,170)} ✨`,`Style tip nobody tells you: ${caption.slice(0,150)} 👗`,`The outfit is speaking for itself today 🔥 ${locLine}`],
      tech:      [`Hot take on ${topW[0]||'this'}: ${caption.slice(0,150)} 💻`,`Just tested ${topW[0]||'this'} properly and here's my honest take: ${caption.slice(0,120)} 🚀`,`${topW[0]||'Tech'} update everyone needs to know about — ${caption.slice(0,150)}`],
      music:     [song ? `NEW DROP: ${song}${artist?' — '+artist:''} 🎵 Stream it now ↓` : `New music just dropped and it SLAPS 🎵`, song ? `${song} is LIVE 🎶 This one hits different — turn it up 🔊` : `This new track is hitting different. Go stream it 🎶`, song ? `${song}${artist?' by '+artist:''} out now. Don't sleep on this one 🎵` : `New music out now — go listen immediately 🎶`],
      default:   [`${caption.slice(0,210)}`,`Hot take: ${caption.slice(0,170)} 🔥`,`This just in and I had to share: ${caption.slice(0,170)} 👀`],
    }
    const pool = TWIT_HOOKS[type] || TWIT_HOOKS.default
    const body = pool[Math.floor(Math.random()*pool.length)]
    const tTags = [...pickTags(type,2), ...songTags.slice(0,2), ...handleTags.slice(0,1)]
    const tweet = (body + '\n\n' + (tagStr ? tagStr + ' ' : '') + tTags.slice(0,4).join(' ') + ' #viral').slice(0,280)
    return { title:'', description:tweet, hashtags:tTags }
  }

  if (pid==='facebook') {
    const FB_OPENERS = {
      food:      ['Friends, I genuinely have to share this with you.','You have GOT to try this — seriously, no exaggeration.','I made this today and wow, just WOW. Had to post immediately.'],
      travel:    [`Just got back from ${location||'an incredible trip'} and I have so many thoughts I need to share.`,`Okay, ${location||'this place'} just made my entire year. I am not dramatic.`,'Travel update: this one is for the memory books.'],
      fitness:   ['Real fitness update from your accountability partner:','Honest talk about the fitness journey — no filter today:','Just crushed today\'s session and I\'m buzzing with energy right now!'],
      tech:      ['Friends, this tech is genuinely changing my life and I had to share.','Okay hear me out — this is worth every single penny.','Tech update that I had to share with this community immediately:'],
      default:   ['I need to share something with you all today.','Real talk — this made my entire day so much better:','Something I\'ve been wanting to share with this community for a while:'],
    }
    const opener = (FB_OPENERS[type]||FB_OPENERS.default)[Math.floor(Math.random()*3)]
    const fbTags = [...pickTags(type,5), ...songTags, ...handleTags]
    const fbSongLine = music ? '\n🎵 ' + (song || music) + (artist ? ' — ' + artist : '') : ''
    const fbTagPeople = tags.length ? '\n👥 Featuring: ' + tags.map(t => '@' + t).join(', ') : ''
    const fbLinks = socialLinks ? '\n🔗 Find me on all platforms:\n' + socialLinks + '\n' : ''
    const desc = opener + '\n\n' + caption + '\n\n' +
      (tagStr ? tagStr + '\n' : '') +
      (locLine ? locLine + '\n' : '') +
      (fbSongLine ? fbSongLine + '\n' : '') +
      fbTagPeople +
      '\n\n👉 What do YOU think? Drop a comment — I read every single one!\n❤️ Like if it resonated with you!\n📤 Tag a friend who needs to see this!\n' +
      fbLinks + '\n' + fbTags.join(' ')
    return { title:`${topW.slice(0,3).join(' ')||'New Post'}${location?' | '+location:''}`, description:desc, hashtags:fbTags }
  }

  if (pid==='linkedin') {
    const LI_HOOKS = {
      food:      ['The best meals teach you something profound about life and connection.','Excellence in craft — whether cooking or business — looks remarkably the same.','There\'s a reason food brings people together across every culture on earth.'],
      travel:    ['Travel doesn\'t just broaden your mind — it fundamentally rewires it.','Every journey teaches you something impossible to learn while staying still.','The world\'s best insights often come from stepping outside your comfort zone.'],
      fitness:   ['The discipline you build in the gym consistently shows up everywhere else in life.','Consistency beats talent when talent isn\'t consistent. I see this proven daily.','Your biggest competition is always the version of you from yesterday. Full stop.'],
      tech:      ['Technology is only as powerful as the thinking of the person behind it.','The tools have changed dramatically over the years. The core fundamentals haven\'t.','True innovation isn\'t about new technology — it\'s about applying new thinking to real problems.'],
      lifestyle: ['Here\'s something I\'ve been reflecting on that shifted how I approach my work.','A lesson that keeps proving itself true regardless of the context or situation:','Real talk from someone who\'s still figuring this out, one step at a time:'],
      default:   ['Here\'s something I\'ve been reflecting on lately that I wanted to share.','A lesson that keeps proving itself true no matter the situation:','Real perspective from someone who\'s still learning every single day:'],
    }
    const hook = (LI_HOOKS[type]||LI_HOOKS.default)[Math.floor(Math.random()*3)]
    const liTags = [...pickTags(type,5),'#PersonalGrowth','#Mindset','#ProfessionalDevelopment']
    const desc = `${hook}\n\n${caption}\n\n${locLine ? locLine+'\n\n' : ''}Key takeaways from this:\n→ Consistency creates extraordinary, compounding results\n→ Show up and do the work even when motivation isn't there\n→ Progress will always beat waiting for the perfect moment\n\n${tagStr ? tagStr+'\n\n' : ''}What's your perspective on this? I'd genuinely love to hear your thoughts in the comments 👇\n\n${liTags.join(' ')}`
    return { title:`${topW.slice(0,3).join(' ')||'New Insight'}${location?' | '+location:''}`, description:desc, hashtags:liTags }
  }

  if (pid==='telegram') {
    const title = `🔥 ${topW.slice(0,3).join(' ')||'Must See'}${location?' — '+location:''}`
    const tgTags = [...pickTags(type,6), ...songTags]
    const tgSong = music ? `\n🎵 ${song||music}${artist?' — '+artist:''}` : ''
    const tgLinks = socialLinks ? `\n🔗 Follow:\n${socialLinks}\n` : ''
    const desc = `${title}\n\n${caption}\n\n${locLine ? locLine+'\n' : ''}${tgSong ? tgSong+'\n' : ''}${tagStr ? tagStr+'\n' : ''}${tgLinks}\n${tgTags.join(' ')}\n\n📲 Forward to your channels & groups!`
    return { title, description:desc, hashtags:tgTags }
  }

  if (pid==='whatsapp') {
    const title = `🔥 *${topW.slice(0,3).join(' ')||'Must See'}*${location?' 📍 '+location:''}`
    const waSong = music ? `\n🎵 ${song||music}${artist?' — '+artist:''}` : ''
    const waLinks = accounts.youtube||accounts.instagram ? `\n\n🔗 Follow me:\n${socialLinks}` : ''
    const desc = `${title}\n\n${caption}\n\n${tagStr ? tagStr+'\n' : ''}${waSong ? waSong+'\n' : ''}${waLinks}\n\n👆 Forward this to your groups!\n💬 Reply with your thoughts!`
    return { title, description:desc, hashtags:[] }
  }

  if (pid==='reddit') {
    const REDDIT_TITLES = {
      food:      [`[Homemade] ${topW.slice(0,3).join(' ')||'My dish'} — Recipe details in comments!`,`Made this today and it came out amazing — what do you all think?`,`Is this the best ${type} execution I've pulled off? I think so.`],
      travel:    [`Just visited ${location||topW[0]||'this incredible place'} — AMA about the experience!`,`Travel insight that genuinely blew my mind: ${caption.slice(0,80)}`,`Important PSA for anyone planning to visit ${location||topW[0]||'this destination'} in ${yr}`],
      gaming:    [`[Discussion] ${topW.slice(0,3).join(' ')||'Gaming thoughts'} — Is it just me or does everyone feel this?`,`Just hit a major milestone — here's what actually made the difference`,`${topW[0]||'This game'} honest review after ${Math.floor(Math.random()*50)+10} hours | Is it worth it?`],
      default:   [`${topW.slice(0,4).join(' ')||'My thoughts'} — honest experience and perspective`,`Am I the only one who thinks ${caption.slice(0,100).toLowerCase()}?`,`${topW.slice(0,3).join(' ')||'Deep dive'} — a thorough breakdown (${yr})`],
    }
    const pool = REDDIT_TITLES[type]||REDDIT_TITLES.default
    const title = pool[Math.floor(Math.random()*pool.length)].slice(0,120)
    const desc = `${caption}\n\n${locLine ? locLine+'\n\n' : ''}${tagStr ? 'Featuring: '+tagStr+'\n\n' : ''}What does everyone think? I'd genuinely love to hear different perspectives in the comments below!`
    return { title, description:desc, hashtags:pickTags(type,5) }
  }

  return { title:caption.slice(0,60), description:caption, hashtags:pickTags(type,5) }
}

/* ─── Platform Previews ─── */
function PlatformPreview({ pid, postData, content, account }) {
  const p = PLATFORMS.find(x=>x.id===pid)
  const media = postData.media
  const initial = (account||'Y')[0].toUpperCase()

  if (pid==='youtube') return (
    <div className="bg-[#0f0f0f] rounded-2xl overflow-hidden max-w-sm mx-auto">
      <div className="bg-gray-800 aspect-video flex items-center justify-center relative">
        {media?.preview ? <img src={media.preview} className="w-full h-full object-cover"/> :
          <div className="text-center"><FiFilm size={36} className="text-gray-600 mx-auto mb-2"/><p className="text-xs text-gray-500">Video thumbnail</p></div>}
        <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded font-mono">0:00</div>
      </div>
      <div className="p-4 flex gap-3">
        <div className="w-9 h-9 rounded-full bg-red-500 flex items-center justify-center text-white font-bold text-sm shrink-0">{initial}</div>
        <div>
          <p className="text-sm font-bold text-white leading-snug">{content.title||'Your video title here'}</p>
          <p className="text-xs text-gray-400 mt-1">{account||'YourChannel'} · 0 views · Just now</p>
          <p className="text-xs text-gray-500 mt-1 line-clamp-2">{content.description?.slice(0,100)}...</p>
        </div>
      </div>
    </div>
  )

  if (pid==='instagram') return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden max-w-sm mx-auto">
      <div className="flex items-center gap-3 p-3">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-500 via-red-500 to-yellow-400 flex items-center justify-center text-white text-xs font-bold">{initial}</div>
        <div>
          <p className="text-sm font-bold text-gray-900 dark:text-white">{account||'yourhandle'}</p>
          {postData.location && <p className="text-xs text-gray-400">📍 {postData.location}</p>}
        </div>
        <span className="ml-auto text-gray-400">···</span>
      </div>
      <div className="bg-gray-100 dark:bg-gray-800 aspect-square flex items-center justify-center">
        {media?.preview ? <img src={media.preview} className="w-full h-full object-cover"/> :
          <FiImage size={48} className="text-gray-300"/>}
      </div>
      <div className="p-4">
        <div className="flex gap-4 mb-2 text-2xl">❤️ 💬 📤 <span className="ml-auto">🔖</span></div>
        <p className="text-sm font-bold text-gray-900 dark:text-white">1,234 likes</p>
        <p className="text-sm text-gray-700 dark:text-gray-300 mt-1 line-clamp-3">
          <span className="font-bold">{account||'yourhandle'}</span> {content.description?.slice(0,120)}
        </p>
        {postData.music && <p className="text-xs text-gray-400 mt-1">🎵 {postData.music}</p>}
      </div>
    </div>
  )

  if (pid==='twitter') return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 max-w-sm mx-auto">
      <div className="flex gap-3">
        <div className="w-10 h-10 rounded-full bg-sky-500 flex items-center justify-center text-white font-bold shrink-0">{initial}</div>
        <div className="flex-1">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <p className="text-sm font-bold text-gray-900 dark:text-white">{account?.replace('@','')||'YourName'}</p>
            <p className="text-xs text-gray-400">{account||'@yourhandle'} · now</p>
          </div>
          <p className="text-sm text-gray-800 dark:text-gray-200 mt-1">{content.description?.slice(0,280)}</p>
          {media?.preview && <img src={media.preview} className="w-full rounded-xl mt-3 max-h-40 object-cover"/>}
          <div className="flex gap-6 mt-3 text-gray-400 text-sm">
            <span>💬 0</span><span>🔁 0</span><span>❤️ 0</span><span>📊</span>
          </div>
        </div>
      </div>
    </div>
  )

  if (pid==='facebook') return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden max-w-sm mx-auto">
      <div className="flex items-center gap-3 p-4">
        <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">{initial}</div>
        <div>
          <p className="text-sm font-bold text-gray-900 dark:text-white">{account||'Your Page'}</p>
          <p className="text-xs text-gray-400">Just now · 🌐</p>
        </div>
        <span className="ml-auto text-gray-400">···</span>
      </div>
      <div className="px-4 pb-3">
        <p className="text-sm text-gray-800 dark:text-gray-200 line-clamp-4">{content.description?.slice(0,200)}</p>
        {postData.location && <p className="text-xs text-gray-500 mt-1">📍 {postData.location}</p>}
      </div>
      {media?.preview && <img src={media.preview} className="w-full max-h-48 object-cover"/>}
      <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-800 flex gap-4 text-sm text-gray-500">
        <button className="hover:text-blue-600">👍 Like</button>
        <button className="hover:text-blue-600">💬 Comment</button>
        <button className="hover:text-blue-600">↗️ Share</button>
      </div>
    </div>
  )

  return (
    <div className={`${p?.bgColor} ${p?.borderColor} border rounded-2xl p-5 max-w-sm mx-auto`}>
      <div className="flex items-center gap-2 mb-3">
        <div className={`w-8 h-8 rounded-full ${p?.colorClass} flex items-center justify-center`}>
          {p && <p.Icon size={14} className="text-white"/>}
        </div>
        <p className={`text-sm font-bold ${p?.textColor}`}>{p?.name}</p>
        <p className="text-xs text-gray-400 ml-auto">{account}</p>
      </div>
      {content.title && <p className="text-sm font-bold text-gray-900 dark:text-white mb-2">{content.title}</p>}
      <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap line-clamp-8">{content.description?.slice(0,350)}</p>
      {media?.preview && <img src={media.preview} className="w-full rounded-xl mt-3 max-h-40 object-cover"/>}
    </div>
  )
}

/* ─── Simulated analytics (demo — replace with real API data) ─── */
function simulateMetric(base, mult=1) { return Math.floor((Math.random()*base + base*0.3)*mult) }
function generateAnalytics(boost) {
  const v=simulateMetric(200), l=simulateMetric(40), c=simulateMetric(12), s=simulateMetric(25)
  const om=boost.organic?3.5:1, pm=boost.paid?boost.budget*boost.duration*0.9:0
  return {
    views:v, likes:l, comments:c, shares:s,
    organic:{ views:v, reach:v*2, impressions:v*3 },
    boosted:{ views:Math.floor(v*om), reach:Math.floor(v*om*2.5), impressions:Math.floor(v*om*4) },
    paid:{ views:Math.floor(pm*55), reach:Math.floor(pm*130), spent:boost.paid?boost.budget*boost.duration:0 },
  }
}

const CONTENT_CATEGORIES = [
  { id:'music',     label:'Music',     emoji:'🎵' },
  { id:'travel',    label:'Travel',    emoji:'✈️' },
  { id:'food',      label:'Food',      emoji:'🍽️' },
  { id:'fitness',   label:'Fitness',   emoji:'💪' },
  { id:'fashion',   label:'Fashion',   emoji:'👗' },
  { id:'tech',      label:'Tech',      emoji:'💻' },
  { id:'gaming',    label:'Gaming',    emoji:'🎮' },
  { id:'nature',    label:'Nature',    emoji:'🌿' },
  { id:'lifestyle', label:'Lifestyle', emoji:'✨' },
]

const EMPTY_POST  = { media:null, caption:'', location:'', music:'', tags:[], tagInput:'', selectedPlatforms:[], contentType:'' }
const EMPTY_BOOST = { organic:true, paid:false, budget:10, duration:7, schedule:'now', date:'', time:'10:00' }

/* ─── Main ─── */
export default function CreatePost() {
  const { accounts } = useSocialAccounts()
  const [step,   setStep]   = useState(0)
  const [post,   setPost]   = useState(EMPTY_POST)
  const [pcon,   setPcon]   = useState({})           // platform content
  const [prvPid, setPrvPid] = useState(null)
  const [boost,  setBoost]  = useState(EMPTY_BOOST)
  const [analytics, setAnalytics] = useState(null)
  const [generating, setGenerating] = useState(false)
  const fileRef = useRef()

  function sf(k,v)  { setPost(p=>({...p,[k]:v})) }
  function sb(k,v)  { setBoost(b=>({...b,[k]:v})) }
  function upc(pid,f,v) { setPcon(p=>({...p,[pid]:{...p[pid],[f]:v}})) }

  function handleFile(e) {
    const file = e.target.files[0]; if (!file) return
    const isImg = file.type.startsWith('image/')
    setPost(p => {
      const type = p.contentType || detectType(file.name)
      const autoCap = !p.caption.trim() ? getAutoCaption(type) : null
      if (autoCap) setTimeout(()=>toast.success('✨ Caption auto-generated! Edit it to personalize.'), 50)
      return { ...p, media:{ preview:null, name:file.name, type: isImg ? 'image' : 'video' }, ...(autoCap ? { caption:autoCap } : {}) }
    })
    if (isImg) {
      const r = new FileReader()
      r.onload  = ev => sf('media', { preview: ev.target.result, name: file.name, type: 'image' })
      r.onerror = ()  => toast.error('Could not read this image. Please try another file.')
      r.readAsDataURL(file)
    } else {
      toast.success(`Video selected: ${file.name}`)
    }
  }

  function addTag(e) {
    if ((e.key==='Enter'||e.key===',') && post.tagInput.trim()) {
      e.preventDefault()
      const t = post.tagInput.replace(/^@/,'').trim()
      if (t && !post.tags.includes(t)) sf('tags',[...post.tags,t])
      sf('tagInput','')
    }
  }

  function addTagFromButton() {
    const t = post.tagInput.replace(/^@/,'').trim()
    if (!t) { toast.error('Type a username first'); return }
    if (!post.tags.includes(t)) sf('tags',[...post.tags,t])
    sf('tagInput','')
  }

  async function goStep1() {
    if (!post.contentType) { toast.error('Please select a content category first'); return }
    if (!post.caption.trim()) { toast.error('Please write a caption'); return }
    if (!post.selectedPlatforms.length) { toast.error('Select at least one platform'); return }
    setGenerating(true)
    await new Promise(r=>setTimeout(r,1400))
    const content={}
    post.selectedPlatforms.forEach(pid=>{ content[pid]=generateContent(pid,{...post,accounts}) })
    setPcon(content); setPrvPid(post.selectedPlatforms[0])
    setGenerating(false); setStep(1)
  }

  function doSubmit() {
    const anal = generateAnalytics(boost)
    const saved = storageGet(STORAGE_KEYS.PUBLISHED_POSTS, [])
    storageSet(STORAGE_KEYS.PUBLISHED_POSTS, [{
      id: generateId(), ...post, platformContent:pcon, boost,
      publishedAt:new Date().toISOString(), analytics:anal
    }, ...saved])
    // open share URLs
    post.selectedPlatforms.forEach(pid=>{
      const p=PLATFORMS.find(x=>x.id===pid); if (!p?.shareUrl) return
      const c=pcon[pid]||{}; let u
      try {
        if (pid==='linkedin') u=p.shareUrl('https://example.com',c.title||'',c.description?.slice(0,256)||'')
        else if (pid==='reddit') u=p.shareUrl('https://example.com',c.title||post.caption.slice(0,120))
        else u=p.shareUrl('https://example.com',c.description?.slice(0,300)||post.caption)
        window.open(u,'_blank')
      } catch { /* share URL open failed — non-critical */ }
    })
    setAnalytics(anal); setStep(4)
    toast.success('Post is live! 🎉')
  }

  /* ── STEP 1: Create ── */
  function S1() {
    const conn = PLATFORMS.filter(p=>accounts[p.id])
    return (
      <div className="space-y-6">
        {/* Media */}
        <div>
          <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">📸 Photo / Video</label>
          {!post.media ? (
            <div onClick={()=>fileRef.current?.click()}
              className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl p-10 flex flex-col items-center gap-3 cursor-pointer hover:border-violet-400 hover:bg-violet-50/10 transition-all">
              <div className="w-14 h-14 rounded-2xl bg-violet-50 dark:bg-violet-900/20 flex items-center justify-center">
                <FiUpload size={24} className="text-violet-500"/>
              </div>
              <p className="text-sm font-bold text-gray-700 dark:text-gray-300">Click to upload photo or video</p>
              <p className="text-xs text-gray-400">JPG, PNG, GIF, MP4, MOV supported</p>
              <input ref={fileRef} type="file" accept="image/*,video/*" className="hidden" onChange={handleFile}/>
            </div>
          ) : (
            <div className="relative rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
              {post.media.preview
                ? <img src={post.media.preview} className="w-full max-h-72 object-cover"/>
                : <div className="bg-gray-800 px-5 py-8 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center"><FiFilm size={22} className="text-blue-400"/></div>
                    <div><p className="text-white font-bold">{post.media.name}</p><p className="text-gray-400 text-sm">Video selected ✅</p></div>
                  </div>}
              <button onClick={()=>sf('media',null)} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black transition-colors"><FiX size={13}/></button>
            </div>
          )}
        </div>

        {/* Content Category */}
        <div>
          <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">🎯 Content Category <span className="text-red-500">*</span></label>
          <div className="grid grid-cols-3 gap-2">
            {CONTENT_CATEGORIES.map(cat => {
              const sel = post.contentType === cat.id
              return (
                <button key={cat.id} type="button"
                  onClick={() => {
                    sf('contentType', cat.id)
                    if (!post.caption.trim()) {
                      sf('caption', getAutoCaption(cat.id))
                      toast.success(`✨ Caption generated for ${cat.label}!`)
                    }
                  }}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left transition-all ${
                    sel ? 'bg-violet-500 border-violet-500 text-white shadow-md shadow-violet-500/25'
                        : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-violet-300'
                  }`}>
                  <span className="text-base">{cat.emoji}</span>
                  <span className="text-xs font-bold">{cat.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Caption */}
        <div>
          <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">✍️ Caption <span className="text-red-500">*</span></label>
          <textarea value={post.caption} onChange={e=>sf('caption',e.target.value)} rows={4}
            placeholder="Write your caption... AI will optimize it for every platform."
            className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-violet-400 transition-colors resize-none"/>
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs text-gray-400">{post.caption.length} chars</span>
          </div>
          <CaptionScore caption={post.caption} />
        </div>

        {/* Location */}
        <div>
          <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">📍 Location</label>
          <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl px-4 py-3 focus-within:border-violet-400 transition-colors">
            <FiMapPin size={16} className="text-gray-400 shrink-0"/>
            <input value={post.location} onChange={e=>sf('location',e.target.value)} placeholder="Add location (e.g. Mumbai, India)" className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none"/>
          </div>
        </div>

        {/* Music */}
        <div>
          <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">🎵 Music / Song</label>
          <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl px-4 py-3 focus-within:border-violet-400 transition-colors">
            <FiMusic size={16} className="text-gray-400 shrink-0"/>
            <input value={post.music} onChange={e=>sf('music',e.target.value)} placeholder="e.g.  Blinding Lights · The Weeknd" className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none"/>
          </div>
        </div>

        {/* Tag people */}
        <div>
          <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">👥 Tag People</label>
          <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl px-4 py-3 focus-within:border-violet-400 transition-colors">
            <div className="flex flex-wrap gap-2 mb-2">
              {post.tags.map(t=>(
                <span key={t} className="flex items-center gap-1 px-2.5 py-1 bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 rounded-full text-xs font-semibold">
                  @{t}<button onClick={()=>sf('tags',post.tags.filter(x=>x!==t))}><FiX size={9}/></button>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <FiAtSign size={14} className="text-gray-400 shrink-0"/>
              <input value={post.tagInput} onChange={e=>sf('tagInput',e.target.value)} onKeyDown={addTag}
                placeholder="Type username and tap Add" className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none"/>
              <button type="button" onClick={addTagFromButton}
                className="shrink-0 px-3 py-1 bg-violet-500 hover:bg-violet-600 text-white text-xs font-bold rounded-lg transition-colors">
                Add
              </button>
            </div>
          </div>
        </div>

        {/* Platforms */}
        <div>
          <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">🌐 Post to Platforms <span className="text-red-500">*</span></label>
          {conn.length===0 ? (
            <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800 rounded-2xl p-4 flex items-center gap-3">
              <FiAlertCircle className="text-orange-500 shrink-0" size={18}/>
              <div>
                <p className="text-sm font-bold text-orange-800 dark:text-orange-300">No social accounts connected</p>
                <p className="text-xs text-orange-600 dark:text-orange-400 mb-2">Connect your platforms first.</p>
                <Link to="/social" className="text-xs font-bold text-violet-600 underline">→ Go to Social Media Accounts</Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {conn.map(p=>{
                const sel=post.selectedPlatforms.includes(p.id)
                return (
                  <button key={p.id} onClick={()=>sf('selectedPlatforms',sel?post.selectedPlatforms.filter(x=>x!==p.id):[...post.selectedPlatforms,p.id])}
                    className={`flex items-center gap-2 px-3 py-3 rounded-xl border text-left transition-all ${sel?`${p.bgColor} ${p.borderColor}`:'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'}`}>
                    <div className={`w-8 h-8 rounded-lg ${p.colorClass} flex items-center justify-center shrink-0`}>
                      <p.Icon size={14} className="text-white"/>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-gray-900 dark:text-white">{p.name}</p>
                      <p className="text-xs text-gray-400 truncate">{accounts[p.id]}</p>
                    </div>
                    {sel && <FiCheck size={13} className="text-violet-500 shrink-0"/>}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    )
  }

  /* ── STEP 2: AI Optimize ── */
  function S2() {
    return (
      <div className="space-y-4">
        <div className="bg-violet-50 dark:bg-violet-900/10 border border-violet-200 dark:border-violet-800 rounded-2xl p-4">
          <p className="text-sm font-bold text-violet-800 dark:text-violet-300">🤖 AI-Optimized Content</p>
          <p className="text-xs text-violet-600 dark:text-violet-400 mt-0.5">Tailored for each platform's algorithm. Edit anything freely.</p>
        </div>
        {post.selectedPlatforms.map(pid=>{
          const p=PLATFORMS.find(x=>x.id===pid); const c=pcon[pid]||{}
          return (
            <div key={pid} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm">
              <div className={`flex items-center gap-2 px-4 py-3 ${p?.bgColor||''}`}>
                <div className={`w-7 h-7 rounded-lg ${p?.colorClass} flex items-center justify-center shrink-0`}>
                  {p && <p.Icon size={12} className="text-white"/>}
                </div>
                <span className={`text-sm font-bold ${p?.textColor||'text-gray-900 dark:text-white'}`}>{p?.name}</span>
                <span className="ml-auto text-xs text-gray-400">{accounts[pid]}</span>
              </div>
              <div className="p-4 space-y-3">
                {['youtube','facebook','linkedin','reddit'].includes(pid) && (
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">Title / Headline</label>
                    <input value={c.title||''} onChange={e=>upc(pid,'title',e.target.value)} className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-violet-400 transition-colors"/>
                    <p className="text-xs text-gray-400 mt-0.5 text-right">{(c.title||'').length} chars</p>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">{pid==='twitter'?'Tweet (max 280)':pid==='instagram'?'Caption':'Description'}</label>
                  <textarea value={c.description||''} onChange={e=>upc(pid,'description',e.target.value)} rows={6} className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-violet-400 transition-colors resize-none"/>
                  <div className="flex items-center justify-between mt-1">
                    <span className={`text-xs ${pid==='twitter'&&(c.description||'').length>280?'text-red-500':'text-gray-400'}`}>
                      {pid==='twitter'?`${(c.description||'').length}/280`:''}
                    </span>
                    <button onClick={()=>upc(pid,'description',generateContent(pid,{...post,accounts}).description)}
                      className="text-xs text-violet-500 hover:text-violet-700 flex items-center gap-1">
                      <FiRefreshCw size={10}/> Regenerate

                    </button>
                  </div>
                </div>
                {c.hashtags?.length>0 && (
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">Hashtags</label>
                    <div className="flex flex-wrap gap-1.5">
                      {c.hashtags.map((h,i)=>(
                        <span key={i} className="flex items-center gap-1 px-2 py-0.5 bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400 rounded-full text-xs">
                          {h}<button onClick={()=>upc(pid,'hashtags',c.hashtags.filter((_,j)=>j!==i))}><FiX size={8}/></button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  /* ── STEP 3: Preview ── */
  function S3() {
    return (
      <div className="space-y-4">
        <div className="flex gap-2 flex-wrap">
          {post.selectedPlatforms.map(pid=>{
            const p=PLATFORMS.find(x=>x.id===pid)
            return (
              <button key={pid} onClick={()=>setPrvPid(pid)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${prvPid===pid?`${p?.colorClass||'bg-violet-500'} text-white shadow-sm`:'bg-gray-100 dark:bg-gray-800 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>
                {p && <p.Icon size={14}/>} {p?.name}
              </button>
            )
          })}
        </div>
        <AnimatePresence mode="wait">
          {prvPid && (
            <motion.div key={prvPid} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0}}>
              <PlatformPreview pid={prvPid} postData={post} content={pcon[prvPid]||{}} account={accounts[prvPid]}/>
            </motion.div>
          )}
        </AnimatePresence>
        <p className="text-xs text-center text-gray-400">Approximate preview — actual appearance may vary per platform.</p>
      </div>
    )
  }

  /* ── STEP 4: Boost & Submit ── */
  function S4() {
    const est = boost.paid ? boost.budget*boost.duration*160 : 0
    return (
      <div className="space-y-5">
        {/* Schedule */}
        <div>
          <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">⏰ When to Post</label>
          <div className="grid grid-cols-2 gap-2 mb-3">
            {[{id:'now',label:'Post Now',desc:'Publish immediately'},{id:'later',label:'Schedule',desc:'Pick date & time'}].map(opt=>(
              <button key={opt.id} onClick={()=>sb('schedule',opt.id)}
                className={`p-4 rounded-2xl border text-left transition-all ${boost.schedule===opt.id?'bg-violet-50 dark:bg-violet-900/20 border-violet-400':'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'}`}>
                <p className={`text-sm font-bold ${boost.schedule===opt.id?'text-violet-700 dark:text-violet-300':'text-gray-700 dark:text-gray-300'}`}>{opt.label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{opt.desc}</p>
              </button>
            ))}
          </div>
          {boost.schedule==='later' && (
            <div className="grid grid-cols-2 gap-3">
              <input type="date" value={boost.date} min={new Date().toISOString().split('T')[0]} onChange={e=>sb('date',e.target.value)} className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-violet-400 transition-colors"/>
              <input type="time" value={boost.time} onChange={e=>sb('time',e.target.value)} className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-violet-400 transition-colors"/>
            </div>
          )}
        </div>

        {/* AI Organic Boost */}
        <div className={`rounded-2xl border p-5 transition-all ${boost.organic?'bg-violet-50 dark:bg-violet-900/10 border-violet-300 dark:border-violet-700':'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'}`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center shadow-md">
                <FiZap size={18} className="text-white"/>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">AI Organic Boost</p>
                <span className="text-xs text-green-600 bg-green-100 dark:bg-green-900/30 px-2 py-0.5 rounded-full font-bold">FREE</span>
              </div>
            </div>
            <button onClick={()=>sb('organic',!boost.organic)}
              className={`w-12 h-6 rounded-full transition-all relative ${boost.organic?'bg-violet-500':'bg-gray-300 dark:bg-gray-600'}`}>
              <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${boost.organic?'left-6':'left-0.5'}`}/>
            </button>
          </div>
          <div className="space-y-2">
            {[
              {e:'⏰',t:'Best Time Posting',d:"AI detects your audience's peak hours"},
              {e:'#️⃣',t:'Hashtag Amplification',d:'30 optimized hashtags for maximum reach'},
              {e:'💬',t:'Engagement Boost',d:'AI engages with early comments for 24h'},
              {e:'📊',t:'Algorithm Optimization',d:"Post formatted for each platform's algorithm"},
            ].map(f=>(
              <div key={f.t} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl ${boost.organic?'bg-violet-100/60 dark:bg-violet-900/20':'bg-gray-100 dark:bg-gray-700'}`}>
                <span className="text-base">{f.e}</span>
                <div className="flex-1"><p className="text-xs font-bold text-gray-800 dark:text-gray-200">{f.t}</p><p className="text-xs text-gray-500">{f.d}</p></div>
                {boost.organic && <FiCheck size={13} className="text-violet-500 shrink-0"/>}
              </div>
            ))}
          </div>
          {boost.organic && <p className="text-xs text-violet-600 dark:text-violet-400 mt-3 font-semibold">📈 Estimated extra reach: +2,000 – 8,000 people</p>}
        </div>

        {/* Paid Ads */}
        <div className={`rounded-2xl border p-5 transition-all ${boost.paid?'bg-orange-50 dark:bg-orange-900/10 border-orange-300 dark:border-orange-700':'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'}`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-md">
                <FiDollarSign size={18} className="text-white"/>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">Paid Advertising</p>
                <p className="text-xs text-orange-500">Reach targeted audience fast</p>
              </div>
            </div>
            <button onClick={()=>sb('paid',!boost.paid)}
              className={`w-12 h-6 rounded-full transition-all relative ${boost.paid?'bg-orange-500':'bg-gray-300 dark:bg-gray-600'}`}>
              <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${boost.paid?'left-6':'left-0.5'}`}/>
            </button>
          </div>
          {boost.paid && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">Daily Budget (USD)</label>
                <div className="grid grid-cols-4 gap-2">
                  {[5,10,25,50].map(b=>(
                    <button key={b} onClick={()=>sb('budget',b)}
                      className={`py-2.5 rounded-xl text-sm font-bold transition-all ${boost.budget===b?'bg-orange-500 text-white shadow-md':'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'}`}>
                      ${b}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">Duration</label>
                <div className="grid grid-cols-3 gap-2">
                  {[3,7,14].map(d=>(
                    <button key={d} onClick={()=>sb('duration',d)}
                      className={`py-2.5 rounded-xl text-sm font-bold transition-all ${boost.duration===d?'bg-orange-500 text-white shadow-md':'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'}`}>
                      {d} days
                    </button>
                  ))}
                </div>
              </div>
              <div className="bg-orange-100 dark:bg-orange-900/30 rounded-xl p-4">
                <div className="flex justify-between mb-1"><span className="text-sm text-gray-600 dark:text-gray-400">Total spend:</span><span className="font-bold text-orange-700 dark:text-orange-300 text-sm">${boost.budget*boost.duration}</span></div>
                <div className="flex justify-between"><span className="text-sm text-gray-600 dark:text-gray-400">Est. reach:</span><span className="font-bold text-orange-700 dark:text-orange-300 text-sm">{est.toLocaleString()}+ people</span></div>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  /* ── STEP 5: Live ── */
  function S5() {
    const an = analytics
    return (
      <div className="space-y-6 text-center">
        <div>
          <motion.div initial={{scale:0}} animate={{scale:1}} transition={{type:'spring',duration:0.5}}
            className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
            <FiCheckCircle className="text-green-500" size={40}/>
          </motion.div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Your post is live! 🎉</h2>
          <p className="text-gray-500 mt-1">Published to {post.selectedPlatforms.length} platform{post.selectedPlatforms.length!==1?'s':''}</p>
        </div>

        {/* Platform statuses */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-left">
          {post.selectedPlatforms.map(pid=>{
            const p=PLATFORMS.find(x=>x.id===pid)
            return (
              <div key={pid} className={`${p?.bgColor} ${p?.borderColor} border rounded-xl p-3 flex items-center gap-2`}>
                <div className={`w-8 h-8 rounded-lg ${p?.colorClass} flex items-center justify-center shrink-0`}>
                  {p && <p.Icon size={13} className="text-white"/>}
                </div>
                <div><p className={`text-xs font-bold ${p?.textColor}`}>{p?.name}</p><p className="text-xs text-green-600">✅ Published</p></div>
              </div>
            )
          })}
        </div>

        {/* Early analytics */}
        {an && (
          <div className="text-left">
            <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">📊 Early Performance</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[{l:'Views',v:an.views,c:'text-blue-500'},{l:'Likes',v:an.likes,c:'text-red-500'},{l:'Comments',v:an.comments,c:'text-green-500'},{l:'Shares',v:an.shares,c:'text-purple-500'}].map(m=>(
                <div key={m.l} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4">
                  <p className={`text-2xl font-bold ${m.c}`}>{m.v}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{m.l}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Boost status */}
        {boost.organic && (
          <div className="bg-violet-50 dark:bg-violet-900/10 border border-violet-200 dark:border-violet-800 rounded-2xl p-4 text-left">
            <div className="flex items-center gap-2 mb-3">
              <FiZap className="text-violet-500" size={18}/><p className="text-sm font-bold text-violet-800 dark:text-violet-300">AI Boost Active</p>
              <span className="ml-auto text-xs text-violet-600 bg-violet-100 dark:bg-violet-900/30 px-2 py-0.5 rounded-full">Running</span>
            </div>
            <div className="space-y-2">
              {['Optimizing hashtags for your niche...','Scheduling reposts at peak hours...','Monitoring & responding to comments...'].map((s,i)=>(
                <div key={i} className="flex items-center gap-2 text-xs text-violet-600 dark:text-violet-400">
                  <motion.span animate={{rotate:360}} transition={{repeat:Infinity,duration:1.5+i*0.3,ease:'linear'}}><FiRefreshCw size={10}/></motion.span>{s}
                </div>
              ))}
            </div>
          </div>
        )}
        {boost.paid && (
          <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800 rounded-2xl p-4 text-left flex items-center gap-3">
            <FiDollarSign className="text-orange-500" size={20}/>
            <div><p className="text-sm font-bold text-orange-800 dark:text-orange-300">Paid Ad Running</p><p className="text-xs text-orange-600">${boost.budget}/day × {boost.duration} days = ${boost.budget*boost.duration} total spend</p></div>
          </div>
        )}

        <div className="flex gap-3">
          <button onClick={()=>{setStep(0);setPost(EMPTY_POST);setPcon({});setBoost(EMPTY_BOOST);setAnalytics(null)}}
            className="flex-1 py-3 rounded-2xl border border-gray-200 dark:border-gray-700 text-sm font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            Create Another Post
          </button>
          <Link to="/analytics" className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-violet-500 to-pink-500 text-white text-sm font-bold shadow-lg flex items-center justify-center gap-2">
            <FiTrendingUp size={15}/> View Full Analytics
          </Link>
        </div>
      </div>
    )
  }

  const steps = [S1,S2,S3,S4,S5]
  const titles = ['Create Your Post','AI-Optimized Content','Preview Your Post','Boost & Submit','🚀 Post is Live!']

  return (
    <div className="p-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
          <FiSend className="text-white" size={18}/>
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">{titles[step]}</h1>
          <p className="text-sm text-gray-500">Step {step+1} of {STEPS.length}</p>
        </div>
      </div>

      {/* Step progress bar */}
      <div className="flex items-center mb-8">
        {STEPS.map((s,i)=>(
          <div key={s.id} className="flex items-center flex-1">
            <div className="flex flex-col items-center flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${i<step?'bg-green-500 text-white':i===step?'bg-violet-500 text-white ring-4 ring-violet-200 dark:ring-violet-900':'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}>
                {i<step?<FiCheck size={13}/>:s.n}
              </div>
              <p className={`text-xs mt-1 hidden sm:block font-medium ${i===step?'text-violet-600 dark:text-violet-400':'text-gray-400'}`}>{s.label}</p>
            </div>
            {i<STEPS.length-1 && <div className={`h-0.5 flex-1 mx-1 transition-all ${i<step?'bg-green-400':'bg-gray-200 dark:bg-gray-700'}`}/>}
          </div>
        ))}
      </div>

      {/* Step content */}
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{opacity:0,x:20}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-20}} transition={{duration:0.18}}>
          {steps[step]()}
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      {step<4 && (
        <div className="flex gap-3 mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
          {step>0 && (
            <button onClick={()=>setStep(s=>s-1)}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl border border-gray-200 dark:border-gray-700 text-sm font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              <FiArrowLeft size={15}/> Back
            </button>
          )}
          <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.98}} disabled={generating}
            onClick={step===0?goStep1:step===3?doSubmit:()=>setStep(s=>s+1)}
            className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-violet-500 to-pink-500 text-white font-bold text-sm shadow-lg shadow-violet-500/25 flex items-center justify-center gap-2 disabled:opacity-60">
            {generating
              ? <><motion.span animate={{rotate:360}} transition={{repeat:Infinity,duration:0.8,ease:'linear'}}><FiZap size={16}/></motion.span> Generating AI content...</>
              : step===0 ? <><FiZap size={16}/> Generate AI Content <FiArrowRight size={14}/></>
              : step===1 ? <><FiEye size={16}/> Preview Post <FiArrowRight size={14}/></>
              : step===2 ? <><FiZap size={16}/> Choose Boost Options <FiArrowRight size={14}/></>
              : <><FiSend size={16}/> Go Live Now! 🚀</>
            }
          </motion.button>
        </div>
      )}
    </div>
  )
}
