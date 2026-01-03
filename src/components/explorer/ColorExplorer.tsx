/**
 * Color Explorer Component
 *
 * Main content wrapper for exploring VS Code colors.
 * Manages theme selection, search, and table display.
 */

import { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { ThemeTabs } from './ThemeTabs';
import { SearchBar } from './SearchBar';
import { TableControls } from './TableControls';
import { ColorTable } from '../table/ColorTable';
import { useSearch } from '../../hooks/useSearch';
import { useDebounce } from '../../hooks/useDebounce';
import type { VersionData, ThemeType } from '../../types/color.types';

interface ColorExplorerProps {
  versionData: VersionData;
}

export function ColorExplorer({ versionData }: ColorExplorerProps) {
  const { selectedTheme } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');

  // Debounce search query for performance
  const debouncedQuery = useDebounce(searchQuery, 300);

  // Get all available themes that have colors
  const availableThemes: ThemeType[] = ['dark', 'light', 'hcDark', 'hcLight'];

  // Get color counts for each theme
  const colorCounts: Record<ThemeType, number> = {
    dark: versionData.themes.dark.colors.size,
    light: versionData.themes.light.colors.size,
    hcDark: versionData.themes.hcDark.colors.size,
    hcLight: versionData.themes.hcLight.colors.size,
  };

  // Get colors for the selected theme
  const themeColors = versionData.themes[selectedTheme].colors;

  // Filter colors by search query
  const filteredColors = useSearch(themeColors, debouncedQuery);

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-sm overflow-hidden">
      {/* Theme Tabs */}
      <ThemeTabs availableThemes={availableThemes} colorCounts={colorCounts} />

      {/* Content Area */}
      <div className="p-6 space-y-4">
        {/* Search Bar */}
        <SearchBar value={searchQuery} onChange={setSearchQuery} />

        {/* Table Controls */}
        <TableControls
          totalCount={themeColors.size}
          filteredCount={filteredColors.length}
        />

        {/* Color Table */}
        {filteredColors.length > 0 ? (
          <ColorTable colors={filteredColors} searchQuery={debouncedQuery} />
        ) : (
          <div className="border border-gray-700 rounded-lg p-12 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-100">No colors found</h3>
            <p className="mt-1 text-sm text-gray-400">
              No colors match "{searchQuery}". Try a different search term.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
