import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { works } from '../data/works';
import { posts } from '../lib/journal';
import WorkCard from '../components/WorkCard';
import PostCard from '../components/PostCard';
import SwallowMark from '../components/SwallowMark';

const HeroScene = lazy(() => import('../components/HeroScene'));

const featured = ['dokuzetsu-kakeibo', 'skin-type', 'portfolio'];

function Hero() {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const [active, setActive] = useState(true);

  // ヒーローが画面外に出たら3Dの描画を止めて、電池と処理を節約
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const line = (delay) =>
    reduce ? {} : { initial: { opacity: 0, x: 60, skewX: -12 }, animate: { opacity: 1, x: 0, skewX: 0 }, transition: { delay, duration: 0.7, ease: [0.2, 0.9, 0.2, 1] } };

  return (
    <section className="hero" ref={ref}>
      <Suspense
        fallback={
          <div className="hero__fallback" aria-hidden="true">
            <SwallowMark size={280} color="var(--ink)" />
          </div>
        }
      >
        <HeroScene reduce={!!reduce} active={active} />
      </Suspense>
      <div className="hero__copy">
        <motion.p className="hero__kana" {...line(0.1)}>繁里 燕太</motion.p>
        <h1 className="hero__name">
          <motion.span {...line(0.2)}>Enta</motion.span>
          <motion.span {...line(0.32)}>Shigeri</motion.span>
        </h1>
        <motion.p className="hero__lead" {...line(0.5)}>
          触った瞬間に気持ちいいUIと、意味のある動きをつくる。<br />
          福岡で学ぶ、フロントエンド寄りの専門学生です。
        </motion.p>
        <motion.div className="hero__cta" {...line(0.62)}>
          <Link className="btn btn--solid" to="/works">作品を見る</Link>
          <Link className="btn" to="/journal">Journalを読む</Link>
        </motion.div>
      </div>
      <p className="hero__hint" aria-hidden="true">スクロールで加速</p>
    </section>
  );
}

export default function Home() {
  const picks = featured.map((id) => works.find((w) => w.id === id)).filter(Boolean);
  const latest = posts.slice(0, 3);
  return (
    <>
      <Hero />

      <section className="band">
        <div className="wrap">
          <div className="sec-head">
            <h2>Works</h2>
            <p>チームでも個人でも、画面の「触り心地」を担当してきました。</p>
            <Link className="more" to="/works">すべての作品</Link>
          </div>
          <div className="work-grid work-grid--home">
            {picks.map((w) => (
              <WorkCard key={w.id} work={w} />
            ))}
          </div>
        </div>
      </section>

      <section className="band band--sky">
        <div className="wrap">
          <div className="sec-head">
            <h2>Journal</h2>
            <p>開発の記録、vlog、趣味のこと。</p>
            <Link className="more" to="/journal">すべての記事</Link>
          </div>
          {latest.length ? (
            <div className="post-grid">
              {latest.map((p) => <PostCard key={p.slug} post={p} />)}
            </div>
          ) : (
            <p className="empty">まだ記事がありません。最初の1本を準備中です。</p>
          )}
        </div>
      </section>

      <section className="band band--ink cta">
        <div className="wrap cta__inner">
          <h2>一緒につくりませんか</h2>
          <p>制作のご相談、チーム開発のお誘い、ちょっとした感想まで。</p>
          <Link className="btn btn--throat" to="/contact">メッセージを送る</Link>
        </div>
      </section>
    </>
  );
}
