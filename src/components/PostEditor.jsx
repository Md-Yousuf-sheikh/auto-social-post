const LIMITS = {
  linkedin: 3000,
  facebook: 63206,
  x: 280
}

const TAB_LABELS = {
  linkedin: 'LinkedIn',
  facebook: 'Facebook',
  x: 'X / Twitter'
}

export default function PostEditor({
  posts,
  activeTab,
  onTabChange,
  onPostChange,
  onCopy,
  onRegenerate,
  copied,
  regenLoading
}) {
  const text = posts[activeTab] || ''
  const limit = LIMITS[activeTab]
  const count = text.length
  const ratio = limit ? count / limit : 0

  let countClass = 'count-ok'
  if (ratio >= 0.9 && ratio <= 1) {
    countClass = 'count-warn'
  } else if (ratio > 1) {
    countClass = 'count-error'
  }

  return (
    <div className="card card-editor">
      <div className="section-label">Post</div>

      <div className="tabs">
        {Object.keys(TAB_LABELS).map(key => (
          <button
            key={key}
            type="button"
            className={`tab ${activeTab === key ? 'tab-active' : ''}`}
            onClick={() => onTabChange(key)}
          >
            {TAB_LABELS[key]}
          </button>
        ))}
      </div>

      <textarea
        className="textarea"
        value={text}
        onChange={e => onPostChange(activeTab, e.target.value)}
        placeholder="Select a news item to generate posts..."
      />

      <div className="editor-footer">
        <div className={`char-count ${countClass}`}>
          {count} / {limit} characters
        </div>
        <div className="editor-actions">
          <button
            type="button"
            className="btn-ghost"
            onClick={onRegenerate}
            disabled={regenLoading}
          >
            {regenLoading ? <span className="spinner" /> : 'Regenerate'}
          </button>
          <button type="button" className="btn-primary" onClick={onCopy}>
            {copied ? 'Copied!' : 'Copy text'}
          </button>
        </div>
      </div>
    </div>
  )
}

