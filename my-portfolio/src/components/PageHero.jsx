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

// 季節の舞うもの（桜・紅葉・雪・カモメ）。形と色は styles.css の data-season で決まる
// [横の位置%, 落ちる秒数, 開始のずれ秒, 大きさ, 回転]
const flakes = [
  [4, 11, -2, 1, 220], [12, 14, -9, 0.7, -160], [19, 9, -5, 0.9, 300], [27, 13, -1, 0.6, -240],
  [34, 10, -7, 1.1, 180], [41, 15, -12, 0.8, -320], [48, 12, -4, 0.65, 260], [55, 9.5, -8, 1, -200],
  [62, 13.5, -3, 0.75, 340], [69, 11, -10, 0.9, -280], [76, 14, -6, 0.6, 200], [83, 10.5, -11, 1.05, -180],
  [90, 12.5, -2.5, 0.7, 300], [96, 9, -7.5, 0.85, -260],
];

export default function PageHero({ title, lead, kicker, size = 'xl', overlap = false, children }) {
  return (
    <header className={`phero phero--${size}${overlap ? ' phero--overlap' : ''}`}>
      <div className="phero__wind" aria-hidden="true">
        {winds.map(([t, w, d, dl], i) => (
          <span key={i} style={{ '--t': `${t}%`, '--w': `${w}vw`, '--d': `${d}s`, '--dl': `${dl}s` }} />
        ))}
      </div>
      <div className="phero__season" aria-hidden="true">
        {flakes.map(([x, d, dl, s, r], i) => (
          <i key={i} style={{ '--x': `${x}%`, '--d': `${d}s`, '--dl': `${dl}s`, '--s': s, '--r': `${r}deg` }} />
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
