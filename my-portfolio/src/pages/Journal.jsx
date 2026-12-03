import { useState } from 'react';
import { Link } from 'react-router-dom';
import { posts, typeLabel, formatDate } from '../lib/journal';
import PageHero from '../components/PageHero';
import PostCard from '../components/PostCard';

const tabs = [['all', 'すべて'], ...Object.entries(typeLabel)];

function thumbOf(post) {
  return post.cover || (post.youtube ? `https://i.ytimg.com/vi/${post.youtube}/hqdefault.jpg` : '');
}

// いちばん新しい記事を大きく見せる
function FeaturePost({ post }) {
  const thumb = thumbOf(post);
  return (
    <Link to={`/journal/${post.slug}`} className={`post-feature post-card--${post.type}`}>
      <div className="post-feature__thumb post-card__thumb">
        {thumb ? (
          <img src={thumb} alt="" />
        ) : (
          <span className="post-card__glyph" aria-hidden="true">{typeLabel[post.type]}</span>
        )}
        {post.type === 'vlog' && <span className="post-card__play" aria-hidden="true" />}
      </div>
      <div className="post-feature__body">
        <p className="post-card__meta">
          <span className={`chip chip--${post.type}`}>{typeLabel[post.type]}</span>
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          {post.draft && <span className="chip chip--draft">下書き</span>}
        </p>
        <h2>{post.title}</h2>
        {post.summary && <p>{post.summary}</p>}
        <span className="flight-row__go">読む</span>
      </div>
    </Link>
  );
}

export default function Journal() {
  const [t, setT] = useState('all');
  const list = t === 'all' ? posts : posts.filter((p) => p.type === t);
  const [head, ...rest] = list;
  return (
    <>
      <PageHero title="Journal" lead="開発のこと、動画、趣味のこと。思いついたときに書いています。" />
      <section className="band band--after-hero">
        <div className="wrap">
          <div className="filters" role="group" aria-label="記事の種類">
            {tabs.map(([key, label]) => (
              <button key={key} aria-pressed={t === key} onClick={() => setT(key)}>
                {label}<span>{key === 'all' ? posts.length : posts.filter((p) => p.type === key).length}</span>
              </button>
            ))}
          </div>
          {head ? (
            <>
              <FeaturePost post={head} />
              {rest.length > 0 && (
                <div className="post-grid post-grid--rest">
                  {rest.map((p) => <PostCard key={p.slug} post={p} />)}
                </div>
              )}
            </>
          ) : (
            <p className="empty">この種類の記事はまだありません。</p>
          )}
        </div>
      </section>
    </>
  );
}
