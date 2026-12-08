import React, { createContext, useContext } from 'react';
import { AppTheme, darkAppTheme } from './themeDefinitions';

interface ThemeContextType {
  theme: AppTheme;
  isDark: true;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: darkAppTheme,
  isDark: true,
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return (
    <ThemeContext.Provider
      value={{
        theme: darkAppTheme,
        isDark: true,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useAppTheme = () => useContext(ThemeContext);
