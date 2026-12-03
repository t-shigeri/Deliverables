import { Link } from 'react-router-dom';
import { formatDate, typeLabel } from '../lib/journal';

export default function PostCard({ post }) {
  const thumb = post.cover || (post.youtube ? `https://i.ytimg.com/vi/${post.youtube}/hqdefault.jpg` : '');
  return (
    <Link to={`/journal/${post.slug}`} className={`post-card post-card--${post.type}`}>
      <div className="post-card__thumb">
        {thumb ? (
          <img src={thumb} alt="" loading="lazy" />
        ) : (
          <span className="post-card__glyph" aria-hidden="true">{typeLabel[post.type]}</span>
        )}
        {post.type === 'vlog' && <span className="post-card__play" aria-hidden="true" />}
      </div>
      <div className="post-card__body">
        <p className="post-card__meta">
          <span className={`chip chip--${post.type}`}>{typeLabel[post.type]}</span>
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          {post.draft && <span className="chip chip--draft">下書き</span>}
        </p>
        <h3>{post.title}</h3>
        {post.summary && <p>{post.summary}</p>}
      </div>
    </Link>
  );
}
