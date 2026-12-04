import { useEffect } from 'react';
import { ArrowUpRight, Check, Github, X } from 'lucide-react';
import './Projects.css';

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-panel__header">
          <div>
            <span className="modal-panel__eyebrow">
              PROJECT {project.index} · {project.type}
            </span>
            <h3 id="project-modal-title" className="modal-panel__title">
              {project.title}
            </h3>
          </div>
          <button
            type="button"
            className="modal-panel__close"
            onClick={onClose}
            aria-label="Close project details"
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-panel__body">
          <p className="modal-panel__subtitle">{project.shortSubtitle}</p>

          <div className="modal-panel__section">
            <h4>Problem Statement</h4>
            <p>{project.problemStatement}</p>
          </div>

          <div className="modal-panel__section">
            <h4>Role &amp; Contribution</h4>
            <p>{project.contribution}</p>
          </div>

          <div className="modal-panel__section">
            <h4>Key Features &amp; Scope</h4>
            <ul className="modal-panel__features">
              {project.features.map((feature) => (
                <li key={feature}>
                  <Check size={15} className="modal-panel__check" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="modal-panel__section">
            <h4>Technologies &amp; Concepts</h4>
            <div className="project-row__tech">
              {project.technologies.map((tech) => (
                <span key={tech} className="project-tech-tag">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {project.disclaimer && (
            <p className="project-row__disclaimer">{project.disclaimer}</p>
          )}
        </div>

        <div className="modal-panel__footer">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary"
            >
              <span>Open Live Project</span>
              <ArrowUpRight size={16} />
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--outline"
            >
              <Github size={15} />
              <span>GitHub Repository</span>
            </a>
          )}
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
