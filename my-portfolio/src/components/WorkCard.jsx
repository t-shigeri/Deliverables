import { Link } from 'react-router-dom';
import WorkVisual from './WorkVisual';
import { kindLabel, statusLabel } from '../data/works';

export default function WorkCard({ work }) {
  return (
    <Link to={`/works/${work.id}`} className="work-card">
      <div className="work-card__media">
        <WorkVisual work={work} />
        <span className="work-card__sweep" aria-hidden="true" />
      </div>
      <div className="work-card__body">
        <div className="chips">
          <span className="chip">{kindLabel[work.kind]}</span>
          <span className={`chip chip--${work.status}`}>{statusLabel[work.status]}</span>
        </div>
        <h3>{work.title}</h3>
        <p>{work.summary}</p>
        {work.tech.length > 0 && <p className="work-card__tech">{work.tech.join(' / ')}</p>}
      </div>
    </Link>
  );
}
