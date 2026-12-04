import { useEffect, useState } from 'react';
import './Preloader.css';

export default function Preloader() {
  const [phase, setPhase] = useState('active'); // 'active' -> 'exiting' -> 'done'

  useEffect(() => {
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setPhase('done');
      return undefined;
    }

    const exitTimer = window.setTimeout(() => setPhase('exiting'), 950);
    const doneTimer = window.setTimeout(() => setPhase('done'), 1600);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      className={`preloader ${phase === 'exiting' ? 'preloader--exit' : ''}`}
      aria-hidden="true"
    >
      <div className="preloader__inner">
        <div className="preloader__eyebrow">PORTFOLIO // EDITION 2026</div>
        <div className="preloader__name">
          <span>MAHEVEEN</span>{' '}
          <span className="preloader__accent">SHAIKH</span>
        </div>
        <div className="preloader__bar-track">
          <div className="preloader__bar-fill" />
        </div>
      </div>
    </div>
  );
}
