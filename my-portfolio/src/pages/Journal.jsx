import { useState } from 'react';
import { posts, typeLabel } from '../lib/journal';
import PostCard from '../components/PostCard';

const tabs = [['all', 'すべて'], ...Object.entries(typeLabel)];

export default function Journal() {
  const [t, setT] = useState('all');
  const list = t === 'all' ? posts : posts.filter((p) => p.type === t);
  return (
    <section className="band page-top">
      <div className="wrap">
        <header className="page-head">
          <h1>Journal</h1>
          <p>開発のこと、動画、趣味のこと。思いついたときに書いています。</p>
        </header>
        <div className="filters" role="group" aria-label="記事の種類">
          {tabs.map(([key, label]) => (
            <button key={key} aria-pressed={t === key} onClick={() => setT(key)}>
              {label}<span>{key === 'all' ? posts.length : posts.filter((p) => p.type === key).length}</span>
            </button>
          ))}
        </div>
        {list.length ? (
          <div className="post-grid">
            {list.map((p) => <PostCard key={p.slug} post={p} />)}
          </div>
        ) : (
          <p className="empty">この種類の記事はまだありません。</p>
        )}
      </div>
    </section>
  );
}
