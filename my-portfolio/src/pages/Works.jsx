import { useState } from 'react';
import { works } from '../data/works';
import WorkCard from '../components/WorkCard';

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
    <section className="band page-top">
      <div className="wrap">
        <header className="page-head">
          <h1>Works</h1>
          <p>担当した範囲と、使った技術をそれぞれの詳細にまとめています。</p>
        </header>
        <div className="filters" role="group" aria-label="作品の絞り込み">
          {filters.map(([key, label, test]) => (
            <button key={key} aria-pressed={f === key} onClick={() => setF(key)}>
              {label}<span>{works.filter(test).length}</span>
            </button>
          ))}
        </div>
        <div className="work-grid">
          {list.map((w) => <WorkCard key={w.id} work={w} />)}
        </div>
      </div>
    </section>
  );
}
