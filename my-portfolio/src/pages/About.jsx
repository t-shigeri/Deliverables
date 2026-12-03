import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SwallowMark from '../components/SwallowMark';
import PageHero from '../components/PageHero';

const values = [
  ['体験から逆算', 'ユーザーがどう感じるかを起点に、UIを組み立てます。'],
  ['アニメーション設計', '目立たせるより、伝わる・気持ちいい動きを選びます。'],
  ['チームでの調整', 'UIの方向性をまとめ、統一感ある画面に整えるのが得意です。'],
  ['改善の回転', '試作、検証、切り戻しをコミット単位で回して磨きます。'],
];

const tech = [
  ['フロントエンド', 'React / Vite / HTML / CSS / JavaScript'],
  ['3D・アニメーション', 'React Three Fiber / Framer Motion / GSAP'],
  ['そのほかの言語', 'Java / Python'],
  ['開発の道具', 'Git / GitHub / Web API（fetch）'],
];

const timeline = [
  ['2024年', '福岡情報ITクリエイター専門学校 高度技術開発コースに入学'],
  ['2025年', '個人開発でこのポートフォリオの初版をつくる'],
  ['2026年', 'チーム開発で「毒舌家計簿」のAI分析まわりを担当'],
  ['2027年春', '卒業し、福岡でITエンジニアとして働きはじめる予定'],
];

const hobbies = ['ピアノ（最近はじめました）', '読書', '映画', '音楽を聴くこと'];

export default function About() {
  const [gh, setGh] = useState(null);
  useEffect(() => {
    const ctrl = new AbortController();
    fetch('https://api.github.com/users/t-shigeri', { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then(setGh)
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  return (
    <>
      <PageHero title="About">
        <p className="about-name">
          繁里 燕太<span>しげり えんた</span>
        </p>
        <p className="phero__lead">
          名前の「燕」のように、軽く、速く、気持ちよく。<br />
          React を中心に、遊び心あるUIとアニメーションで「触って気持ちいい体験」をつくっています。
        </p>
      </PageHero>

      <section className="band">
        <div className="wrap split">
          <h2>つくる理由</h2>
          <p className="big-text">
            画面を触った瞬間に「楽しい」「使いやすい」と感じてもらえる体験が好きです。
            小さな動き、余白、導線まで含めて、体験としてのUIを意識して開発しています。
          </p>
        </div>
      </section>

      <section className="band band--sky">
        <div className="wrap">
          <h2 className="h2-solo">強み</h2>
          <div className="values">
            {values.map(([t, d]) => (
              <article key={t}><h3>{t}</h3><p>{d}</p></article>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <h2>技術</h2>
          <dl className="tech">
            {tech.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
          </dl>
        </div>
      </section>

      <section className="band band--ink">
        <div className="wrap">
          <h2 className="h2-solo">歩み</h2>
          {/* 年を追うごとに一段ずつ高く。まだ先の予定は点線で描く */}
          <ol className="timeline">
            {timeline.map(([y, t], i) => (
              <li key={y} style={{ '--i': i }} className={i === timeline.length - 1 ? 'is-future' : undefined}>
                {i === timeline.length - 1 && <SwallowMark size={64} color="#fff" className="timeline__bird" />}
                <span>{y}</span>
                <p>{t}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <h2>趣味</h2>
          <div>
            <ul className="hobbies">{hobbies.map((h) => <li key={h}>{h}</li>)}</ul>
            <p className="muted">趣味の記録は <Link to="/journal">Journal</Link> にも書いています。</p>
          </div>
        </div>
      </section>

      <section className="band band--sky">
        <div className="wrap split">
          <h2>GitHub</h2>
          <a className="gh-card" href="https://github.com/t-shigeri" target="_blank" rel="noopener noreferrer">
            {gh?.avatar_url ? <img src={gh.avatar_url} alt="" width="72" height="72" /> : <span className="gh-card__ph" />}
            <span className="gh-card__body">
              <strong>{gh?.name || 't-shigeri'}</strong>
              <span>@t-shigeri</span>
              {gh && <span className="gh-card__stats">公開リポジトリ {gh.public_repos} ・ フォロワー {gh.followers}</span>}
            </span>
            <span className="gh-card__go">GitHubを開く</span>
          </a>
        </div>
      </section>
    </>
  );
}
