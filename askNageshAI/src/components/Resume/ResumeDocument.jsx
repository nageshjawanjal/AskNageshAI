import React from 'react';
import { isLightColor } from '../../utils/resumeTheme';

function splitLines(value = '') {
  return String(value)
    .split(/\r?\n/)
    .map(line => line.replace(/^[-*]\s+/, '').trim())
    .filter(Boolean);
}

function extractProjectMetadata(content = '') {
  const metadata = {};
  const remainingLines = [];

  splitLines(content).forEach(line => {
    const match = line.match(/^\*\*(.+?):\*\*\s*(.+)$/);

    if (match) {
      const key = match[1].trim().toLowerCase();
      const value = match[2].trim();

      metadata[key] = value;
    } else {
      remainingLines.push(line);
    }
  });

  return {
    metadata,
    remainingLines,
  };
}

function getProjectTechnologies(metadata) {
  const technologies = [];

  ['frontend', 'backend', 'ai', 'streaming'].forEach(key => {
    if (metadata[key]) {
      technologies.push(
        ...metadata[key]
          .split(',')
          .map(item => item.trim())
          .filter(Boolean)
      );
    }
  });

  return [...new Set(technologies)];
}

function ResumeDocument({ data, theme, preview = false }) {
  if (!data) return null;

  const primaryText = isLightColor(theme.primary) ? '#111827' : '#FFFFFF';
  const secondaryText = '#1F2937';
  const mutedText = '#64748B';
  const compact = preview;

  return (
    <article
      className={`resume-document ${compact ? 'resume-document--preview' : ''}`}
      style={{
        '--resume-primary': theme.primary,
        '--resume-secondary': theme.secondary,
        '--resume-primary-text': primaryText,
        '--resume-secondary-text': secondaryText,
        '--resume-muted': mutedText,
      }}
    >
      <aside className="resume-sidebar">
        <div className="resume-sidebar-inner">
          <h1 className="resume-name resume-name--sidebar">
            {data.name}
          </h1>

          <p className="resume-role">
            Senior Software Engineer
          </p>

          <ResumeSection title="CONTACT">
            <div className="resume-contact">
              <span>{data.contact.location}</span>
              <span>{data.contact.email}</span>
              <span>{data.contact.phone}</span>

              {!compact && (
                <>
                  <span>{data.contact.linkedin}</span>
                  <span>{data.contact.github}</span>
                </>
              )}
            </div>
          </ResumeSection>

          <ResumeSection title="TECHNICAL SKILLS">
            <div className="resume-skill-groups">
              {data.skills?.subsections?.map(group => (
                <div
                  key={group.heading}
                  className="resume-skill-group"
                >
                  <strong>{group.heading}</strong>

                  <ul>
                    {splitLines(group.content).map(skill => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </ResumeSection>

          <ResumeSection title="LANGUAGES">
            <ul className="resume-bullet-list">
              {splitLines(data.languages?.content).map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </ResumeSection>
        </div>
      </aside>

      <main className="resume-main">
        <header className="resume-header">
          <h1 className="resume-name">
            {data.name}
          </h1>

          <p className="resume-title">
            Senior Software Engineer | React / AI Application Developer
          </p>

          <p className="resume-experience">
            {data.experience?.display} professional experience
          </p>
        </header>

        <ResumeSection title="PROFESSIONAL PROFILE" main>
          <p className="resume-profile">
            {data.profile}
          </p>
        </ResumeSection>

        <ResumeSection title="EXPERIENCE" main>
          <div className="resume-timeline">
            {data.workHistory?.map(job => (
              <section
                key={`${job.company}-${job.period}`}
                className="resume-job"
              >
                <div className="resume-job-marker" />

                <div className="resume-job-header">
                  <div>
                    <h3>{job.role}</h3>
                    <h4>{job.company}</h4>
                  </div>

                  <div className="resume-job-meta">
                    <span>{job.period}</span>
                    <span>{job.location}</span>
                  </div>
                </div>

                {job.project && (
                  <p className="resume-project">
                    <strong>Project:</strong> {job.project}
                  </p>
                )}

                {job.roleOnProject && (
                  <p className="resume-project">
                    <strong>Role:</strong> {job.roleOnProject}
                  </p>
                )}

                {job.technologies?.length > 0 && (
                  <p className="resume-project">
                    <strong>Technologies:</strong>{' '}
                    {job.technologies.join(', ')}
                  </p>
                )}

                <ul className="resume-bullet-list">
                  {job.responsibilities
                    ?.slice(0, compact ? 3 : undefined)
                    .map(item => (
                      <li key={item}>{item}</li>
                    ))}
                </ul>
              </section>
            ))}
          </div>
        </ResumeSection>

        {!compact && (
          <>
            <ResumeSection title="AI APPLICATION DEVELOPMENT" main>
              {data.projects?.projects?.map(project => {
                const {
                  metadata,
                  remainingLines,
                } = extractProjectMetadata(project.content);

                const technologies =
                  getProjectTechnologies(metadata);

                return (
                  <section
                    className="resume-project-section resume-featured-project"
                    key={project.name}
                  >
                    <div className="resume-featured-project-header">
                      <div>
                        <h3>{project.name}</h3>

                        {metadata['project type'] && (
                          <p className="resume-project-subtitle">
                            {metadata['project type']}
                          </p>
                        )}
                      </div>

                      {metadata.status && (
                        <span className="resume-project-status">
                          {metadata.status}
                        </span>
                      )}
                    </div>

                    {technologies.length > 0 && (
                      <div className="resume-project-tags">
                        {technologies.map(technology => (
                          <span
                            className="resume-project-tag"
                            key={technology}
                          >
                            {technology}
                          </span>
                        ))}
                      </div>
                    )}

                    {metadata.deployment && (
                      <p className="resume-project-deployment">
                        <strong>Deployment:</strong>{' '}
                        {metadata.deployment}
                      </p>
                    )}

                    {project.subsections?.map(subsection => (
                      <div
                        className="resume-project-detail"
                        key={subsection.heading}
                      >
                        <h4>{subsection.heading}</h4>

                        {splitLines(subsection.content).map(
                          (line, index) => {
                            const isBullet =
                              /^[-*]\s+/.test(line);

                            if (isBullet) {
                              return (
                                <ul
                                  className="resume-bullet-list"
                                  key={`${line}-${index}`}
                                >
                                  <li>{line}</li>
                                </ul>
                              );
                            }

                            return (
                              <p key={`${line}-${index}`}>
                                {line}
                              </p>
                            );
                          }
                        )}
                      </div>
                    ))}

                    {remainingLines.length > 0 && (
                      <div className="resume-project-detail">
                        {remainingLines.map(line => (
                          <p key={line}>{line}</p>
                        ))}
                      </div>
                    )}
                  </section>
                );
              })}
            </ResumeSection>

            <ResumeSection title="EDUCATION" main>
              {data.education?.subsections?.map(item => (
                <div
                  className="resume-education-item"
                  key={item.heading}
                >
                  <h3>{item.heading}</h3>
                  <p>{item.content}</p>
                </div>
              ))}
            </ResumeSection>
          </>
        )}
      </main>
    </article>
  );
}

function ResumeSection({ title, children, main = false }) {
  return (
    <section
      className={`resume-section ${
        main ? 'resume-section--main' : ''
      }`}
    >
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  );
}

export default ResumeDocument;
