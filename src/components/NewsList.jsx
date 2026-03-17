export default function NewsList({ news, selected, onSelect, loading }) {
  if (loading) {
    return (
      <div className="card card-news">
        <div className="section-label">News</div>
        <div className="news-skeleton">
          {[0, 1, 2].map(i => (
            <div key={i} className="news-card skeleton" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="card card-news">
      <div className="section-label">News</div>
      {news.length === 0 ? (
        <p className="muted">No stories yet. Fetch to see the latest.</p>
      ) : (
        <div className="news-list">
          {news.map(item => {
            const isSelected = selected && selected.url === item.url
            return (
              <button
                key={item.url || item.title}
                type="button"
                className={`news-card ${isSelected ? 'news-card-selected' : ''}`}
                onClick={() => onSelect(item)}
              >
                <div className="news-topic-badge">{item.topic}</div>
                <div className="news-title">{item.title}</div>
                <div className="news-summary">
                  {item.summary?.slice(0, 80)}
                  {item.summary && item.summary.length > 80 ? '…' : ''}
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

