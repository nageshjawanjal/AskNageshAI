import React from 'react';
import { isLightColor } from '../../utils/resumeTheme';

function cleanResumeText(value = '') {
  return String(value)
    .replace(/^\*\*(.*?)\*\*$/, '$1')
    .replace(/^\*\*(.*?):\*\*\s*/, '$1: ')
    .replace(/^\*\*(.*?)\*\*\s*/, '$1 ')
    .trim();
}

function splitLines(value = '') {
  return String(value)
    .split(/\r?\n/)
    .map(line => line.replace(/^[-*]\s+/, '').trim())
    .map(cleanResumeText)
    .filter(Boolean);
}

function extractProjectMetadata(content = '') {
  const metadata = {};
  const remainingLines = [];

  splitLines(content).forEach(line => {
    const match = line.match(/^\*\*(.+?):\*\*\s*(.+)$/);

    if (match) {
      metadata[match[1].trim().toLowerCase()] = match[2].trim();
    } else {
      remainingLines.push(line);
    }
  });

  return { metadata, remainingLines };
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
  const compact = preview;

  return (
    <article
      className={`resume-document ${compact ? 'resume-document--preview' : ''}`}
      style={{
        '--resume-primary': theme.primary,
        '--resume-secondary': theme.secondary,
        '--resume-primary-text': primaryText,
        '--resume-secondary-text': '#1F2937',
        '--resume-muted': '#64748B',
      }}
    >
      <aside className="resume-sidebar">
        <div className="resume-sidebar-inner">
          <h1 className="resume-name resume-name--sidebar">{data.name}</h1>
          <p className="resume-role">Senior Software Engineer</p>

          <ResumeSection title="CONTACT">
            <div className="resume-contact">
              <span>{data.contact.location}</span>
              <span>{data.contact.email}</span>
              <span>{data.contact.phone}</span>
              {!compact && <span>{data.contact.linkedin}</span>}
              {!compact && <span>{data.contact.github}</span>}
              {!compact && import.meta.env.VITE_PORTFOLIO_URL && (
                <a
                  href={import.meta.env.VITE_PORTFOLIO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="resume-portfolio-link"
                >
                  {import.meta.env.VITE_PORTFOLIO_URL.replace(
                    /^https?:\/\//,
                    ''
                  ).replace(/\/$/, '')}
                </a>
              )}
            </div>
          </ResumeSection>

          <ResumeSection title="TECHNICAL SKILLS">
            <div className="resume-skill-groups">
              {data.skills?.subsections?.map(group => (
                <div key={group.heading} className="resume-skill-group">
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
          <h1 className="resume-name">{data.name}</h1>
          <p className="resume-title">
            Senior Software Engineer | React / AI Application Developer
          </p>
          <p className="resume-experience">
            {data.experience?.display} professional experience
          </p>
        </header>

        <ResumeSection title="PROFESSIONAL PROFILE" main>
          <p className="resume-profile">{data.profile}</p>
        </ResumeSection>

        <ResumeSection title="WORK EXPERIENCE" main>
          <div className="resume-entry-list">
            {data.workHistory?.map(job => (
              <ResumeTimelineEntry
                key={`${job.company}-${job.period}`}
                title={job.role}
                organization={job.company}
                period={job.period}
                location={job.location}
                preview={compact}
              >
                {job.project && (
                  <p className="resume-entry-detail">
                    <strong>Project:</strong> {job.project}
                  </p>
                )}

                {job.roleOnProject && (
                  <p className="resume-entry-detail">
                    <strong>Role:</strong> {job.roleOnProject}
                  </p>
                )}

                {job.technologies?.length > 0 && (
                  <p className="resume-entry-detail">
                    <strong>Technologies:</strong>{' '}
                    {job.technologies.join(', ')}
                  </p>
                )}

                <ResumeBullets
                  items={job.responsibilities}
                  limit={compact ? 3 : undefined}
                />
              </ResumeTimelineEntry>
            ))}
          </div>
        </ResumeSection>

        {!compact && (
          <>
            <ResumeSection title="AI APPLICATION DEVELOPMENT" main>
              <div className="resume-entry-list">
                {data.projects?.projects?.map(project => {
                  const {
                    metadata,
                    remainingLines,
                  } = extractProjectMetadata(project.content);

                  const technologies =
                    getProjectTechnologies(metadata);

                  return (
                    <ResumeTimelineEntry
                      key={project.name}
                      title={project.name}
                      organization={
                        metadata['project type'] ||
                        'AI-powered professional portfolio assistant'
                      }
                      period={metadata.status || ''}
                      location={
                        metadata.deployment
                          ? `Deployment: ${metadata.deployment}`
                          : ''
                      }
                    >
                      {technologies.length > 0 && (
                        <p className="resume-entry-detail">
                          <strong>Technologies:</strong>{' '}
                          {technologies.join(', ')}
                        </p>
                      )}

                      {remainingLines.length > 0 && (
                        <div className="resume-entry-description">
                          {remainingLines.map(line => (
                            <p key={line}>{line}</p>
                          ))}
                        </div>
                      )}

                      {project.subsections?.map(subsection => (
                        <div
                          className="resume-entry-subsection"
                          key={subsection.heading}
                        >
                          <h4>{subsection.heading}</h4>
                          <ResumeBullets
                            items={splitLines(subsection.content)}
                          />
                        </div>
                      ))}
                    </ResumeTimelineEntry>
                  );
                })}
              </div>
            </ResumeSection>

            <ResumeSection title="CERTIFICATIONS" main>
              <div className="resume-entry-list resume-certification-list">
                {(() => {
                  const certificationItems =
                    data.certifications?.subsections?.length
                      ? data.certifications.subsections
                      : data.professionalDevelopment?.filter(item =>
                          /AI Advance Academy|GitHub Copilot/i.test(
                            item.title
                          )
                        ) || [];

                  return certificationItems.map(item => {
                    const lines = splitLines(item.content);

                    const completed =
                      lines
                        .find(line => /completed:/i.test(line))
                        ?.replace(/^.*?completed:\s*/i, '')
                        .replace(/^\*+|\*+$/g, '')
                        .trim() || '';

                    return (
                      <ResumeTimelineEntry
                        key={item.heading || item.title}
                        title={item.heading || item.title}
                        period={completed}
                      >
                        <p className="resume-entry-detail">
                          <strong>Status:</strong> Completed
                        </p>
                      </ResumeTimelineEntry>
                    );
                  });
                })()}
              </div>
            </ResumeSection>

            <ResumeSection title="EDUCATION" main>
              <div className="resume-entry-list">
                {data.education?.subsections?.map(item => {
                  const lines = splitLines(item.content);

                  const institution =
                    lines
                      .find(line => /institution:/i.test(line))
                      ?.replace(/^.*?institution:\s*/i, '')
                      .replace(/^\*+|\*+$/g, '')
                      .trim() || '';

                  const location =
                    lines
                      .find(line => /location:/i.test(line))
                      ?.replace(/^.*?location:\s*/i, '')
                      .replace(/^\*+|\*+$/g, '')
                      .trim() || '';

                  const year =
                    lines
                      .find(line => /year:/i.test(line))
                      ?.replace(/^.*?year:\s*/i, '')
                      .replace(/^\*+|\*+$/g, '')
                      .trim() || '';

                  return (
                    <ResumeTimelineEntry
                      key={item.heading}
                      title={item.heading}
                      organization={institution}
                      period={year}
                      location={location}
                    />
                  );
                })}
              </div>
            </ResumeSection>
          </>
        )}
      </main>
    </article>
  );
}

function ResumeTimelineEntry({
  title,
  organization,
  period,
  location,
  children,
}) {
  return (
    <section className="resume-entry">
      <span className="resume-entry-marker" aria-hidden="true" />

      <div className="resume-entry-content">
        <div className="resume-entry-header">
          <div className="resume-entry-heading">
            <h3>{title}</h3>

            {organization && <h4>{organization}</h4>}
          </div>

          <div className="resume-entry-meta">
            {period && <span>{period}</span>}
            {location && <span>{location}</span>}
          </div>
        </div>

        {children}
      </div>
    </section>
  );
}

function ResumeBullets({ items = [], limit }) {
  const visibleItems = limit
    ? items?.slice(0, limit)
    : items;

  if (!visibleItems?.length) return null;

  return (
    <ul className="resume-bullet-list">
      {visibleItems.map(item => (
        <li key={item}>{item}</li>
      ))}
    </ul>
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
