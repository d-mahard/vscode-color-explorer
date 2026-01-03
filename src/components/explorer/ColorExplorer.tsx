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
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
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

        {/* Temporary placeholder - ColorTable will go here */}
        <div className="border border-gray-200 rounded-lg p-6">
          <div className="text-sm text-gray-600 mb-4">
            <p>ColorTable component will be added in next step</p>
            <p className="mt-2">
              <strong>Filtered results: {filteredColors.length} colors</strong>
            </p>
          </div>
          {filteredColors.length > 0 ? (
            <ul className="space-y-2">
              {filteredColors.slice(0, 10).map((color) => (
                <li key={color.colorId} className="font-mono text-xs border-b pb-2">
                  <div className="font-semibold">{color.colorId}</div>
                  <div className="text-gray-600">{color.description}</div>
                  <div className="text-gray-500">Default: {color.defaultValue}</div>
                </li>
              ))}
              {filteredColors.length > 10 && (
                <li className="text-gray-400 text-center py-2">
                  ... and {filteredColors.length - 10} more colors
                </li>
              )}
            </ul>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No colors found matching "{searchQuery}"
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
