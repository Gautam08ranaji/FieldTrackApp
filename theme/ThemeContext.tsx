// theme/ThemeContext.tsx
import { Theme } from '@react-navigation/native';
import { createContext, ReactNode, useContext, useState } from 'react';
import { darkTheme, lightTheme } from './navigationThemes'; // 👈 your custom themes

type ThemeType = 'light' | 'dark';

type ThemeContextType = {
  theme: Theme;
  mode: ThemeType;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [mode, setMode] = useState<ThemeType>('light');

  const toggleTheme = () => {
    setMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const theme = mode === 'light' ? lightTheme : darkTheme;

  return (
    <ThemeContext.Provider value={{ theme, mode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useAppTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used within ThemeProvider');
  }
  return context;
};
