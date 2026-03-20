const trimTrailingSlash = (value = '') => value.replace(/\/$/, '');

export const APP_ENV = import.meta.env.MODE || 'development';
export const IS_PROD = APP_ENV === 'production';

// In development, use Vite proxy by default. In production, require explicit API URL.
const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api';
export const API_BASE_URL = trimTrailingSlash(rawApiBaseUrl);

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export function validateRuntimeConfig() {
  const issues = [];

  if (IS_PROD && (!API_BASE_URL || API_BASE_URL === '/api')) {
    issues.push('VITE_API_BASE_URL is not configured for production.');
  }

  if (!GOOGLE_CLIENT_ID) {
    issues.push('VITE_GOOGLE_CLIENT_ID is missing. Google login will not work.');
  }

  if (issues.length > 0) {
    console.warn('[runtime-config] Configuration warnings:\n- ' + issues.join('\n- '));
  }

  return issues;
}
