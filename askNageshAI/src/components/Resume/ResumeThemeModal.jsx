import { useEffect, useState } from 'react';
import {
  PRIMARY_COLORS,
  SECONDARY_COLORS,
} from '../../data/resume/resumeThemes';
import { normalizeHex } from '../../utils/resumeTheme';
import ResumeThemePreview from './ResumeThemePreview';

function ColorOptions({ title, colors, value, onChange }) {
  return (
    <div className="theme-color-group">
      <div className="theme-color-heading">
        <span>{title}</span>
        <code>{value}</code>
      </div>
      <div className="theme-palette">
        {colors.map(color => (
          <button
            key={color.value}
            type="button"
            className={`theme-swatch ${value === color.value ? 'is-selected' : ''}`}
            style={{ backgroundColor: color.value }}
            title={color.name}
            aria-label={`${title}: ${color.name}`}
            onClick={() => onChange(color.value)}
          />
        ))}
      </div>
      <label className="theme-custom-picker">
        <span>Custom color</span>
        <input
          type="color"
          value={value}
          onChange={event => onChange(event.target.value.toUpperCase())}
        />
        <input
          value={value}
          maxLength={7}
          aria-label={`${title} HEX color`}
          onChange={event => onChange(normalizeHex(event.target.value, value))}
        />
      </label>
    </div>
  );
}

function ResumeThemeModal({ data, theme, onApply, onClose }) {
  const [draft, setDraft] = useState(theme);

  useEffect(() => setDraft(theme), [theme]);

  const swapColors = () => {
    setDraft(current => ({
      primary: current.secondary,
      secondary: current.primary,
    }));
  };

  return (
    <div className="theme-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div className="theme-modal" role="dialog" aria-modal="true" aria-labelledby="resume-theme-title" onMouseDown={event => event.stopPropagation()}>
        <div className="theme-modal-header">
          <div>
            <h2 id="resume-theme-title">Resume Theme</h2>
            <p>Choose a quick palette or create your own color combination.</p>
          </div>
          <button type="button" className="theme-close" onClick={onClose} aria-label="Close theme picker">×</button>
        </div>

        <div className="theme-modal-grid">
          <div className="theme-controls">
            <ColorOptions title="Primary color" colors={PRIMARY_COLORS} value={draft.primary} onChange={value => setDraft(current => ({ ...current, primary: value }))} />
            <ColorOptions title="Secondary color" colors={SECONDARY_COLORS} value={draft.secondary} onChange={value => setDraft(current => ({ ...current, secondary: value }))} />

            <button type="button" className="theme-swap" onClick={swapColors}>⇄ Swap colors</button>
          </div>

          <div className="theme-preview-panel">
            <div className="theme-preview-label">Live preview</div>
            <ResumeThemePreview data={data} theme={draft} />
          </div>
        </div>

        <div className="theme-modal-footer">
          <button type="button" className="theme-secondary-button" onClick={onClose}>Cancel</button>
          <button type="button" className="theme-primary-button" onClick={() => onApply(draft)}>Apply Theme</button>
        </div>
      </div>
    </div>
  );
}

export default ResumeThemeModal;
