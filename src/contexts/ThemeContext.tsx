// src/contexts/ThemeContext.tsx
import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeMode = 'dark' | 'light';
export type ColorScheme = 'synq-default' | 'ocean-wave' | 'sunset-fire' | 'forest-green' | 'royal-purple';
export type FontFamily = 'inter' | 'poppins' | 'roboto' | 'playfair';

export interface Theme {
  mode: ThemeMode;
  colorScheme: ColorScheme;
  fontFamily: FontFamily;
  animationLevel: 'medium';
}

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Theme application function (same as in ThemeCustomizer)
export const applyThemeSettings = (theme: Theme) => {
  const root = document.documentElement;
  const colorSchemes = {
    'synq-default': {
      colors: { primary: '180 80% 50%', secondary: '160 70% 45%', accent: '140 80% 55%' },
      gradient: 'linear-gradient(135deg, hsl(180 80% 50%), hsl(160 70% 45%), hsl(140 80% 55%))'
    },
    'ocean-wave': {
      colors: { primary: '200 90% 55%', secondary: '190 85% 50%', accent: '210 80% 60%' },
      gradient: 'linear-gradient(135deg, hsl(200 90% 55%), hsl(190 85% 50%), hsl(210 80% 60%))'
    },
    'sunset-fire': {
      colors: { primary: '15 90% 60%', secondary: '30 85% 55%', accent: '0 80% 65%' },
      gradient: 'linear-gradient(135deg, hsl(15 90% 60%), hsl(30 85% 55%), hsl(0 80% 65%))'
    },
    'forest-green': {
      colors: { primary: '120 70% 45%', secondary: '100 60% 40%', accent: '140 75% 50%' },
      gradient: 'linear-gradient(135deg, hsl(120 70% 45%), hsl(100 60% 40%), hsl(140 75% 50%))'
    },
    'royal-purple': {
      colors: { primary: '270 80% 60%', secondary: '260 70% 55%', accent: '280 85% 65%' },
      gradient: 'linear-gradient(135deg, hsl(270 80% 60%), hsl(260 70% 55%), hsl(280 85% 65%))'
    }
  };

  const scheme = colorSchemes[theme.colorScheme];
  
  if (scheme) {
    root.style.setProperty('--primary', scheme.colors.primary);
    root.style.setProperty('--secondary', scheme.colors.secondary);
    root.style.setProperty('--accent', scheme.colors.accent);
    root.style.setProperty('--gradient-hero', scheme.gradient);
  }
  
  // Apply font family
  const getFontFamily = (fontId: FontFamily) => {
    switch (fontId) {
      case 'poppins': return '"Poppins", sans-serif';
      case 'roboto': return '"Roboto", sans-serif';
      case 'playfair': return '"Playfair Display", serif';
      default: return '"Inter", sans-serif';
    }
  };
  
  root.style.setProperty('--font-family', getFontFamily(theme.fontFamily));
  
  // Apply dark/light mode
  if (theme.mode === 'light') {
    document.documentElement.classList.remove('dark');
    document.documentElement.classList.add('light');
  } else {
    document.documentElement.classList.remove('light');
    document.documentElement.classList.add('dark');
  }

  // Set data attributes for additional targeting
  document.documentElement.setAttribute('data-theme', theme.colorScheme);
  document.documentElement.setAttribute('data-mode', theme.mode);
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>({
    mode: 'dark',
    colorScheme: 'synq-default',
    fontFamily: 'inter',
    animationLevel: 'medium'
  });

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    applyThemeSettings(newTheme);
    localStorage.setItem('synq-theme', JSON.stringify(newTheme));
  };

  useEffect(() => {
    // Load theme from localStorage on mount
    const savedTheme = localStorage.getItem('synq-theme');
    if (savedTheme) {
      try {
        const themeData = JSON.parse(savedTheme);
        setThemeState(themeData);
        applyThemeSettings(themeData);
      } catch (error) {
        console.error('Error loading saved theme:', error);
      }
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};