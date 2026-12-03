import SwallowMark from './SwallowMark';

// 下層ページ共通の見出し。空のグラデーションに風の線が流れ、
// 燕が右から左へ横切ったあとを追ってタイトルの文字が塗られていく。
// [上からの位置%, 長さvw, 1周の秒数, 開始のずれ秒]
const winds = [
  [14, 34, 7.5, -1],
  [27, 20, 9.5, -4],
  [39, 44, 6.4, -2.2],
  [55, 26, 8.6, -6],
  [66, 48, 7.2, -3.1],
  [78, 22, 10, -7.5],
  [88, 38, 6.9, -5.2],
];

export default function PageHero({ title, lead, kicker, size = 'xl', overlap = false, children }) {
  return (
    <header className={`phero phero--${size}${overlap ? ' phero--overlap' : ''}`}>
      <div className="phero__wind" aria-hidden="true">
        {winds.map(([t, w, d, dl], i) => (
          <span key={i} style={{ '--t': `${t}%`, '--w': `${w}vw`, '--d': `${d}s`, '--dl': `${dl}s` }} />
        ))}
      </div>
      <div className="wrap phero__inner">
        {kicker && <div className="phero__kicker">{kicker}</div>}
        <div className="phero__titlebox">
          <h1 className="phero__title" data-text={title}>
            <span>{title}</span>
          </h1>
          <SwallowMark size={96} color="var(--ink)" className="phero__bird" />
        </div>
        {lead && <p className="phero__lead">{lead}</p>}
        {children}
      </div>
    </header>
  );
}
