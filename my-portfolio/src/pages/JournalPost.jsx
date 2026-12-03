import { Link, useParams } from 'react-router-dom';
import { marked } from 'marked';
import { posts, formatDate, typeLabel } from '../lib/journal';
import YouTube from '../components/YouTube';
import NotFound from './NotFound';

export default function JournalPost() {
  const { slug } = useParams();
  const post = posts.find((p) => p.slug === slug);
  if (!post) return <NotFound />;
  return (
    <article className="band page-top">
      <div className="wrap post">
        <Link className="back" to="/journal">Journal一覧へ戻る</Link>
        <header className="post__head">
          <p className="post-card__meta">
            <span className={`chip chip--${post.type}`}>{typeLabel[post.type]}</span>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            {post.draft && <span className="chip chip--draft">下書き（本番には表示されません）</span>}
          </p>
          <h1>{post.title}</h1>
        </header>
        {post.youtube && <YouTube id={post.youtube} title={post.title} />}
        {post.cover && !post.youtube && <img className="post__cover" src={post.cover} alt="" />}
        <div className="prose" dangerouslySetInnerHTML={{ __html: marked.parse(post.body) }} />
      </div>
    </article>
  );
}
