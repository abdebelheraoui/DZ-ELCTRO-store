// ==========================================
// THEME & CONSTANTS: DZ ElectroStore Mobile
// Matches the web app design tokens in src/index.css
// ==========================================

export const COLORS = {
  primary: '#4f46e5',
  primaryDark: '#4338ca',
  primaryLight: '#e0e7ff',
  accent: '#ec4899',
  accentLight: '#fce7f3',
  success: '#10b981',
  successLight: '#d1fae5',
  warning: '#f59e0b',
  danger: '#ef4444',
  dangerLight: '#fef2f2',
  bgPage: '#f8fafc',
  bgCard: '#ffffff',
  bgMuted: '#f1f5f9',
  border: '#e2e8f0',
  textMain: '#0f172a',
  textMuted: '#64748b',
  textDim: '#94a3b8',
  white: '#ffffff',
};

export const CATEGORIES = [
  'All',
  'Electronics',
  'Audio',
  'Accessories',
  'Wearables',
];

export const SORT_OPTIONS = [
  { label: 'Featured', value: 'featured' },
  { label: 'Price: Low-High', value: 'price-asc' },
  { label: 'Price: High-Low', value: 'price-desc' },
  { label: 'Top Rated', value: 'rating' },
];
