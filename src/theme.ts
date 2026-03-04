// =============================================
//  theme.ts — 主题颜色系统
//  dark / light 两套颜色，统一管理
// =============================================

export type Theme = typeof darkTheme;

export const darkTheme = {
  bg:           '#0d0d0d',
  surface:      '#141414',
  surface2:     '#1e1e1e',
  border:       '#1e1e1e',
  accent:       '#f5c518',
  accentDim:    '#c49c10',
  accentGlow:   'rgba(245,197,24,0.1)',
  text:         '#f0f0f0',
  textMuted:    '#666',
  textDim:      '#333',
  red:          '#ff6b6b',
  redGlow:      'rgba(255,65,54,0.12)',
  redBorder:    'rgba(255,65,54,0.25)',
  green:        '#2ecc71',
  greenGlow:    'rgba(46,204,113,0.12)',
  greenBorder:  'rgba(46,204,113,0.25)',
  statusBar:    'light-content' as const,
};

export const lightTheme: Theme = {
  bg:           '#f5f5f5',
  surface:      '#ffffff',
  surface2:     '#efefef',
  border:       '#e0e0e0',
  accent:       '#d4a800',
  accentDim:    '#b38e00',
  accentGlow:   'rgba(212,168,0,0.1)',
  text:         '#111111',
  textMuted:    '#888888',
  textDim:      '#bbbbbb',
  red:          '#e03030',
  redGlow:      'rgba(224,48,48,0.08)',
  redBorder:    'rgba(224,48,48,0.2)',
  green:        '#27ae60',
  greenGlow:    'rgba(39,174,96,0.08)',
  greenBorder:  'rgba(39,174,96,0.2)',
  statusBar:    'dark-content' as const,
};
