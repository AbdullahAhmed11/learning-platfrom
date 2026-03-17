/** Base URL for the backend API (used for asset links e.g. transfer screenshots). */
export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3000';

/** Build full URL for a transfer screenshot (path or full URL). */
export function transferScreenshotUrl(pathOrUrl: string): string {
  return pathOrUrl.startsWith('http') ? pathOrUrl : `${API_BASE_URL}${pathOrUrl}`;
}
