export const Colors = {
  // Brand
  sage: '#6B8F71',
  sageDark: '#4A6B50',
  sageLight: '#A8C5AC',
  cream: '#F0F7EE',
  creamDark: '#E0EDD9',

  // Dietary tag badges
  vegan: '#2D6A4F',
  veganBg: '#D8F3DC',
  vegetarian: '#52796F',
  vegetarianBg: '#CAD2C5',
  modifiable: '#B5838D',
  modifiableBg: '#F4D3D7',

  // Confidence badges
  confirmed: '#2D6A4F',
  confirmedBg: '#D8F3DC',
  suggested: '#E07A5F',
  suggestedBg: '#FDEBD7',

  // Neutrals
  text: '#1A1A1A',
  textSecondary: '#5A5A5A',
  textMuted: '#8A8A8A',
  border: '#E0E0E0',
  background: '#F9FAF9',
  white: '#FFFFFF',
  error: '#C0392B',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radius = {
  sm: 6,
  md: 12,
  lg: 16,
  full: 999,
};

export const Typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, color: Colors.text },
  h2: { fontSize: 22, fontWeight: '700' as const, color: Colors.text },
  h3: { fontSize: 18, fontWeight: '600' as const, color: Colors.text },
  body: { fontSize: 15, fontWeight: '400' as const, color: Colors.text },
  bodySmall: { fontSize: 13, fontWeight: '400' as const, color: Colors.textSecondary },
  caption: { fontSize: 11, fontWeight: '500' as const, color: Colors.textMuted },
  label: { fontSize: 13, fontWeight: '600' as const, color: Colors.text },
  price: { fontSize: 15, fontWeight: '600' as const, color: Colors.sage },
};
