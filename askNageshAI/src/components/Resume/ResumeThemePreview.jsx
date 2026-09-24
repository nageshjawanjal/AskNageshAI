import ResumeDocument from './ResumeDocument';

function ResumeThemePreview({ data, theme }) {
  return (
    <div className="resume-theme-preview-shell">
      <ResumeDocument data={data} theme={theme} preview />
    </div>
  );
}

export default ResumeThemePreview;
