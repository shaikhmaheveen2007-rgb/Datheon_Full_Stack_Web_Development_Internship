import { achievementsData } from '../data/portfolioData';
import './Achievements.css';

export default function Achievements() {
  return (
    <section id="achievements" className="section section--alt achievements">
      <div className="container">
        <div className="section-header reveal">
          <div className="section-index" aria-hidden="true">05</div>
          <div>
            <div className="section-eyebrow">Participation &amp; Involvement</div>
            <h2 className="section-title cinematic-zoom">Achievements &amp; Activities</h2>
            <p className="section-lead">
              Hackathons, technical events, athletics, and creative teamwork that shaped my college journey.
            </p>
          </div>
        </div>

        <div className="achievements__grid">
          {achievementsData.map((item) => (
            <article key={item.index} className="achievement-card reveal">
              <div className="achievement-card__top">
                <span className="achievement-card__index">{item.index}</span>
                <span className="achievement-card__tag">{item.tag}</span>
              </div>
              <h3 className="achievement-card__title">{item.title}</h3>
              <p className="achievement-card__desc">{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
