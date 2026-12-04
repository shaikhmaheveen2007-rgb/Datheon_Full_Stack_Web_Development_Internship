import { contactConfig, resolveAssetUrl } from '../config/contactConfig';
import { aboutContent, personalInfo } from '../data/portfolioData';
import './About.css';

export default function About() {
  const portraitUrl = resolveAssetUrl(contactConfig.portrait.path);

  return (
    <section id="about" className="section section--alt about">
      <div className="container">
        <div className="section-header reveal">
          <div className="section-index" aria-hidden="true">01</div>
          <div>
            <div className="section-eyebrow">Profile &amp; Perspective</div>
            <h2 className="section-title cinematic-zoom">About Me</h2>
            <p className="section-lead">
              Combining computer engineering fundamentals with visual craft and collaborative leadership.
            </p>
          </div>
        </div>

        <div className="about__layout">
          <aside className="about__portrait-col reveal">
            <div className="about__portrait-card">
              <div className="about__portrait-stage cinematic-zoom">
                <div className="about__portrait-aura" aria-hidden="true" />
                <img
                  src={portraitUrl}
                  alt={contactConfig.portrait.alt}
                  className="about__portrait-img"
                  loading="lazy"
                />
                <div className="about__portrait-fade" aria-hidden="true" />
              </div>
              <div className="about__meta-strip">
                <div className="about__meta-item">
                  <span className="about__meta-label">Full Name</span>
                  <span className="about__meta-value">{personalInfo.fullName}</span>
                </div>
                <div className="about__meta-item">
                  <span className="about__meta-label">Degree</span>
                  <span className="about__meta-value">{personalInfo.education}</span>
                </div>
                <div className="about__meta-item">
                  <span className="about__meta-label">Institution</span>
                  <span className="about__meta-value">{personalInfo.college}</span>
                </div>
                <div className="about__meta-item">
                  <span className="about__meta-label">Expected Graduation</span>
                  <span className="about__meta-value about__meta-value--accent">
                    {personalInfo.expectedGraduation}
                  </span>
                </div>
              </div>
            </div>
          </aside>

          <div className="about__narrative-col">
            <p className="about__lead reveal">{aboutContent.lead}</p>

            {aboutContent.paragraphs.map((paragraph, index) => (
              <p key={index} className="about__paragraph reveal reveal-delay-1">
                {paragraph}
              </p>
            ))}

            <div className="about__interests reveal reveal-delay-2">
              <span className="about__interests-label">Focus Areas</span>
              <div className="about__interests-list">
                {personalInfo.interests.map((interest) => (
                  <span key={interest} className="about__interest-tag">
                    {interest}
                  </span>
                ))}
              </div>
            </div>

            <div className="about__pillars">
              {aboutContent.pillars.map((pillar, idx) => (
                <article
                  key={pillar.index}
                  className={`about__pillar reveal reveal-delay-${Math.min(idx + 1, 3)}`}
                >
                  <span className="about__pillar-index">{pillar.index}</span>
                  <h3 className="about__pillar-title">{pillar.title}</h3>
                  <p className="about__pillar-desc">{pillar.description}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
