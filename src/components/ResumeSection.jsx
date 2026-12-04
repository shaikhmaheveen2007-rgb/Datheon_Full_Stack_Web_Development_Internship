import { useEffect, useState } from 'react';
import { Download, ExternalLink, Eye, FileText, X } from 'lucide-react';
import { contactConfig, resolveAssetUrl } from '../config/contactConfig';
import { personalInfo } from '../data/portfolioData';
import './ResumeSection.css';

export default function ResumeSection() {
  const [viewerOpen, setViewerOpen] = useState(false);
  const resumeUrl = resolveAssetUrl(contactConfig.resume.path);
  const hasResume = Boolean(contactConfig.resume.available && contactConfig.resume.path);

  useEffect(() => {
    if (!viewerOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setViewerOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [viewerOpen]);

  return (
    <section id="resume" className="section resume-section">
      <div className="container">
        <div className="section-header reveal">
          <div className="section-index" aria-hidden="true">06</div>
          <div>
            <div className="section-eyebrow">Curriculum Vitae</div>
            <h2 className="section-title cinematic-zoom">Resume</h2>
            <p className="section-lead">
              A concise overview of my education, projects, technical foundation, and campus leadership.
            </p>
          </div>
        </div>

        <div className="resume-band reveal">
          <div className="resume-band__info">
            <div className="resume-band__badge">
              <FileText size={16} />
              <span>PDF DOCUMENT · UPDATED EDITION</span>
            </div>
            <h3 className="resume-band__heading">
              Explore My Academic &amp; Project Profile
            </h3>
            <p className="resume-band__copy">
              Review my resume directly in your browser or download a copy for internship opportunities, full-stack collaborations, and technical roles.
            </p>

            <div className="resume-band__facts">
              <div>
                <span className="resume-fact__label">Education</span>
                <span className="resume-fact__value">
                  B.E. Computer Engineering ({personalInfo.expectedGraduation})
                </span>
              </div>
              <div>
                <span className="resume-fact__label">Institution</span>
                <span className="resume-fact__value">{personalInfo.college}</span>
              </div>
              <div>
                <span className="resume-fact__label">Target Role</span>
                <span className="resume-fact__value">{personalInfo.careerGoal}</span>
              </div>
            </div>
          </div>

          <div className="resume-band__actions">
            {hasResume ? (
              <>
                <a
                  href={resumeUrl}
                  download={contactConfig.resume.downloadFileName}
                  className="btn btn--primary"
                >
                  <Download size={16} />
                  <span>Download Resume</span>
                </a>
                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={() => setViewerOpen(true)}
                >
                  <Eye size={16} />
                  <span>View Resume</span>
                </button>
              </>
            ) : (
              <div className="resume-band__placeholder">
                Resume PDF placeholder — add your PDF path in{' '}
                <code>src/config/contactConfig.js</code>.
              </div>
            )}
          </div>
        </div>
      </div>

      {viewerOpen && hasResume && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewerOpen(false);
          }}
        >
          <div className="resume-modal">
            <div className="resume-modal__header">
              <div>
                <span className="modal-panel__eyebrow">CURRICULUM VITAE</span>
                <h3 id="resume-modal-title" className="resume-modal__title">
                  {personalInfo.displayName} — Resume
                </h3>
              </div>
              <div className="resume-modal__tools">
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--ghost"
                >
                  <ExternalLink size={14} />
                  <span>Open Tab</span>
                </a>
                <a
                  href={resumeUrl}
                  download={contactConfig.resume.downloadFileName}
                  className="btn btn--primary"
                >
                  <Download size={14} />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  className="modal-panel__close"
                  onClick={() => setViewerOpen(false)}
                  aria-label="Close resume viewer"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="resume-modal__body">
              <iframe
                src={resumeUrl}
                title="Maheveen Shaikh Resume PDF"
                className="resume-modal__frame"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
