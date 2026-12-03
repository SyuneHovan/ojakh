// Theme: follows the phone or browser setting until the person picks
// light or dark with the toggle. On the web the choice is remembered.
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Platform, useColorScheme } from 'react-native';
import { darkTheme, lightTheme } from '../theme/colors';
import { fonts } from '../theme/fonts';

const STORAGE_KEY = 'ojakh-theme';

function readStoredMode() {
  if (Platform.OS !== 'web') return null;
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function storeMode(mode) {
  if (Platform.OS !== 'web') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Storage can be unavailable; the choice still lasts for this visit.
  }
}

export const ThemeContext = createContext({
  scheme: 'light',
  colors: lightTheme,
  fonts,
  toggleTheme: () => {},
});

export const ThemeProvider = ({ children }) => {
  const systemScheme = useColorScheme();
  const [chosen, setChosen] = useState(readStoredMode);
  const scheme = chosen || (systemScheme === 'dark' ? 'dark' : 'light');

  const toggleTheme = useCallback(() => {
    const next = scheme === 'dark' ? 'light' : 'dark';
    setChosen(next);
    storeMode(next);
  }, [scheme]);

  const value = useMemo(
    () => ({
      scheme,
      colors: scheme === 'dark' ? darkTheme : lightTheme,
      fonts,
      toggleTheme,
    }),
    [scheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
