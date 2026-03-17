Map response.articles to [{ title, summary: description, topic: 'News', url }]

---

### 4. New component: src/components/SettingsPanel.jsx

This is a full settings drawer/panel. Props: settings, onChange, onClose

Settings object shape:
```js
{
  aiProvider: 'gemini',         // selected AI provider id
  aiModel: 'gemini-2.0-flash',  // selected model for that provider
  apiKeys: {                    // one key per provider id
    claude: '',
    gemini: '',
    groq: '',
    openrouter: '',
  },
  newsProvider: 'builtin',      // selected news provider id
  newsApiKeys: {                // one key per news provider id
    newsapi: '',
    gnews: '',
  }
}
```

UI layout:

**Section 1 — AI Provider**
- Label: "AI Provider"
- Row of 4 provider cards (one per AI_PROVIDERS entry)
- Each card shows: provider name, freeLabel badge if present
- Selected card has accent border and background tint
- Below the cards: show the key input only for the selected provider
  - Password input with show/hide toggle
  - Placeholder from provider config
  - Link: "Get free API key →" that opens provider.keyLink in new tab
  - If provider has models array with more than 1 model: show a model selector dropdown below the key input

**Section 2 — News Source**
- Label: "News Source"  
- Row of 3 news provider cards
- If selected news provider requiresKey is true: show key input below with link
- If selected is 'builtin': show info text "Uses your selected AI provider's web search. Works best with Claude or Gemini."

**Section 3 — Status row at bottom**
- Show a green dot + "Ready" if the active AI provider has a key entered
- Show a red dot + "Missing AI key" if not
- Show yellow dot + "Using AI search" if news provider is builtin
- Show green dot + "NewsAPI connected" etc if news key is present

The panel itself: fixed overlay on mobile, slide-in drawer on desktop. Has a close button (×) at top right. All changes call onChange immediately (no save button needed — it's live).

---

### 5. Update App.jsx

Add state:
```js
const [settings, setSettings] = useState(() => {
  const saved = localStorage.getItem('app_settings');
  return saved ? JSON.parse(saved) : {
    aiProvider: 'gemini',
    aiModel: 'gemini-2.0-flash',
    apiKeys: { claude: '', gemini: '', groq: '', openrouter: '' },
    newsProvider: 'builtin',
    newsApiKeys: { newsapi: '', gnews: '' },
  };
});
const [showSettings, setShowSettings] = useState(false);
```

Save to localStorage whenever settings change:
```js
useEffect(() => {
  localStorage.setItem('app_settings', JSON.stringify(settings));
}, [settings]);
```

Replace the old ApiKeyInput component with a Settings button in the header:
- Button label: "⚙ Settings"  
- Shows a dot indicator: green if active provider has a key, red if not
- Clicking opens the SettingsPanel

Update fetchNews to use:
- fetchNewsFromProvider(settings.newsProvider, settings.newsApiKeys[settings.newsProvider], [...topics], settings.aiProvider, settings.aiModel, settings.apiKeys[settings.aiProvider])

Update generatePosts to use:
- callAI(settings.aiProvider, settings.aiModel, settings.apiKeys[settings.aiProvider], messages, false)

Show an inline warning banner (not an error) if no AI key is set when user opens the app:
"No API key set. Click ⚙ Settings to add one."

---

### 6. Remove src/components/ApiKeyInput.jsx

It is replaced by the Settings panel. Delete the file and remove all imports.

---

## Design rules (keep the same dark theme)

Settings panel background: var(--surface) with border-right or bottom depending on layout.
Provider cards: same style as news cards — border, border-radius, cursor pointer.
Selected provider card: border-color var(--accent), background tint rgba(232,255,71,0.06).
Free label badge: small pill, green tint background, green text.
Section headings inside settings: same mono uppercase label style as the rest of the app.
Key input inside settings: same input style as existing inputs.
Show/hide toggle: plain text button "Show" / "Hide" aligned right inside the input.
Model dropdown: same background/border as inputs, full width, styled to match theme.
Overlay (mobile): background rgba(0,0,0,0.6), z-index 100.
Panel (desktop): fixed right side, width 380px, full height, z-index 100, slide in from right with CSS transition transform translateX.

---

## Notes for Cursor

- Do not change anything in the news fetching or post generation logic except to route through the new provider utilities
- Keep all existing components (NewsList, PostEditor, ShareButtons, TopicPicker) exactly as they are
- The settings state is the single source of truth — no separate apiKey state in App.jsx anymore
- Always show the model selector when a provider has more than 1 model option
- Do not use any external UI libraries
- After all changes: npm run dev should work with zero errors