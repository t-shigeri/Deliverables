import { Link, useParams } from 'react-router-dom';
import { works, kindLabel, statusLabel } from '../data/works';
import WorkVisual from '../components/WorkVisual';
import NotFound from './NotFound';

export default function WorkDetail() {
  const { id } = useParams();
  const i = works.findIndex((w) => w.id === id);
  if (i < 0) return <NotFound />;
  const w = works[i];
  const next = works[(i + 1) % works.length];

  return (
    <article className="band page-top">
      <div className="wrap detail">
        <Link className="back" to="/works">Works一覧へ戻る</Link>
        <header className="detail__head">
          <div className="chips">
            <span className="chip">{kindLabel[w.kind]}</span>
            <span className={`chip chip--${w.status}`}>{statusLabel[w.status]}</span>
          </div>
          <h1>{w.title}</h1>
          <p className="detail__summary">{w.summary}</p>
        </header>

        <div className="detail__media">
          <WorkVisual work={w} />
        </div>

        <div className="detail__grid">
          <dl className="detail__meta">
            <div><dt>種類</dt><dd>{kindLabel[w.kind]}開発</dd></div>
            <div><dt>年</dt><dd>{w.year}</dd></div>
            {w.tech.length > 0 && <div><dt>技術</dt><dd>{w.tech.join(' / ')}</dd></div>}
            {(w.links.demo || w.links.repo) && (
              <div>
                <dt>リンク</dt>
                <dd className="detail__links">
                  {w.links.demo && <a href={w.links.demo} target="_blank" rel="noopener noreferrer">サイトを開く</a>}
                  {w.links.repo && <a href={w.links.repo} target="_blank" rel="noopener noreferrer">コードを見る</a>}
                </dd>
              </div>
            )}
          </dl>
          <div className="detail__text">
            {w.role && (
              <>
                <h2>担当したこと</h2>
                <p>{w.role}</p>
              </>
            )}
            {w.highlights.length > 0 && (
              <>
                <h2>ポイント</h2>
                <ul>{w.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
              </>
            )}
            {!w.role && w.highlights.length === 0 && <p className="empty">詳しい紹介を準備中です。</p>}
          </div>
        </div>

        <Link className="next-work" to={`/works/${next.id}`}>
          <span>次の作品</span>
          <strong>{next.title}</strong>
        </Link>
      </div>
    </article>
  );
}
