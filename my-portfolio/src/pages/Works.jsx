import { useState } from 'react';
import { Link } from 'react-router-dom';
import { works, kindLabel, statusLabel } from '../data/works';
import PageHero from '../components/PageHero';
import WorkVisual from '../components/WorkVisual';

const filters = [
  ['all', 'すべて', () => true],
  ['solo', '個人', (w) => w.kind === 'solo'],
  ['team', 'チーム', (w) => w.kind === 'team'],
  ['wip', '開発中・設計中', (w) => w.status !== 'live'],
];

export default function Works() {
  const [f, setF] = useState('all');
  const fn = filters.find((x) => x[0] === f)[2];
  const list = works.filter(fn);
  return (
    <>
      <PageHero title="Works" lead="担当した範囲と使った技術を、作品ごとの詳細ページにまとめています。" />
      <section className="band band--after-hero">
        <div className="wrap">
          <div className="filters" role="group" aria-label="作品の絞り込み">
            {filters.map(([key, label, test]) => (
              <button key={key} aria-pressed={f === key} onClick={() => setF(key)}>
                {label}<span>{works.filter(test).length}</span>
              </button>
            ))}
          </div>
          <ul className="flight">
            {list.map((w) => (
              <li key={w.id}>
                <Link className="flight-row" to={`/works/${w.id}`}>
                  <div className="flight-row__media">
                    <WorkVisual work={w} />
                  </div>
                  <div className="flight-row__body">
                    <p className="flight-row__meta">
                      <span className="flight-row__year">{w.year}</span>
                      <span className="chip">{kindLabel[w.kind]}</span>
                      <span className={`chip chip--${w.status}`}>{statusLabel[w.status]}</span>
                    </p>
                    <h2>{w.title}</h2>
                    <p>{w.summary}</p>
                    {w.tech.length > 0 && <p className="flight-row__tech">{w.tech.join(' / ')}</p>}
                    <span className="flight-row__go">詳しく見る</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
