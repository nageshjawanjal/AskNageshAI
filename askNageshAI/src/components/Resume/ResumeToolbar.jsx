function ResumeToolbar({ onTheme, onDownload, loading }) {
  return (
    <div className="resume-toolbar">
      <div className="resume-toolbar-heading">
        <div className="resume-toolbar-eyebrow">
          <span className="resume-toolbar-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 3.5h8l4 4V20.5H6z" />
              <path d="M14 3.5v4h4" />
              <path d="M9 12h6" />
              <path d="M9 15.5h6" />
            </svg>
          </span>
          <span>RESUME</span>
        </div>

        <h2>Professional Resume</h2>

        <p className="resume-toolbar-subtitle">
          ATS-friendly resume generated from your professional profile
        </p>
      </div>

      <div className="resume-toolbar-actions">
        <button
          type="button"
          className="resume-theme-button"
          onClick={onTheme}
        >
          🎨 Theme
        </button>

        <button
          type="button"
          className="resume-download-button"
          onClick={onDownload}
          disabled={loading}
        >
          {loading ? 'Preparing…' : '↓ Download Resume'}
        </button>
      </div>
    </div>
  );
}

export default ResumeToolbar;
