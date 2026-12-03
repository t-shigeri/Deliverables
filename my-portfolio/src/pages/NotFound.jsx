import { Link } from 'react-router-dom';
import SwallowMark from '../components/SwallowMark';

export default function NotFound() {
  return (
    <section className="band page-top notfound">
      <div className="wrap">
        <SwallowMark size={120} color="var(--ink)" />
        <h1>ページが見つかりません</h1>
        <p>燕はもう飛び去ったようです。URLが合っているか確かめるか、トップから探してください。</p>
        <Link className="btn btn--solid" to="/">トップへ戻る</Link>
      </div>
    </section>
  );
}
