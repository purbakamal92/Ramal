import { storageGet, STORAGE_KEYS } from './helpers'

export const PAGE_LABELS = {
  '/':               'Dashboard',
  '/create':         'Create Post',
  '/viral':          'Viral Booster',
  '/planner':        'Planner',
  '/analytics':      'Analytics',
  '/content':        'AI Content',
  '/scripts':        'Video Scripts',
  '/seo':            'SEO Tools',
  '/branding':       'Branding',
  '/social':         'Social Accounts',
  '/creator-studio': 'Creator Studio',
  '/link-in-bio':    'Link in Bio',
  '/settings':       'Settings',
}

export const PAGE_SUGGESTIONS = {
  '/':               ['Best time to post today', 'Content ideas this week', 'How am I performing?', 'Viral growth tips'],
  '/create':         ['Write a caption for me', 'Suggest hashtags', 'Add a strong CTA', 'Improve my hook'],
  '/planner':        ['What should I post this week?', 'Best time to post today', 'Plan a 7-day calendar', 'Content pillar ideas'],
  '/analytics':      ['Analyze my performance', 'Which platform works best?', 'How to improve engagement?', 'Top content tips'],
  '/viral':          ['Find trending hashtags', "What's trending today?", 'Viral content formula', 'Hook ideas'],
  '/content':        ['Generate Instagram caption', 'Write a tweet thread', 'LinkedIn post idea', 'YouTube description'],
  '/scripts':        ['Write a video hook', 'B-roll ideas', 'Script structure tips', 'Short-form vs long-form'],
  '/seo':            ['Best keywords for my niche', 'SEO audit tips', 'How to rank on YouTube', 'Instagram SEO guide'],
  '/link-in-bio':    ['Best link order tips', 'What links to add', 'Profile bio formula', 'Increase link clicks'],
  default:           ['Generate YouTube title ideas', 'Write Instagram caption', 'Suggest trending hashtags', 'Create a video script hook'],
}

