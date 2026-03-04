// =============================================
//  ThemeContext.tsx — 全局主题状态
//  任何页面都可以用 useTheme() 拿到当前颜色
//  用 toggleTheme() 切换深色/浅色
// =============================================

import React, { createContext, useContext, useState } from 'react';
import { darkTheme, lightTheme, Theme } from './theme';

type ThemeContextType = {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType>({
  theme: darkTheme,
  isDark: true,
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(true);

  function toggleTheme() {
    setIsDark(prev => !prev);
  }

  return (
    <ThemeContext.Provider value={{
      theme: isDark ? darkTheme : lightTheme,
      isDark,
      toggleTheme,
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

// 任何组件里直接调用这个就能拿到颜色和切换函数
export function useTheme() {
  return useContext(ThemeContext);
}
