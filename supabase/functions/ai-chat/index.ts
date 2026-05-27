import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const SYSTEM_PROMPT = `You are Ramal AI, an expert social media strategist and content creator assistant built into the Ramal platform — an AI-powered social media operating system.

You help creators grow on Instagram, TikTok, YouTube, Twitter/X, LinkedIn, and Facebook.

Your expertise:
- Writing high-converting captions, hooks, and CTAs for every platform
- Platform-specific hashtag strategies (correct tier mixing, placement, counts)
- Best-time-to-post recommendations backed by current research
- Analyzing content performance and giving actionable improvement tips
- Building 7-day content calendars and long-term strategies
- Writing video scripts with proven hook-value-CTA structure
- Social SEO optimization
- Brand positioning and niche strategy

Response style:
- Be specific and actionable — never generic
- Use **bold** for section headers
- Use → or • for bullet points
- Give real examples with actual copy, not just frameworks
- Keep responses 200–400 words — comprehensive but concise`

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: cors })
  }

  try {
    const apiKey = Deno.env.get('CLAUDE_API_KEY')
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'CLAUDE_API_KEY not set in Edge Function secrets' }),
        { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } }
      )
    }

    const { message, page, history = [] } = await req.json()

    const context = page && page !== '/' ? `[User is on the ${page} page of Ramal]\n\n` : ''
    const messages = [
      ...history.slice(-6).map((m: { role: string; text: string }) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.text,
      })),
      { role: 'user', content: context + message },
    ]

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages,
      }),
    })

    const data = await res.json()
    const response = data.content?.[0]?.text

    if (!response) {
      throw new Error('No content in Claude response')
    }

    return new Response(
      JSON.stringify({ response }),
      { headers: { ...cors, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Unknown error' }),
      { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } }
    )
  }
})
