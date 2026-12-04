import { useMemo } from 'react';
import { navLinks } from './data/portfolioData';
import {
  useActiveSection,
  useCinematicScroll,
  useScrollReveal,
  useTheme,
} from './hooks/usePortfolioHooks';
import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Experience from './components/Experience';
import Achievements from './components/Achievements';
import ResumeSection from './components/ResumeSection';
import Contact from './components/Contact';
import Footer from './components/Footer';

export default function App() {
  const sectionIds = useMemo(() => navLinks.map((link) => link.id), []);
  const activeId = useActiveSection(sectionIds);
  const { theme, toggleTheme } = useTheme();

  useScrollReveal();
  useCinematicScroll();

  return (
    <>
      <Preloader />
      <div className="cinema-progress" aria-hidden="true">
        <div className="cinema-progress__fill" />
      </div>
      <div className="film-grain" aria-hidden="true" />
      <Navbar activeId={activeId} theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Achievements />
        <ResumeSection />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
