import { Link } from 'react-router-dom';
import SwallowMark from './SwallowMark';
import SkyNote from './SkyNote';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <SwallowMark size={56} color="#fff" />
          <p>
            繁里 燕太<br />
            <span>福岡でUIとアニメーションをつくっています。</span>
          </p>
        </div>
        <nav className="site-footer__nav" aria-label="フッターメニュー">
          <Link to="/works">Works</Link>
          <Link to="/journal">Journal</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
          <a href="https://github.com/t-shigeri" target="_blank" rel="noopener noreferrer">GitHub</a>
        </nav>
      </div>
      <SkyNote />
      <p className="site-footer__copy">© 2026 Enta Shigeri</p>
    </footer>
  );
}
