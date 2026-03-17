import { useCallback, useState } from 'react'
import { callClaude, parseJSON } from '../utils/claude'

export function useClaude() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchNews = useCallback(async (apiKey, topics) => {
    setError(null)
    setLoading(true)
    try {
      const topicsArray = Array.from(topics || [])
      const userPrompt = [
        'You are a news assistant for a tech-focused social media tool.',
        'Search the web for 5 recent, high-signal news items about the following topics:',
        topicsArray.join(', '),
        '',
        'Return ONLY a JSON array with exactly this shape:',
        '[{ "title": string, "summary": string, "topic": string, "url": string }]',
        'Do not include any commentary or markdown, just the JSON.'
      ].join('\n')

      const messages = [
        {
          role: 'user',
          content: userPrompt
        }
      ]

      const raw = await callClaude(apiKey, messages, true)
      const parsed = parseJSON(raw)

      if (!Array.isArray(parsed)) {
        throw new Error('Expected an array of news items')
      }

      return parsed
    } catch (err) {
      setError(err.message || 'Failed to fetch news')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const generatePosts = useCallback(async (apiKey, newsItem) => {
    setError(null)
    setLoading(true)
    try {
      const { title, summary, topic, url } = newsItem || {}

      const userPrompt = [
        'You are helping write social media posts for a developer audience.',
        'Given this news item, write platform-specific posts for LinkedIn, Facebook, and X/Twitter.',
        '',
        'News item:',
        `Title: ${title}`,
        `Topic: ${topic}`,
        `URL: ${url}`,
        `Summary: ${summary}`,
        '',
        'Return ONLY a single JSON object with this exact shape:',
        '{ "linkedin": string, "facebook": string, "x": string }',
        'Each value should be a complete post ready to publish.',
        'Do not include markdown code fences or any commentary.'
      ].join('\n')

      const messages = [
        {
          role: 'user',
          content: userPrompt
        }
      ]

      const raw = await callClaude(apiKey, messages, false)
      const parsed = parseJSON(raw)

      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Expected an object with posts')
      }

      return {
        linkedin: parsed.linkedin || '',
        facebook: parsed.facebook || '',
        x: parsed.x || ''
      }
    } catch (err) {
      setError(err.message || 'Failed to generate posts')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    fetchNews,
    generatePosts,
    loading,
    error
  }
}

