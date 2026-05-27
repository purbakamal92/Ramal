/**
 * AI client — priority order:
 * 1. Supabase Edge Function (server-side, key stays secret)
 * 2. Claude API direct (VITE_CLAUDE_API_KEY set — dev/trusted environments only)
 * 3. Local aiEngine.js templates (always works, zero config)
 */
import { processMessage as localProcess } from '../utils/aiEngine'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
const CLAUDE_KEY   = import.meta.env.VITE_CLAUDE_API_KEY

export const hasRealAI = Boolean(
  (SUPABASE_URL && SUPABASE_KEY) || CLAUDE_KEY
)

const SYSTEM_PROMPT = `You are Ramal AI, an expert social media strategist and content creator assistant built into the Ramal platform — an AI-powered social media operating system.

You help creators grow on Instagram, TikTok, YouTube, Twitter/X, LinkedIn, and Facebook.

Your expertise:
- Writing high-converting captions, hooks, and CTAs for every platform
- Platform-specific hashtag strategies (correct tier mixing, placement, counts)
- Best-time-to-post recommendations backed by current research
- Analyzing content performance and giving actionable improvement tips
- Building 7-day content calendars and long-term strategies
- Writing video scripts with proven hook-value-CTA structure
- Social SEO optimization (keywords in bios, captions, alt text, audio)
- Brand positioning and niche strategy

Response style:
- Be specific and actionable — never generic
- Use **bold** for section headers
- Use → or • for bullet points
- Give real examples with actual copy, not just frameworks
- Keep responses 200–400 words — comprehensive but concise
- Always relate advice to the user's context (current page, platform, niche)`

function buildMessages(message, page, history) {
  const context = page && page !== '/' ? `[User is on the ${page} page of Ramal]\n\n` : ''
  return [
    ...history.slice(-6).map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: m.text,
    })),
    { role: 'user', content: context + message },
  ]
}

async function callEdgeFunction(message, page, history) {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/ai-chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${SUPABASE_KEY}`,
    },
    body: JSON.stringify({ message, page, history: history.slice(-6) }),
  })
  if (!res.ok) throw new Error(`Edge function error: ${res.status}`)
  const data = await res.json()
  if (!data.response) throw new Error('Empty response from edge function')
  return data.response
}

async function callClaudeDirect(message, page, history) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': CLAUDE_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: buildMessages(message, page, history),
    }),
  })
  if (!res.ok) throw new Error(`Claude API error: ${res.status}`)
  const data = await res.json()
  const text = data.content?.[0]?.text
  if (!text) throw new Error('No content in Claude response')
  return text
}

export async function chat(message, { page = '/', history = [] } = {}) {
  // 1. Supabase Edge Function (preferred — keeps API key server-side)
  if (SUPABASE_URL && SUPABASE_KEY) {
    try {
      return await callEdgeFunction(message, page, history)
    } catch {
      // fall through
    }
  }

  // 2. Direct Claude API (dev mode or trusted client)
  if (CLAUDE_KEY) {
    try {
      return await callClaudeDirect(message, page, history)
    } catch {
      // fall through
    }
  }

  // 3. Local template engine — always works
  return localProcess(message, { page })
}
