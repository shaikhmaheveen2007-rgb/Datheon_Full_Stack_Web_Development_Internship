import { experienceTimeline } from '../data/portfolioData';
import './Experience.css';

export default function Experience() {
  return (
    <section id="experience" className="section experience">
      <div className="container">
        <div className="section-header reveal">
          <div className="section-index" aria-hidden="true">04</div>
          <div>
            <div className="section-eyebrow">Campus &amp; Learning Journey</div>
            <h2 className="section-title cinematic-zoom">Experience &amp; Leadership</h2>
            <p className="section-lead">
              Creative leadership across student technical chapters, campus event publicity, and structured Data Science training.
            </p>
          </div>
        </div>

        <div className="timeline">
          {experienceTimeline.map((item, idx) => (
            <article key={item.id} className="timeline__item reveal">
              <div className="timeline__marker" aria-hidden="true">
                <span className="timeline__dot" />
                <span className="timeline__num">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>

              <div className="timeline__meta">
                <span className="timeline__period">{item.period}</span>
                <span className="timeline__category">{item.category}</span>
              </div>

              <div className="timeline__card">
                <div className="timeline__card-head">
                  <h3 className="timeline__role">{item.role}</h3>
                  <span className="timeline__org">{item.organization}</span>
                </div>
                <ul className="timeline__highlights">
                  {item.highlights.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
