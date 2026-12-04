import { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { navLinks, personalInfo } from '../data/portfolioData';
import './Navbar.css';

export default function Navbar({ activeId, theme, onToggleTheme }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  return (
    <>
      <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
        <div className="container navbar__inner">
          <a href="#home" className="navbar__brand" aria-label="Maheveen Shaikh Home">
            <span className="navbar__monogram">MS</span>
            <span className="navbar__brand-text">{personalInfo.displayName}</span>
          </a>

          <nav className="navbar__nav" aria-label="Primary navigation">
            <ul className="navbar__list">
              {navLinks.map((link) => {
                const isActive = activeId === link.id;
                return (
                  <li key={link.id}>
                    <a
                      href={`#${link.id}`}
                      className={`navbar__link ${isActive ? 'is-active' : ''}`}
                    >
                      {link.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="navbar__actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              <span className="theme-toggle__label">
                {theme === 'dark' ? 'Light' : 'Dark'}
              </span>
            </button>

            <button
              type="button"
              className="navbar__burger"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Editorial Drawer */}
      <div
        className={`mobile-drawer ${menuOpen ? 'is-open' : ''}`}
        aria-hidden={!menuOpen}
      >
        <div className="mobile-drawer__inner">
          <div className="mobile-drawer__eyebrow">NAVIGATION</div>
          <ul className="mobile-drawer__list">
            {navLinks.map((link, idx) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  className={`mobile-drawer__link ${activeId === link.id ? 'is-active' : ''}`}
                  onClick={handleLinkClick}
                >
                  <span className="mobile-drawer__num">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{link.label}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="mobile-drawer__footer">
            <span>{personalInfo.headline}</span>
          </div>
        </div>
      </div>
    </>
  );
}
