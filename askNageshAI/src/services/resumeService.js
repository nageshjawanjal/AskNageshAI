import { API_URL } from '../config/env';

export async function getResume() {
  if (!API_URL) {
    throw new Error('API URL is not configured.');
  }

  const response = await fetch(`${API_URL}/api/resume`);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Resume request failed with status ${response.status}`);
  }

  return data;
}
