import { useState } from 'react';
import { ArrowUpRight, Eye, Github } from 'lucide-react';
import { projectsData } from '../data/portfolioData';
import ProjectVisual from './ProjectVisual';
import ProjectModal from './ProjectModal';
import './Projects.css';

export default function Projects() {
  const [selectedProject, setSelectedProject] = useState(null);

  return (
    <section id="projects" className="section section--alt projects">
      <div className="container">
        <div className="section-header reveal">
          <div className="section-index" aria-hidden="true">03</div>
          <div>
            <div className="section-eyebrow">Selected Work &amp; Concepts</div>
            <h2 className="section-title cinematic-zoom">Featured Projects</h2>
            <p className="section-lead">
              Practical platforms and technical architectures spanning e-commerce, civic healthcare, computer vision, and institutional data verification.
            </p>
          </div>
        </div>

        <div className="projects__list">
          {projectsData.map((project, idx) => (
            <article
              key={project.id}
              className={`project-row ${idx % 2 === 1 ? 'project-row--reverse' : ''} reveal`}
            >
              <div
                className="project-row__visual cinematic-zoom"
                onClick={() => setSelectedProject(project)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedProject(project);
                  }
                }}
                aria-label={`Inspect details for ${project.title}`}
              >
                <ProjectVisual
                  theme={project.visualTheme}
                  index={project.index}
                  type={project.type}
                />
                <span className="project-row__visual-hint">
                  <Eye size={14} />
                  <span>Inspect Project Brief</span>
                </span>
              </div>

              <div className="project-row__content">
                <div className="project-row__meta">
                  <span className="project-row__index">{project.index}</span>
                  <span className="project-row__type">{project.type}</span>
                </div>

                <h3 className="project-row__title">{project.title}</h3>
                <p className="project-row__subtitle">{project.shortSubtitle}</p>

                <div className="project-row__block">
                  <h4>Problem &amp; Purpose</h4>
                  <p>{project.problemStatement}</p>
                </div>

                <div className="project-row__block">
                  <h4>My Contribution</h4>
                  <p>{project.contribution}</p>
                </div>

                {project.disclaimer && (
                  <p className="project-row__disclaimer">{project.disclaimer}</p>
                )}

                <div className="project-row__tech" aria-label="Technologies">
                  {project.technologies.map((tech) => (
                    <span key={tech} className="project-tech-tag">
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="project-row__actions">
                  <button
                    type="button"
                    className="btn btn--outline"
                    onClick={() => setSelectedProject(project)}
                  >
                    <span>View Full Features</span>
                    <Eye size={15} />
                  </button>

                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--primary"
                    >
                      <span>Live Demo</span>
                      <ArrowUpRight size={16} />
                    </a>
                  )}

                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--ghost"
                    >
                      <Github size={15} />
                      <span>Source Code</span>
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </section>
  );
}
