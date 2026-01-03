/**
 * App Context
 *
 * Provides global state for theme selection.
 * Only theme needs to be global as it's shared across multiple components.
 */

import { createContext, useContext, useState, type ReactNode } from 'react';
import type { ThemeType } from '../types/color.types';
import type { AppContextValue } from '../types/ui.types';

/**
 * App Context
 */
const AppContext = createContext<AppContextValue | undefined>(undefined);

/**
 * App Context Provider Props
 */
interface AppProviderProps {
  children: ReactNode;
}

/**
 * App Context Provider
 * Manages global theme selection state
 */
export function AppProvider({ children }: AppProviderProps) {
  const [selectedTheme, setSelectedTheme] = useState<ThemeType>('dark');

  const value: AppContextValue = {
    selectedTheme,
    setSelectedTheme,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/**
 * Hook to access App Context
 * @throws Error if used outside AppProvider
 */
export function useAppContext(): AppContextValue {
  const context = useContext(AppContext);

  if (context === undefined) {
    throw new Error('useAppContext must be used within AppProvider');
  }

  return context;
}
