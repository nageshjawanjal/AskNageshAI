import { useEffect, useState } from 'react';
import useResumeLoadingMessage from '../../hooks/useResumeLoadingMessage';
import { DEFAULT_RESUME_THEME } from '../../data/resume/resumeThemes';
import { getResume } from '../../services/resumeService';
import { downloadResumePdf } from '../../services/resumePdfService';
import ResumeDocument from '../../components/Resume/ResumeDocument';
import ResumeThemeModal from '../../components/Resume/ResumeThemeModal';
import ResumeToolbar from '../../components/Resume/ResumeToolbar';
import { RESUME_OWNER } from '../../config/resumeOwner';

function ResumePage() {
  const [data, setData] = useState(null);
  const [theme, setTheme] = useState(DEFAULT_RESUME_THEME);
  const [showTheme, setShowTheme] = useState(false);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');
  const resumeLoadingMessage = useResumeLoadingMessage(
    loading,
    data?.name || RESUME_OWNER.firstName
  );

  useEffect(() => {
    getResume()
      .then(setData)
      .catch(err => setError(err.message || 'Unable to load resume.'))
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async () => {
    const resume = document.querySelector(
      '#resume .resume-document'
    );

    if (!resume || downloading) {
      return;
    }

    setDownloading(true);

    try {
      await downloadResumePdf(
        resume,
        'Nagesh-Jaunjal-Resume.pdf'
      );
    } catch (err) {
      console.error('Resume PDF generation failed:', err);
      setError(
        err.message || 'Unable to generate the resume PDF.'
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section id="resume" className="resume-page">
      <ResumeToolbar
        onTheme={() => setShowTheme(true)}
        onDownload={handleDownload}
        loading={loading || downloading}
      />

      {loading && (
        <div className="resume-state resume-loading-state">
          <div className="message-label">
            <span className="assistant-label-icon">✦</span>
            Ask Nagesh AI
          </div>

          <div className="thinking-content">
            <span
              key={resumeLoadingMessage}
              className="thinking-text"
            >
              {resumeLoadingMessage}
            </span>

            <span className="thinking-dots">
              <span>.</span>
              <span>.</span>
              <span>.</span>
            </span>
          </div>
        </div>
      )}

      {!loading && error && (
        <div className="resume-state resume-state--error">
          {error}
        </div>
      )}

      {!loading && !error && data && (
        <div className="resume-preview-container">
          <ResumeDocument data={data} theme={theme} />
        </div>
      )}

      {showTheme && data && (
        <ResumeThemeModal
          data={data}
          theme={theme}
          onClose={() => setShowTheme(false)}
          onApply={nextTheme => {
            setTheme(nextTheme);
            setShowTheme(false);
          }}
        />
      )}
    </section>
  );
}

export default ResumePage;
