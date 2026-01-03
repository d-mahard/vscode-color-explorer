/**
 * useSearch Hook
 *
 * Custom hook for filtering colors by search query.
 * Uses useMemo for performance optimization.
 */

import { useMemo } from 'react';
import type { ColorDefinition } from '../types/color.types';
import { filterColorsByQuery } from '../utils/filterUtils';

/**
 * Filter colors by search query
 *
 * @param colors - Map of color definitions
 * @param query - Search query string
 * @returns Filtered array of color definitions
 *
 * @example
 * ```tsx
 * const colors = versionData.themes.dark.colors;
 * const [searchQuery, setSearchQuery] = useState('');
 * const filteredColors = useSearch(colors, searchQuery);
 *
 * // filteredColors will update when colors or searchQuery changes
 * ```
 */
export function useSearch(
  colors: Map<string, ColorDefinition>,
  query: string
): ColorDefinition[] {
  return useMemo(() => {
    // Convert Map to array
    const colorArray = Array.from(colors.values());

    // Filter by query
    return filterColorsByQuery(colorArray, query);
  }, [colors, query]);
}
