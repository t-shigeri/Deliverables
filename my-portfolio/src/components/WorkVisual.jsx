// 作品のサムネイル。image があれば画像、無ければ motif ごとのイラストを描く。
const streaks = (
  <g stroke="#fff" strokeLinecap="round" opacity=".55">
    <line x1="-20" y1="40" x2="120" y2="24" strokeWidth="1.2" />
    <line x1="10" y1="160" x2="260" y2="132" strokeWidth="1" />
    <line x1="160" y1="210" x2="340" y2="190" strokeWidth="1.4" />
  </g>
);

const motifs = {
  chart: (
    <>
      <rect width="320" height="220" fill="var(--wing)" />
      {streaks}
      {[40, 72, 54, 96, 30].map((h, i) => (
        <rect key={i} x={70 + i * 36} y={170 - h} width="22" height={h} rx="3" fill={i === 3 ? 'var(--throat)' : 'var(--sky)'} />
      ))}
      <path d="M190 34 h96 a10 10 0 0 1 10 10 v30 a10 10 0 0 1 -10 10 h-58 l-16 14 v-14 h-22 a10 10 0 0 1 -10 -10 v-30 a10 10 0 0 1 10 -10z" fill="#fff" />
      <path d="M206 52 h64 M206 66 h40" stroke="var(--deep)" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  map: (
    <>
      <rect width="320" height="220" fill="var(--sky)" />
      <g stroke="var(--sky-deep)" strokeWidth="10">
        <path d="M-10 70 L330 40" /><path d="M-10 160 L330 120" /><path d="M90 -10 L130 230" /><path d="M220 -10 L250 230" />
      </g>
      {streaks}
      <path d="M160 52 a30 30 0 0 1 30 30 c0 24 -30 56 -30 56 s-30 -32 -30 -56 a30 30 0 0 1 30 -30z" fill="var(--ink)" />
      <circle cx="160" cy="82" r="11" fill="var(--throat)" />
      <ellipse cx="160" cy="146" rx="22" ry="5" fill="var(--ink)" opacity=".2" />
    </>
  ),
  swallow: (
    <>
      <rect width="320" height="220" fill="var(--deep)" />
      {streaks}
      <g transform="translate(168 112) rotate(-14) scale(3.4)">
        <path d="M-28 -1 C-16 -6 -6 -6 1 -4 L27 -19 C20 -7 13 -1 8 2 L26 16 L11 7 L6 9 C-4 11 -17 7 -28 -1Z" fill="#fff" />
        <path d="M-28 -1 C-23 0 -19 2 -17 6 C-22 6 -26 3 -28 -1Z" fill="var(--throat)" />
      </g>
    </>
  ),
  drop: (
    <>
      <rect width="320" height="220" fill="var(--blush)" />
      {streaks}
      {[64, 46, 28].map((r, i) => (
        <circle key={r} cx="160" cy="112" r={r} fill="none" stroke={i === 1 ? 'var(--throat)' : 'var(--ink)'} strokeWidth={i === 1 ? 4 : 2} />
      ))}
      <path d="M160 92 c0 0 -14 16 -14 26 a14 14 0 0 0 28 0 c0 -10 -14 -26 -14 -26z" fill="var(--ink)" />
    </>
  ),
  sprout: (
    <>
      <rect width="320" height="220" fill="#dfe9d8" />
      {streaks}
      {Array.from({ length: 48 }, (_, i) => {
        const x = 40 + (i % 12) * 22, y = 40 + Math.floor(i / 12) * 22 + (i % 12) * 6;
        return <circle key={i} cx={x} cy={y} r="3" fill="#7a9a6e" opacity={0.3 + ((i * 7) % 10) / 14} />;
      })}
      <path d="M200 176 v-46" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
      <path d="M200 140 c-30 -4 -36 -26 -36 -26 c26 -4 36 10 36 26z M200 132 c24 -2 32 -22 32 -22 c-22 -4 -32 8 -32 22z" fill="#2f6b3c" />
      <circle cx="200" cy="96" r="7" fill="var(--throat)" />
    </>
  ),
};

export default function WorkVisual({ work, className = '' }) {
  if (work.image) {
    return <img className={`work-visual ${className}`} src={work.image} alt={`${work.title}の画面`} loading="lazy" />;
  }
  return (
    <svg className={`work-visual ${className}`} viewBox="0 0 320 220" role="img" aria-label={`${work.title}のイメージ`} preserveAspectRatio="xMidYMid slice">
      {motifs[work.motif] || motifs.swallow}
    </svg>
  );
}
