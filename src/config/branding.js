export const BRAND_CONFIG = {
  appName: import.meta.env.VITE_APP_NAME || 'Tuitioution',
  appShortName: import.meta.env.VITE_APP_SHORT_NAME || 'TT',
  domain: import.meta.env.VITE_APP_DOMAIN || 'tuitioution.com',
  email: import.meta.env.VITE_APP_EMAIL || 'support@tuitioution.com',
  location: import.meta.env.VITE_APP_LOCATION || 'Noida, India',
  zones: import.meta.env.VITE_APP_ZONES || 'Noida · Delhi NCR · Ghaziabad',
  tagline: import.meta.env.VITE_APP_TAGLINE || 'Siksha, Sabhayata, Sanskar',
  copyright: `© 2026 · ${import.meta.env.VITE_APP_NAME || 'Tuitioution'} · ${import.meta.env.VITE_APP_LOCATION || 'Noida, India'}`
};
