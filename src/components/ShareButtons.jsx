import { shareToFacebook, shareToLinkedIn, shareToX } from '../utils/share'

export default function ShareButtons({ posts, selectedNews, disabled }) {
  const url = selectedNews?.url || ''

  return (
    <div className="card card-share">
      <div className="section-label">Share</div>
      <div className="share-row">
        <button
          type="button"
          className="btn-ghost share-linkedin"
          disabled={disabled}
          onClick={() => shareToLinkedIn(url)}
        >
          LinkedIn
        </button>
        <button
          type="button"
          className="btn-ghost share-facebook"
          disabled={disabled}
          onClick={() => shareToFacebook(url, posts.facebook || '')}
        >
          Facebook
        </button>
        <button
          type="button"
          className="btn-ghost share-x"
          disabled={disabled}
          onClick={() => shareToX(posts.x || '')}
        >
          X
        </button>
      </div>
    </div>
  )
}

