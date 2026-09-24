export function normalizeHex(value, fallback = '#FFFFFF') {
  const raw = String(value || '').trim();
  const withHash = raw.startsWith('#') ? raw : `#${raw}`;
  return /^#[0-9A-Fa-f]{6}$/.test(withHash)
    ? withHash.toUpperCase()
    : fallback;
}

export function isLightColor(hex) {
  const value = normalizeHex(hex).slice(1);
  const rgb = [0, 2, 4].map(index => parseInt(value.slice(index, index + 2), 16));
  const luminance = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  return luminance > 0.68;
}