function detectIntent(msg) {
  const m = msg.toLowerCase()
  if (/hashtag|#\w|tag suggestion|tag ideas/.test(m))                            return 'HASHTAGS'
  if (/caption|write.*post|instagram post|tweet|linkedin post|post text/.test(m)) return 'CAPTION'
  if (/youtube title|video title|headline|title idea/.test(m))                    return 'TITLE'
  if (/hook|intro|opening|first line|attention grab/.test(m))                     return 'HOOK'
  if (/best time|when to post|optimal time|schedule|timing/.test(m))              return 'BEST_TIME'
  if (/perform|analytic|how am i|engagement|stats|doing/.test(m))                 return 'ANALYTICS'
  if (/idea|content idea|what to post|topic|this week|pillar/.test(m))            return 'IDEAS'
  if (/grow|follower|viral|strategy|increase|more reach/.test(m))                 return 'STRATEGY'
  if (/cta|call to action|improve|optimize|better caption/.test(m))               return 'OPTIMIZE'
  if (/script|b.?roll|video structure|script template/.test(m))                   return 'SCRIPT'
  if (/seo|keyword|search rank|rank|algorithm/.test(m))                           return 'SEO'
  if (/bio|profile|username|link in bio/.test(m))                                 return 'BIO'
  return 'GENERAL'
}

function hashtagsResponse(msg) {
  const m = msg.match(/for (.+)$/i)
  const topic = m ? m[1].replace(/[?.!]$/, '') : 'your content'
  const slug = topic.replace(/\s+/g, '').toLowerCase().slice(0, 16)
  return `Hashtag sets for **${topic}**:

📈 **Broad reach (1M+ posts)**
#contentcreator #socialmedia #digitalmarketing #trending #viral

🎯 **Mid-tier (100K–1M posts)**
#${slug}tips #creatoreconomy #contentstrategy #socialmediatips #niche${slug.slice(0,8)}

🔥 **Niche (under 100K)**
#${slug}community #smallcreator #${slug.slice(0,10)}creator #growthhacks #${slug}life

**Pro tip:** Mix all three tiers. Use 10–15 on Instagram, 3–5 on LinkedIn, 3 on Twitter. Add niche tags in the first comment on Instagram to protect caption engagement.`
}

function captionResponse(msg) {
  const pm = msg.match(/instagram|twitter|linkedin|tiktok|youtube/i)
  const platform = pm ? pm[0].toLowerCase() : 'instagram'
  const templates = {
    instagram: `**Instagram caption formula:**

**Hook** (line 1 — stops the scroll):
"Nobody talks about this, but it changed everything for me. 👇"

**Body (3–5 short lines):**
Share your insight, story, or value. Keep sentences under 15 words. Use line breaks — white space increases read-through by 40%.

**CTA:**
"Save this for later and tag someone who needs it 👇 What's your experience? Drop it below!"

**Hashtags (after 2–3 line breaks):**
Use 10–15 mixed-tier hashtags

💡 Never start with "I" — lead with the reader's pain or desire.`,

    twitter: `**Twitter/X formula for max engagement:**

**Thread opener:**
"I spent 6 months testing [topic]. Here's what actually works (thread 🧵):"

**Replies 2–5:** One insight each, short and punchy
**Final reply:** "RT the first tweet if this helped. Follow for weekly breakdowns."

**Single tweet formula:**
"[Bold claim]. Here's why: [3 bullet points]. Save this."

💡 Tweets with numbers get 2× more impressions. Keep under 200 chars for replies.`,

    linkedin: `**LinkedIn post formula (B2B-optimized):**

Line 1: Bold claim or provocative question
Lines 2–4: Short personal story with specific details
Lines 5–7: 3 bullet-point takeaways starting with →
CTA: "What would you add? Comment below."

**Key rules:**
→ No links in the main post (LinkedIn suppresses reach)
→ Put links in the first comment
→ 900–1,200 characters performs best
→ Use "Agree?" or "Thoughts?" at the end

💡 Personal stories with specific numbers outperform generic advice 3:1.`,

    tiktok: `**TikTok caption (under 150 chars):**

"POV: You finally figured out [result] 🔥 Full breakdown in the video #[niche] #[topic]"

**Rules:**
→ Captions show only 1 line — lead with emotion, not info
→ 3–5 relevant hashtags max
→ The video IS the caption — write for emotion, not SEO

💡 Speak your keywords aloud in the video — TikTok transcribes audio for search.`,
  }
  return templates[platform] || templates.instagram
}

function titleResponse() {
  return `**10 proven YouTube title formulas:**

**Curiosity gap:**
→ "I Tried [X] for 30 Days — Here's What Happened"
→ "The [Topic] Mistake Everyone Makes (And How to Fix It)"

**Numbers & specifics:**
→ "7 [Topic] Hacks That Took Me From 0 to 100K"
→ "[Number] Things I Wish I Knew Before Starting [Topic]"

**Challenge/Tutorial:**
→ "I Built [X] in [Timeframe] — Full Walkthrough"
→ "How to [Result] Without [Common Pain Point]"

**Controversy:**
→ "[Popular Belief] Is Wrong — Here's the Truth"
→ "Why I Stopped [Common Advice] (It Was Killing My Growth)"

**Story-driven:**
→ "How [Relatable Situation] Changed My [Topic] Forever"
→ "The [Topic] Strategy Nobody Is Talking About"

💡 Keep titles under 60 characters for full display on mobile. Front-load your most important keyword.`
}

function hookResponse() {
  return `**8 video hook formulas that stop the scroll:**

**Pattern interrupt:**
"Wait — before you skip this, I need to show you something."

**Bold claim:**
"This single [topic] change doubled my results in 14 days."

**Relatability:**
"If you've ever felt stuck with [pain point], keep watching."

**Question:**
"What if everything you know about [topic] is wrong?"

**Story opener:**
"Six months ago I was [struggle]. Today I'll show you exactly how I fixed it."

**Shock stat:**
"[X]% of creators make this mistake in the first 10 seconds."

**Challenge:**
"I'm about to show you [result] in under [time]."

**Value promise:**
"In the next [X] minutes you'll learn [specific skill] — no fluff."

💡 Hooks should be 3–7 seconds. State the value immediately. Never bury the lead.`
}

function bestTimeResponse() {
  const now = new Date()
  const dayIdx = now.getDay()
  const hour = now.getHours()
  const dayNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
  const day = dayNames[dayIdx]

  // Research-backed best times per day [ig, yt, tt, tw, li]
  const TABLE = {
    0: ['3pm',  '2pm',  '7pm',  '12pm', 'N/A'],
    1: ['12pm', 'N/A',  '6pm',  '8am',  '10am'],
    2: ['11am', 'N/A',  '7pm',  '9am',  '8am'],
    3: ['2pm',  'N/A',  '8pm',  '9am',  '10am'],
    4: ['12pm', 'N/A',  '8pm',  '10am', '9am'],
    5: ['9am',  '3pm',  '5pm',  '10am', '10am'],
    6: ['10am', '12pm', '11am', '9am',  'N/A'],
  }

  const [ig, yt, tt, tw, li] = TABLE[dayIdx]
  const hStr = hour === 0 ? '12am' : hour < 12 ? `${hour}am` : hour === 12 ? '12pm' : `${hour - 12}pm`
  const tip = hour < 9
    ? "⏰ You're early! Schedule posts now to hit the morning window."
    : hour < 14
    ? '🟢 Prime posting window — publish now for maximum reach!'
    : hour < 18
    ? '🟡 Afternoon window is good for TikTok and YouTube.'
    : '🌙 Evening is great for TikTok. Schedule Instagram for tomorrow morning.'

  return `**Best posting times for ${day}:**

📸 Instagram   → ${ig}
🎬 YouTube     → ${yt}
🎵 TikTok      → ${tt}
🐦 Twitter/X   → ${tw}
💼 LinkedIn    → ${li}

Current time: ${hStr}
${tip}

💡 Consistency beats perfect timing. Posting at the same time every day trains the algorithm to expect your content.`
}

function analyticsResponse() {
  const posts = storageGet(STORAGE_KEYS.PUBLISHED_POSTS, [])
  if (posts.length === 0) {
    return `You haven't published any posts through Ramal yet.

**To start tracking performance:**
1. Go to **Create Post**
2. Write your caption and select platforms
3. Hit Publish — analytics will appear here automatically

Once you have posts, I can give you: top-performing content, best platforms, engagement breakdowns, and personalized improvement tips.`
  }

  const totals = posts.reduce((acc, p) => {
    const an = p.analytics || {}
    acc.views    += an.boosted?.views || an.views || 0
    acc.likes    += an.likes || 0
    acc.comments += an.comments || 0
    acc.shares   += an.shares || 0
    return acc
  }, { views: 0, likes: 0, comments: 0, shares: 0 })

  const eng = totals.views > 0
    ? ((totals.likes + totals.comments + totals.shares) / totals.views * 100).toFixed(1)
    : '0.0'

  const best = posts.reduce((b, p) => ((p.analytics?.views || 0) > (b.analytics?.views || 0) ? p : b), posts[0])

  const tip = parseFloat(eng) > 5
    ? '✅ Excellent engagement rate — above the industry average of 3–5%.'
    : parseFloat(eng) > 2
    ? "🟡 Decent engagement. Try stronger CTAs to push above 5%."
    : '💡 Low engagement — try shorter captions, stronger hooks, and posting at peak hours.'

  return `**Your performance summary (${posts.length} post${posts.length !== 1 ? 's' : ''}):**

👁  Total Views:     ${totals.views.toLocaleString()}
❤️  Total Likes:     ${totals.likes.toLocaleString()}
💬  Total Comments:  ${totals.comments.toLocaleString()}
📤  Total Shares:    ${totals.shares.toLocaleString()}
📊  Avg Engagement:  ${eng}%

**Best performing post:**
"${(best.caption || 'No caption').slice(0, 70)}${(best.caption || '').length > 70 ? '...' : ''}"
→ ${(best.analytics?.views || 0).toLocaleString()} views

${tip}

Head to **Analytics** for full platform breakdown and posting time heatmap.`
}

function ideasResponse() {
  const sets = [
    `**7 content pillars for any niche:**

1. **Educational** — "How to [skill] in [timeframe]"
2. **Behind-the-scenes** — Show your process, mistakes, setup
3. **Trending reaction** — Comment on something hot in your space
4. **Social proof** — Share a win, testimonial, or milestone
5. **Opinion/Controversy** — Take a stand on a common belief
6. **Transformation** — Before/after, then/now, progress
7. **Community** — Ask a question, run a poll, reply publicly`,

    `**7-day content calendar template:**

Mon → Educational tip in your niche
Tue → Behind-the-scenes or process video
Wed → Trending audio/topic + your take
Thu → Share a personal win or lesson
Fri → Engagement post (question, poll, debate)
Sat → Repurpose your best content from the week
Sun → Plan next week + rest

Use the **Planner** to schedule all of these in advance.`,
  ]
  return sets[Math.floor(Math.random() * sets.length)]
}

function strategyResponse() {
  return `**Ramal's 5-step viral growth formula:**

**1. Consistent Schedule**
Post at least 4×/week. Consistency beats quality for algorithmic growth.

**2. Hook → Value → CTA**
Every piece: 3-second hook → core value → clear action. No exceptions.

**3. Cross-Platform Repurposing**
One YouTube video → 5 TikToks → 10 tweets → 3 LinkedIn posts.

**4. Engage Before You Post**
Spend 15 minutes engaging in your niche before publishing. The algorithm rewards active accounts.

**5. Double Down on Winners**
When something performs 2× above average, make 3 more exactly like it.

📌 Biggest creator mistake: chasing trends instead of building a niche. Trends get spikes; niches build audiences.

Use **Creator Studio** to run the full 6-step content pipeline.`
}

function optimizeResponse() {
  return `**Caption optimization checklist:**

✅ **Hook** — Does line 1 create curiosity, shock, or a promise?
✅ **Length** — Instagram: 125–200 chars. LinkedIn: 900–1,200. Twitter: under 240.
✅ **Emoji** — 1–3 used intentionally, not decoratively
✅ **Line breaks** — White space improves read-through by 40%
✅ **CTA** — Does it tell the reader exactly what to do?
✅ **Hashtags** — 10–15 Instagram, 3–5 LinkedIn, 3 Twitter

**Common mistakes:**
❌ Starting with "I" or "We" — lead with the reader
❌ Burying the CTA at the end of a wall of text
❌ Using irrelevant trending hashtags just for reach
❌ All-caps words that trigger spam filters

Run your caption through **AI Content Generator** for instant rewrites.`
}

function scriptResponse() {
  return `**60-second short-form script structure:**

0:00–0:05 → **Hook** — state the value promise immediately
0:05–0:15 → **Context** — why does this matter to the viewer?
0:15–0:45 → **3 key points** with visual/demo for each
0:45–0:55 → **Proof** — result, before/after, or social proof
0:55–1:00 → **CTA** — "Follow for [niche] content every week"

**Long-form YouTube structure:**
Hook (30s) → Intro (60s) → Content blocks (10–15 min) → Summary → CTA

**B-roll ideas for any video:**
→ Close-up of hands doing the action
→ Screen recording of tools/software
→ Before/after side-by-side
→ Text overlays with key stats
→ Reaction shots (your face hearing results)

Use **Video Script Generator** to auto-build this for any topic.`
}

function seoResponse() {
  return `**Social SEO quick guide:**

**Instagram SEO:**
→ Put main keyword in display name and bio
→ First 125 characters of captions are indexed
→ Add descriptive alt text to every image

**YouTube SEO:**
→ Keyword in title (first 3 words is ideal)
→ First 150 chars of description are critical
→ Custom thumbnail CTR is the #1 ranking signal

**LinkedIn SEO:**
→ Profile headline = your primary keyword
→ Creator Mode + Featured section boosts profile rank
→ Full-text search — use keywords naturally in posts

**TikTok SEO:**
→ Speak your keywords aloud — TikTok transcribes audio
→ Use 3–5 relevant hashtags (not generic ones)
→ Captions now indexed by Google — write 100+ char captions

Use **SEO Tools** for keyword research and optimization scoring.`
}

function bioResponse() {
  return `**Link in Bio best practices:**

**Profile bio formula (160 chars):**
"[What you do] + [Who you help] + [Proof/result] + [CTA]"
Example: "Social media strategist. Helping creators grow to 100K. 3M+ views. 👇 Free guide below"

**Link order that converts best:**
1. Your most valuable freebie or offer (highest CTR)
2. Latest content (YouTube/podcast/blog)
3. Product or service
4. Social profiles (at the bottom)

**What to include:**
→ Clear, short titles (under 40 chars)
→ Emojis as visual anchors
→ 5–8 links max (too many = decision paralysis)
→ Update weekly to keep it fresh

Build your page in **Link in Bio** — it auto-saves and shows a live mobile preview.`
}

function generalResponse(page) {
  const label = PAGE_LABELS[page] || 'this page'
  return `You're on **${label}**. Here's what I can help you with:

→ Write captions for any platform
→ Generate hashtag sets for any topic
→ Find the best time to post today
→ Analyze your performance
→ Build a content strategy
→ Write video hooks and scripts
→ Optimize existing posts for more reach

Try one of the quick suggestions below, or ask me anything specific!`
}

export function processMessage(message, { page = '/' } = {}) {
  const intent = detectIntent(message)
  switch (intent) {
    case 'HASHTAGS':  return hashtagsResponse(message)
    case 'CAPTION':   return captionResponse(message)
    case 'TITLE':     return titleResponse()
    case 'HOOK':      return hookResponse()
    case 'BEST_TIME': return bestTimeResponse()
    case 'ANALYTICS': return analyticsResponse()
    case 'IDEAS':     return ideasResponse()
    case 'STRATEGY':  return strategyResponse()
    case 'OPTIMIZE':  return optimizeResponse()
    case 'SCRIPT':    return scriptResponse()
    case 'SEO':       return seoResponse()
    case 'BIO':       return bioResponse()
    default:          return generalResponse(page)
  }
}

export function getPageSuggestions(page) {
  return PAGE_SUGGESTIONS[page] || PAGE_SUGGESTIONS.default
}

// Caption quality scorer — returns { score, label, color, tips }
export function scoreCaption(caption) {
  if (!caption || !caption.trim()) return { score: 0, label: 'Empty', color: 'gray', tips: [] }

  const c = caption.trim()
  let score = 10 // base for having any content

  const len = c.length
  if (len >= 80 && len <= 280)  score += 22
  else if (len >= 40 && len < 80) score += 12
  else if (len > 280 && len <= 500) score += 14

  const hasEmoji = /\p{Emoji}/u.test(c)
  if (hasEmoji) score += 16

  const hasCTA = /\b(like|comment|share|follow|click|link|save|tag|dm|join|buy|sign up|subscribe|check|swipe|tap|grab|get|try)\b/i.test(c)
  if (hasCTA) score += 22

  const hasHashtag = /#\w/.test(c)
  if (hasHashtag) score += 15

  const hasQuestion = /\?/.test(c)
  if (hasQuestion) score += 10

  const capsRatio = (c.match(/[A-Z]/g) || []).length / c.length
  if (capsRatio < 0.2) score += 5

  score = Math.min(100, score)

  const tips = []
  if (!hasEmoji)   tips.push('Add 1–2 emojis to increase engagement')
  if (!hasCTA)     tips.push('Add a CTA — ask readers to like, comment, or share')
  if (!hasHashtag) tips.push('Include relevant hashtags below your caption')
  if (!hasQuestion) tips.push('Ask a question to boost comment engagement')

  const label  = score >= 85 ? 'Excellent' : score >= 70 ? 'Strong' : score >= 45 ? 'Good' : 'Weak'
  const color  = score >= 85 ? 'green' : score >= 70 ? 'blue' : score >= 45 ? 'yellow' : 'red'

  return { score, label, color, tips: tips.slice(0, 2) }
}
