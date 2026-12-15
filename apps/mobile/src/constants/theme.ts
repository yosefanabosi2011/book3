import { I18nManager } from 'react-native';

export const C = {
  dark: '#0B4D32',
  primary: '#14603F',
  mid: '#1F7A50',
  accent: '#3BA66B',
  light: '#E7F2EB',
  bg: '#F6F5F2',
  card: '#FFFFFF',
  text: '#12302A',
  sub: '#5F706A',
  border: '#E3E6E2',
  danger: '#C0392B',
  star: '#F5B301',
  warn: '#E69A1A',
};

// The UI is Arabic (right-to-left). We lay rows out explicitly so it looks the same
// whether or not the device itself is running in RTL mode.
export const isRTL = I18nManager.isRTL;
export const ROW = isRTL ? ('row' as const) : ('row-reverse' as const);
/** Visual "right" side in the column direction (where Arabic text starts). */
export const START = isRTL ? ('flex-start' as const) : ('flex-end' as const);
export const END = isRTL ? ('flex-end' as const) : ('flex-start' as const);
/** Arrow that points "forward"/into a screen in Arabic (towards the left). */
export const FORWARD_ICON = 'chevron-back' as const;
export const BACK_ICON = 'chevron-forward' as const;

export const FONT = {
  regular: 'Cairo_400Regular',
  semi: 'Cairo_600SemiBold',
  bold: 'Cairo_700Bold',
};

export const SHADOW = {
  shadowColor: '#0B4D32',
  shadowOpacity: 0.08,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 },
  elevation: 2,
};
