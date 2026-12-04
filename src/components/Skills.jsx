import { useState } from 'react';
import { skillCategories } from '../data/portfolioData';
import './Skills.css';

export default function Skills() {
  const [activeIndex, setActiveIndex] = useState('all');

  const visibleCategories =
    activeIndex === 'all'
      ? skillCategories
      : skillCategories.filter((cat) => cat.index === activeIndex);

  return (
    <section id="skills" className="section skills">
      <div className="container">
        <div className="section-header reveal">
          <div className="section-index" aria-hidden="true">02</div>
          <div>
            <div className="section-eyebrow">Technical &amp; Creative Stack</div>
            <h2 className="section-title cinematic-zoom">Skills &amp; Craft</h2>
            <p className="section-lead">
              Languages, backend technologies, design tools, and engineering fundamentals I study and apply.
            </p>
          </div>
        </div>

        <div className="skills__filter reveal" role="tablist" aria-label="Skill category filter">
          <button
            type="button"
            role="tab"
            aria-selected={activeIndex === 'all'}
            className={`skills__filter-btn ${activeIndex === 'all' ? 'is-active' : ''}`}
            onClick={() => setActiveIndex('all')}
          >
            All Disciplines
          </button>
          {skillCategories.map((cat) => (
            <button
              key={cat.index}
              type="button"
              role="tab"
              aria-selected={activeIndex === cat.index}
              className={`skills__filter-btn ${activeIndex === cat.index ? 'is-active' : ''}`}
              onClick={() => setActiveIndex(cat.index)}
            >
              <span>{cat.index}</span>
              <span>{cat.title}</span>
            </button>
          ))}
        </div>

        <div className="skills__grid">
          {visibleCategories.map((category) => (
            <article
              key={category.index}
              className={`skill-card ${activeIndex === 'all' ? 'reveal' : 'is-visible'}`}
            >
              <div className="skill-card__top">
                <span className="skill-card__index">{category.index}</span>
                <span className="skill-card__count">
                  {category.skills.length} {category.skills.length === 1 ? 'Area' : 'Items'}
                </span>
              </div>

              <h3 className="skill-card__title">{category.title}</h3>
              <p className="skill-card__subtitle">{category.subtitle}</p>

              <ul className="skill-card__list">
                {category.skills.map((skill) => (
                  <li key={skill} className="skill-pill">
                    <span className="skill-pill__dot" aria-hidden="true" />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
