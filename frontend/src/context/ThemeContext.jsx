import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext({
  theme: 'dark',
  setTheme: () => { },
  toggleTheme: () => { },
});

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  // Always default to 'dark'
  const [theme] = useState('dark');

  useEffect(() => {
    const root = window.document.documentElement;

    // Ensure dark class is always present
    root.classList.remove('light');
    root.classList.add('dark');

    // Store in localStorage just in case, but we ignore it on load now
    localStorage.setItem('xandeum-theme', 'dark');
  }, []);

  const toggleTheme = () => {
    // No-op: Theme is locked to dark
    console.log('Theme is locked to dark mode');
  };

  const value = {
    theme: 'dark',
    setTheme: () => { },
    toggleTheme,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeContext;
