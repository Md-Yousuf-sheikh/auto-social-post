const ALL_TOPICS = ['Expo', 'React Native', 'React', 'Next.js', 'TypeScript', 'Bun', 'Vite']

export default function TopicPicker({ topics, onToggle }) {
  return (
    <div className="card card-topics">
      <div className="section-label">Topics</div>
      <div className="chip-row">
        {ALL_TOPICS.map(topic => {
          const active = topics.has(topic)
          return (
            <button
              key={topic}
              type="button"
              className={`chip ${active ? 'chip-active' : ''}`}
              onClick={() => onToggle(topic)}
            >
              {topic}
            </button>
          )
        })}
      </div>
    </div>
  )
}

