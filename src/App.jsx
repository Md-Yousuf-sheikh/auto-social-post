import { useEffect, useState } from 'react'
import ApiKeyInput from './components/ApiKeyInput.jsx'
import TopicPicker from './components/TopicPicker.jsx'
import NewsList from './components/NewsList.jsx'
import PostEditor from './components/PostEditor.jsx'
import ShareButtons from './components/ShareButtons.jsx'
import { useClaude } from './hooks/useClaude.js'

const DEFAULT_TOPICS = new Set(['Expo', 'React Native', 'React'])
const STORAGE_KEY = 'anthropic_key'

const EMPTY_POSTS = {
  linkedin: '',
  facebook: '',
  x: ''
}

function App() {
  const [apiKey, setApiKey] = useState('')
  const [topics, setTopics] = useState(DEFAULT_TOPICS)
  const [news, setNews] = useState([])
  const [selectedNews, setSelectedNews] = useState(null)
  const [posts, setPosts] = useState(EMPTY_POSTS)
  const [activeTab, setActiveTab] = useState('linkedin')
  const [copied, setCopied] = useState(false)
  const [fetchError, setFetchError] = useState(null)
  const [apiKeyError, setApiKeyError] = useState(null)
  const [regenLoading, setRegenLoading] = useState(false)

  const { fetchNews, generatePosts, loading, error } = useClaude()

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) {
      setApiKey(stored)
    }
  }, [])

  useEffect(() => {
    if (apiKey) {
      window.localStorage.setItem(STORAGE_KEY, apiKey)
    }
  }, [apiKey])

  const handleToggleTopic = topic => {
    setTopics(prev => {
      const next = new Set(prev)
      if (next.has(topic)) {
        if (next.size === 1) {
          return next
        }
        next.delete(topic)
      } else {
        next.add(topic)
      }
      return next
    })
  }

  const handleFetchNews = async () => {
    setCopied(false)
    setFetchError(null)
    setApiKeyError(null)

    if (!apiKey) {
      setApiKeyError('Please enter your Anthropic API key')
      return
    }

    try {
      const items = await fetchNews(apiKey, topics)
      setNews(items)
      setSelectedNews(null)
      setPosts(EMPTY_POSTS)
    } catch (err) {
      setFetchError(err.message || 'Failed to fetch news')
    }
  }

  const loadPostsForNews = async item => {
    if (!apiKey) {
      setApiKeyError('Please enter your Anthropic API key')
      return
    }
    setCopied(false)
    setFetchError(null)
    try {
      const result = await generatePosts(apiKey, item)
      setSelectedNews(item)
      setPosts(result)
    } catch (err) {
      setFetchError(err.message || 'Failed to generate posts')
    }
  }

  const handleSelectNews = item => {
    loadPostsForNews(item)
  }

  const handleTabChange = tab => {
    setActiveTab(tab)
  }

  const handlePostChange = (tab, value) => {
    setPosts(prev => ({
      ...prev,
      [tab]: value
    }))
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(posts[activeTab] || '')
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  const handleRegenerate = async () => {
    if (!selectedNews) return
    if (!apiKey) {
      setApiKeyError('Please enter your Anthropic API key')
      return
    }
    setCopied(false)
    setRegenLoading(true)
    setFetchError(null)
    try {
      const result = await generatePosts(apiKey, selectedNews)
      setPosts(result)
    } catch (err) {
      setFetchError(err.message || 'Failed to regenerate posts')
    } finally {
      setRegenLoading(false)
    }
  }

  const mergedError = apiKeyError || fetchError || error

  return (
    <div className="app-root">
      <header className="app-header">
        <div className="app-title">Tech News Social Poster</div>
        <p className="app-subtitle">
          Fetch fresh tech news, draft platform-aware posts, and share in a few clicks.
        </p>
      </header>

      <main className="app-grid">
        <section className="column column-left">
          <ApiKeyInput value={apiKey} onChange={setApiKey} />
          <TopicPicker topics={topics} onToggle={handleToggleTopic} />

          <div className="card card-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={handleFetchNews}
              disabled={loading}
            >
              {loading ? <span className="spinner" /> : 'Fetch News'}
            </button>
            {mergedError && <p className="error-text">{mergedError}</p>}
          </div>

          <NewsList
            news={news}
            selected={selectedNews}
            onSelect={handleSelectNews}
            loading={loading && news.length === 0}
          />
        </section>

        <section className="column column-right">
          <PostEditor
            posts={posts}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            onPostChange={handlePostChange}
            onCopy={handleCopy}
            onRegenerate={handleRegenerate}
            copied={copied}
            regenLoading={regenLoading}
          />
          <ShareButtons
            posts={posts}
            selectedNews={selectedNews}
            disabled={!selectedNews}
          />
        </section>
      </main>
    </div>
  )
}

export default App

