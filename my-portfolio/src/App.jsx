import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Header from './components/Header';
import Footer from './components/Footer';
import SwallowMark from './components/SwallowMark';
import PalettePicker from './components/PalettePicker';
import Home from './pages/Home';

// Home以外は必要になったときに読み込む（初回表示を軽くする）
const loaders = {
  works: () => import('./pages/Works'),
  workDetail: () => import('./pages/WorkDetail'),
  journal: () => import('./pages/Journal'),
  journalPost: () => import('./pages/JournalPost'),
  about: () => import('./pages/About'),
  contact: () => import('./pages/Contact'),
  notFound: () => import('./pages/NotFound'),
};
const Works = lazy(loaders.works);
const WorkDetail = lazy(loaders.workDetail);
const Journal = lazy(loaders.journal);
const JournalPost = lazy(loaders.journalPost);
const About = lazy(loaders.about);
const Contact = lazy(loaders.contact);
const NotFound = lazy(loaders.notFound);

// ページ移動の帯に出す行き先の名前
function destination(path) {
  if (path === '/') return 'Enta Shigeri';
  const first = path.split('/')[1];
  return { works: 'Works', journal: 'Journal', about: 'About', contact: 'Contact' }[first] || '404';
}

// 帯が右から入って画面を覆い（0.36秒）、少し止まって、左へ抜ける
const WIPE = { duration: 0.85, times: [0, 0.42, 0.58, 1], ease: [0.7, 0, 0.3, 1] };
const COVERED = WIPE.duration * WIPE.times[1];

function Page({ children }) {
  const reduce = useReducedMotion();
  if (reduce) return children;
  return (
    <motion.div
      initial={{ x: 90 }}
      animate={{ x: 0, transition: { duration: 0.6, ease: [0.2, 0.9, 0.2, 1] } }}
      exit={{ x: -90, transition: { duration: COVERED, ease: [0.7, 0, 1, 1] } }}
    >
      {children}
    </motion.div>
  );
}

function RouteWipe({ pathname, count }) {
  if (count === 0) return null; // 最初の表示では出さない
  return (
    <motion.div
      key={count}
      className="wipe"
      aria-hidden="true"
      initial={{ x: '100vw' }}
      animate={{ x: ['100vw', '0vw', '0vw', '-135vw'] }}
      transition={WIPE}
    >
      <span className="wipe__bird">
        <SwallowMark size={150} color="#fff" />
      </span>
      <span className="wipe__name">{destination(pathname)}</span>
    </motion.div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  const reduce = useReducedMotion();
  const prev = useRef(location.pathname);
  const [count, setCount] = useState(0);

  // URLが変わったときだけ帯を出す（最初の表示や、同じページの再描画では出さない）
  useEffect(() => {
    if (prev.current === location.pathname) return;
    prev.current = location.pathname;
    if (reduce) window.scrollTo(0, 0);
    else setCount((n) => n + 1);
  }, [location.pathname, reduce]);

  // 最初の表示が落ち着いたら、他のページを先に読み込んでおく（移動の途中で待たせない）
  useEffect(() => {
    const run = () => Object.values(loaders).forEach((load) => load());
    const id = window.requestIdleCallback ? window.requestIdleCallback(run) : setTimeout(run, 1500);
    return () => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : clearTimeout(id));
  }, []);

  return (
    <>
      {!reduce && <RouteWipe pathname={location.pathname} count={count} />}
      <Suspense fallback={<div className="page-loading" aria-label="読み込み中" />}>
        {/* 帯が画面を覆ったタイミングで古いページが消え、上までスクロールしてから新しいページを出す */}
        <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo(0, 0)}>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Page><Home /></Page>} />
            <Route path="/works" element={<Page><Works /></Page>} />
            <Route path="/works/:id" element={<Page><WorkDetail /></Page>} />
            <Route path="/journal" element={<Page><Journal /></Page>} />
            <Route path="/journal/:slug" element={<Page><JournalPost /></Page>} />
            <Route path="/about" element={<Page><About /></Page>} />
            <Route path="/contact" element={<Page><Contact /></Page>} />
            <Route path="*" element={<Page><NotFound /></Page>} />
          </Routes>
        </AnimatePresence>
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <a className="skip" href="#main">本文へスキップ</a>
      <Header />
      <main id="main">
        <AnimatedRoutes />
      </main>
      <Footer />
      {import.meta.env.DEV && <PalettePicker />}
    </BrowserRouter>
  );
}
