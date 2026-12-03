import { useEffect, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import SwallowMark from './SwallowMark';

const nav = [
  ['/works', 'Works'],
  ['/journal', 'Journal'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}>
      <div className="site-header__inner">
        <Link to="/" className="brand" aria-label="ホームへ">
          <SwallowMark size={42} color="var(--ink)" />
          <span>Enta Shigeri</span>
        </Link>
        <button
          className="menu-btn"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="menu-btn__bars" aria-hidden="true" />
          <span className="sr">{open ? 'メニューを閉じる' : 'メニューを開く'}</span>
        </button>
        <nav id="site-nav" className="site-nav" aria-label="メインメニュー">
          {nav.map(([to, label]) => (
            <NavLink key={to} to={to}>
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
