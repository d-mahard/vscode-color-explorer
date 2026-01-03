/**
 * UI-specific types for the Color Explorer application
 */

import type { ThemeType, ColorDefinition } from './color.types';

/**
 * Sort configuration for table columns
 */
export interface SortConfig {
  column: keyof ColorDefinition | 'usedByCount' | null;
  direction: 'asc' | 'desc';
}

/**
 * Table column configuration
 */
export interface TableColumn {
  key: keyof ColorDefinition | 'usedByCount';
  label: string;
  sortable: boolean;
  width: string; // Tailwind width classes
  align: 'left' | 'center' | 'right';
}

/**
 * App context value for global theme state
 */
export interface AppContextValue {
  selectedTheme: ThemeType;
  setSelectedTheme: (theme: ThemeType) => void;
}

/**
 * Error display props
 */
export interface ErrorDisplayProps {
  error: Error;
  onRetry?: () => void;
}

/**
 * Loading overlay props
 */
export interface LoadingOverlayProps {
  stage: string;
  filesTotal?: number;
  filesCompleted?: number;
  currentFile?: string;
}

/**
 * Version selector props
 */
export interface VersionSelectorProps {
  value: string | null;
  onChange: (version: string) => void;
}

/**
 * Theme tab props
 */
export interface ThemeTabsProps {
  availableThemes: ThemeType[];
  colorCounts: Record<ThemeType, number>;
}

/**
 * Search bar props
 */
export interface SearchBarProps {
  value: string;
  onChange: (query: string) => void;
  placeholder?: string;
}

/**
 * Table controls props
 */
export interface TableControlsProps {
  totalCount: number;
  filteredCount: number;
}

/**
 * Color table props
 */
export interface ColorTableProps {
  colors: ColorDefinition[];
  searchQuery: string;
  onDependencyClick?: (colorId: string) => void;
}

/**
 * Color row props
 */
export interface ColorRowProps {
  color: ColorDefinition;
  onDependencyClick?: (colorId: string) => void;
}

/**
 * Copy button props
 */
export interface CopyButtonProps {
  value: string;
  label?: string;
}

/**
 * Dependency chip props
 */
export interface DependencyChipProps {
  colorId: string;
  onClick?: (colorId: string) => void;
}
