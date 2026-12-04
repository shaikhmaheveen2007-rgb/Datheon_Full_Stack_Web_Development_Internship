import { useEffect, useRef } from 'react';
import { ArrowDownRight, Download } from 'lucide-react';
import { contactConfig, resolveAssetUrl } from '../config/contactConfig';
import { personalInfo } from '../data/portfolioData';
import './Hero.css';

export default function Hero() {
  const frameRef = useRef(null);
  const portraitUrl = resolveAssetUrl(contactConfig.portrait.path);
  const resumeUrl = resolveAssetUrl(contactConfig.resume.path);

  // Subtle pointer & scroll parallax on the editorial portrait stage
  useEffect(() => {
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const handleMove = (e) => {
      if (!frameRef.current || window.innerWidth < 900) return;
      const rect = frameRef.current.getBoundingClientRect();
      const relX = (e.clientX - (rect.left + rect.width / 2)) / window.innerWidth;
      const relY = (e.clientY - (rect.top + rect.height / 2)) / window.innerHeight;
      frameRef.current.style.setProperty('--px', `${(relX * 14).toFixed(2)}px`);
      frameRef.current.style.setProperty('--py', `${(relY * 14).toFixed(2)}px`);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, []);

  return (
    <section id="home" className="hero">
      {/* Ambient cinematic light sweep & vertical framing lines */}
      <div className="hero__cinema-sweep" aria-hidden="true" />
      <div className="hero__backdrop-line" aria-hidden="true" />

      <div className="container hero__grid">
        <div className="hero__content">
          <div className="hero__eyebrow hero-anim hero-anim--1">
            <span className="hero__dot" aria-hidden="true" />
            <span>
              {personalInfo.college} · Class of {personalInfo.expectedGraduation}
            </span>
          </div>

          <h1 className="hero__title" aria-label={personalInfo.displayName}>
            <span className="hero__title-mask">
              <span className="hero__title-line hero__title-line--drift hero-anim hero-anim--2">
                MAHEVEEN
              </span>
            </span>
            <span className="hero__title-mask">
              <span className="hero__title-line hero__title-line--accent hero__title-line--drift-delay hero-anim hero-anim--3">
                SHAIKH<span className="hero__title-period">.</span>
              </span>
            </span>
          </h1>

          <p className="hero__role hero-anim hero-anim--4">
            {personalInfo.headline}
          </p>

          <p className="hero__tagline hero-anim hero-anim--4">
            &ldquo;{personalInfo.tagline}&rdquo;
          </p>

          <p className="hero__intro hero-anim hero-anim--5">
            {personalInfo.heroIntro}
          </p>

          <div className="hero__actions hero-anim hero-anim--6">
            <a href="#projects" className="btn btn--primary">
              <span>Explore My Work</span>
              <ArrowDownRight size={17} />
            </a>

            {contactConfig.resume.available && (
              <a
                href={resumeUrl}
                download={contactConfig.resume.downloadFileName}
                className="btn btn--outline"
              >
                <Download size={16} />
                <span>Download Resume</span>
              </a>
            )}
          </div>
        </div>

        <div className="hero__visual hero-anim hero-anim--4" ref={frameRef}>
          <div className="hero__frame-backdrop" aria-hidden="true" />
          <figure className="hero__portrait-frame">
            <div className="hero__portrait-stage">
              <div className="hero__portrait-aura" aria-hidden="true" />
              <span className="hero__corner hero__corner--tl" aria-hidden="true" />
              <span className="hero__corner hero__corner--br" aria-hidden="true" />
              <img
                src={portraitUrl}
                alt={contactConfig.portrait.alt}
                className="hero__portrait-img"
                loading="eager"
                decoding="async"
              />
              <div className="hero__portrait-fade" aria-hidden="true" />
            </div>
            <figcaption className="hero__portrait-caption">
              <span>{personalInfo.fullName}</span>
              <span className="hero__caption-tag">FULL STACK · UI/UX</span>
            </figcaption>
          </figure>
        </div>
      </div>

      <a
        href="#about"
        className="hero__scroll"
        aria-label="Scroll down to About section"
      >
        <span className="hero__scroll-text">Scroll</span>
        <span className="hero__scroll-line" aria-hidden="true" />
      </a>
    </section>
  );
}
