function ResumeToolbar({ onTheme, onDownload, loading }) {
  return (
    <div className="resume-toolbar">
      <div>
        <span className="resume-toolbar-eyebrow">RESUME</span>
        <h2>Professional Resume</h2>
      </div>
      <div className="resume-toolbar-actions">
        <button type="button" className="resume-theme-button" onClick={onTheme}>🎨 Theme</button>
        <button type="button" className="resume-download-button" onClick={onDownload} disabled={loading}>
          {loading ? 'Preparing…' : '↓ Download Resume'}
        </button>
      </div>
    </div>
  );
}

export default ResumeToolbar;
