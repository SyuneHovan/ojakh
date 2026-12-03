// Typography.
// Headings: Noto Serif Armenian, condensed and semibold, for the tall
// old-book feel of the references. Body: Noto Sans Armenian.
// Both are loaded from Google Fonts on the web (see loadWebFonts).
// On phones the system font is used until the fonts are bundled with expo-font.
import { Platform } from 'react-native';

const webOnly = (stack) => Platform.select({ web: stack, default: undefined });

export const fonts = {
  display: webOnly("'Noto Serif Armenian', Georgia, 'Times New Roman', serif"),
  body: webOnly("'Noto Sans Armenian', system-ui, -apple-system, 'Segoe UI', sans-serif"),
};

const FONT_CSS =
  'https://fonts.googleapis.com/css2' +
  '?family=Noto+Serif+Armenian:wdth,wght@75,500;75,600;75,700' +
  '&family=Noto+Sans+Armenian:wght@400;500;600' +
  '&display=swap';

export function loadWebFonts() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  if (document.getElementById('ojakh-fonts')) return;
  const preconnect = document.createElement('link');
  preconnect.rel = 'preconnect';
  preconnect.href = 'https://fonts.gstatic.com';
  preconnect.crossOrigin = 'anonymous';
  document.head.appendChild(preconnect);
  const link = document.createElement('link');
  link.id = 'ojakh-fonts';
  link.rel = 'stylesheet';
  link.href = FONT_CSS;
  document.head.appendChild(link);
}
