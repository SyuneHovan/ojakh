// Ojakh palette: a botanical "kitchen journal".
// Light: aged paper, deep teal, olive, rust and gold.
// Dark: warm coffee-ink night with cream and gold line art.
// Every text pair below passes WCAG AA (4.5:1) where it is used for body text;
// gold and bandGold are only used for large numerals and ornaments (3:1).

export const lightTheme = {
  scheme: 'light',
  background: '#F1E9D8', // aged paper
  surface: '#FAF4E6', // cards, journal pages
  sunk: '#E6DCC6', // inputs, unselected chips
  text: '#2A2721', // ink
  muted: '#5F5A4C',
  band: '#2E5552', // deep teal headers and tab bar
  onBand: '#F4ECDC',
  onBandMuted: '#C3D3CC',
  olive: '#5F6538', // steps band
  onOlive: '#F4ECDC',
  primary: '#A44C28', // rust buttons
  onPrimary: '#FFF8EE',
  gold: '#9A6F25', // ornaments and large numerals on paper
  bandGold: '#D9B25E', // ornaments and large numerals on teal / olive
  line: '#2E5552', // line art on paper
  danger: '#9B2C1F',
  check: '#5F6538',
  overlay: 'rgba(30, 28, 22, 0.55)',
  tints: ['#E6CF9C', '#CBD3A7', '#E4B9A2', '#BCD2CB', '#D3C4D8'],
  tintLine: '#2A2721',
  fringe: '#FCF8EF', // paper fibres along torn edges
  tape: '#DDC48A',
};

export const darkTheme = {
  scheme: 'dark',
  background: '#201B17', // warm coffee-ink night
  surface: '#2C2621',
  sunk: '#3A322B',
  text: '#EFE6D2',
  muted: '#BDB49C',
  band: '#1E3B38',
  onBand: '#EFE6D2',
  onBandMuted: '#AFC4BC',
  olive: '#3F4328',
  onOlive: '#EFE6D2',
  primary: '#D4864A', // warm terracotta, AA on background and surface
  onPrimary: '#201B17',
  gold: '#D8B263',
  bandGold: '#D8B263',
  line: '#D8B263',
  danger: '#F08A7A',
  check: '#B9C47E',
  overlay: 'rgba(0, 0, 0, 0.6)',
  tints: ['#4A4330', '#3C4430', '#4D3A30', '#2F4440', '#3E3646'],
  tintLine: '#D8B263',
  fringe: '#4A3F36',
  tape: '#8C7A4E',
};

// The same category always gets the same tint.
export function tintIndexFor(name = '') {
  let hash = 0;
  for (const ch of String(name)) hash = (hash * 31 + ch.codePointAt(0)) >>> 0;
  return hash % 5;
}
