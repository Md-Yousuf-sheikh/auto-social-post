Build a React + Vite app called "Tech News Social Poster" with the following full specification. No backend, no server — everything runs in the browser.

## Tech Stack
- React 18 + Vite
- Plain CSS (no Tailwind, no CSS-in-JS)
- No backend, no Express, no Node server
- Anthropic API called directly from the browser

## Project Structure
src/
  App.jsx
  App.css
  components/
    ApiKeyInput.jsx
    TopicPicker.jsx
    NewsList.jsx
    PostEditor.jsx
    ShareButtons.jsx
  hooks/
    useClaude.js
  utils/
    claude.js
    share.js

---

## utils/claude.js
Export an async function `callClaude(apiKey, messages, useWebSearch = false)`.
- POST to https://api.anthropic.com/v1/messages
- Headers:
    "Content-Type": "application/json"
    "x-api-key": apiKey
    "anthropic-version": "2023-06-01"
    "anthropic-dangerous-direct-browser-access": "true"
- Body:
    model: "claude-sonnet-4-20250514"
    max_tokens: 1500
    messages: messages
    if useWebSearch is true, add:
      tools: [{ "type": "web_search_20250305", "name": "web_search" }]
- If response is not ok, parse the error JSON and throw new Error(error.message)
- Return all content blocks where type === "text" joined with newline

Export a helper `parseJSON(raw)` that:
- Strips ```json and ``` markdown fences
- Finds the first [ ... ] or { ... } in the string
- Parses and returns it
- Throws if nothing found

---

## utils/share.js
Export three functions:

shareToLinkedIn(url)
  → window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank')

shareToFacebook(url, text)
  → window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`, '_blank')

shareToX(text)
  → window.open(`https://x.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank')

---

## hooks/useClaude.js
Custom hook `useClaude()` that returns:
- fetchNews(apiKey, topics): calls callClaude with web_search enabled. Prompt asks Claude to search for 5 recent news items about the given topics and return a JSON array: [{ title, summary, topic, url }]. Returns the parsed array.
- generatePosts(apiKey, newsItem): calls callClaude without web search. Prompt asks Claude to write 3 social media posts for the news item and return JSON: { linkedin, facebook, x }. Returns the parsed object.
- loading: boolean
- error: string or null

---

## App.jsx
Main component managing all state:

State:
- apiKey: string (default '')
- topics: Set of strings (default: new Set(['Expo', 'React Native', 'React']))
- news: array (default [])
- selectedNews: object or null
- posts: object { linkedin: '', facebook: '', x: '' }
- activeTab: string ('linkedin' | 'facebook' | 'x')
- copied: boolean

Behavior:
1. User enters API key → stored in state (also persist to localStorage key "anthropic_key" and pre-fill on mount)
2. User toggles topics → at least 1 must always be selected
3. User clicks "Fetch News" → calls fetchNews() → populates news list
4. User clicks a news card → calls generatePosts() → populates posts
5. User switches tabs → shows the post for that platform, saves edits back to posts state
6. User clicks Copy → copies current tab's post to clipboard, shows "Copied!" for 2 seconds
7. User clicks Regenerate → calls generatePosts() again for the same news item
8. User clicks a platform share button → calls the relevant share util function

Character limits per platform:
- linkedin: 3000
- facebook: 63206
- x: 280

Show character count below the textarea. Color it:
- green when under 90% of limit
- amber when 90–100%
- red when over limit

---

## Components

### ApiKeyInput.jsx
Props: value, onChange
- Password input
- Label: "Anthropic API Key"
- Sublabel: "Stored in localStorage · Never sent to any server you own"
- Show/hide toggle button (eye icon using plain text: 👁)

### TopicPicker.jsx
Props: topics (Set), onToggle
Available topics: ['Expo', 'React Native', 'React', 'Next.js', 'TypeScript', 'Bun', 'Vite']
- Render each as a pill/chip button
- Active = filled accent style
- Clicking an active chip deselects it (unless it's the last one)

### NewsList.jsx
Props: news (array), selected, onSelect, loading
- If loading: show a skeleton loader (3 placeholder cards with pulse animation)
- Each card shows: title, topic badge, first 80 chars of summary
- Selected card has accent left border

### PostEditor.jsx
Props: posts, activeTab, onTabChange, onPostChange, onCopy, onRegenerate, copied, regenLoading
- Three tabs: LinkedIn, Facebook, X/Twitter
- Textarea for the current tab's post
- Character count with color coding
- "Copy text" button and "Regenerate" button with spinner when regenerating
- Textarea is editable; changes update the posts state via onPostChange

### ShareButtons.jsx
Props: posts, selectedNews, disabled
- Three buttons: LinkedIn, Facebook, X
- Each calls the relevant share util
- Disabled when no news is selected
- Show platform color on hover:
    LinkedIn: #0077b5
    Facebook: #1877f2
    X: #000 / white border

---

## Design — Dark Editorial Theme
Color variables in App.css:

:root {
  --bg: #0a0a0a;
  --surface: #111111;
  --surface2: #1a1a1a;
  --border: #2a2a2a;
  --border2: #333333;
  --text: #f0f0f0;
  --muted: #888888;
  --dim: #444444;
  --accent: #e8ff47;
  --accent-dim: #c8df20;
  --radius: 10px;
  --font-mono: 'Space Mono', monospace;
  --font-sans: 'DM Sans', sans-serif;
}

Import from Google Fonts:
  Space Mono (400, 700)
  DM Sans (300, 400, 500, 600)

Typography rules:
- All headings and labels: Space Mono
- Body text and inputs: DM Sans
- App title: font-size 22px, color var(--accent), letter-spacing -0.5px

Component styling:
- Cards: background var(--surface), border 1px solid var(--border), border-radius var(--radius)
- Active/selected cards: border-color var(--accent), left 3px accent bar
- Inputs: background var(--surface), border var(--border), focus border var(--accent) with box-shadow 0 0 0 3px rgba(232,255,71,0.07)
- Primary button: background var(--accent), color #000, font-weight 600
- Ghost buttons: background var(--surface2), border var(--border), color var(--text)
- Chips: border-radius 30px; active state: background var(--accent), color #000
- Section labels: font-family mono, font-size 11px, text-transform uppercase, letter-spacing 0.1em, color var(--muted)
- Tabs: border-bottom 2px solid transparent; active: border-color var(--accent), color var(--accent)
- Skeleton loader: background var(--surface2) with @keyframes pulse opacity animation

Animations:
- New content appearing: fadeUp (opacity 0→1, translateY 6px→0, 250ms ease)
- Spinner: border-top-color currentColor, 0.65s linear infinite

---

## Error Handling
- If API key is empty when fetching: show inline error "Please enter your Anthropic API key"
- If the Claude API returns an error: display the error message below the fetch button
- If JSON parsing fails: show "Could not parse response, please try again"
- All errors disappear when a new fetch starts

---

## main.jsx
Standard Vite React entry point:
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './App.css'
ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>)

---

## index.html
Standard Vite template. Title: "Tech News Poster"

---

## Notes for Cursor
- Do not install any UI libraries (no MUI, no shadcn, no Chakra)
- Do not use TypeScript unless I ask
- Do not add a backend or proxy server
- The anthropic-dangerous-direct-browser-access header is required and intentional — do not remove it
- Keep all components in separate files as specified
- After generating all files, run: npm install && npm run dev