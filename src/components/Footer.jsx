import { ArrowUpRight } from 'lucide-react';
import { contactConfig, getActiveSocialLinks } from '../config/contactConfig';
import { navLinks, personalInfo } from '../data/portfolioData';
import './Footer.css';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const socialLinks = getActiveSocialLinks();
  const email = contactConfig.email?.trim();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <a href="#home" className="footer__name">
              {personalInfo.displayName}
              <span className="footer__dot">.</span>
            </a>
            <p className="footer__quote">{personalInfo.footerQuote}</p>
            <p className="footer__sub">
              {personalInfo.education} · {personalInfo.college}
            </p>
          </div>

          <div className="footer__col">
            <h3 className="footer__col-title">Navigation</h3>
            <ul className="footer__links">
              {navLinks.map((link) => (
                <li key={link.id}>
                  <a href={`#${link.id}`}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer__col">
            <h3 className="footer__col-title">Connect</h3>
            <ul className="footer__links">
              {email && (
                <li>
                  <a href={`mailto:${email}`}>
                    <span>{email}</span>
                  </a>
                </li>
              )}
              {socialLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer__social-link"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight size={13} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <span>
            &copy; {currentYear} {personalInfo.fullName}. All rights reserved.
          </span>
          <a href="#home" className="footer__top-btn">
            Back to Top &uarr;
          </a>
        </div>
      </div>
    </footer>
  );
}
