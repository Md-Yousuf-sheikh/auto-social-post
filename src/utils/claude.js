const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages'

export async function callClaude(apiKey, messages, useWebSearch = false) {
  if (!apiKey) {
    throw new Error('API key is required')
  }

  const body = {
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1500,
    messages
  }

  if (useWebSearch) {
    body.tools = [
      {
        type: 'web_search_20250305',
        name: 'web_search'
      }
    ]
  }

  const res = await fetch(CLAUDE_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify(body)
  })

  const data = await res.json().catch(() => null)

  if (!res.ok) {
    const message = data?.error?.message || 'Request to Claude failed'
    throw new Error(message)
  }

  const parts = data?.content?.filter(block => block.type === 'text') || []
  return parts.map(p => p.text).join('\n').trim()
}

export function parseJSON(raw) {
  if (typeof raw !== 'string') {
    throw new Error('Expected string response')
  }

  let text = raw.trim()

  // remove ```json fences if present
  if (text.startsWith('```')) {
    text = text.replace(/^```json/i, '').replace(/^```/, '')
    const lastFence = text.lastIndexOf('```')
    if (lastFence !== -1) {
      text = text.slice(0, lastFence)
    }
    text = text.trim()
  }

  const objMatch = text.match(/\{[\s\S]*\}/)
  const arrMatch = text.match(/\[[\s\S]*\]/)

  const jsonText = arrMatch?.[0] || objMatch?.[0]
  if (!jsonText) {
    throw new Error('No JSON found in response')
  }

  return JSON.parse(jsonText)
}

