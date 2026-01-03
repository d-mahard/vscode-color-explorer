/**
 * Filter Utilities
 *
 * Helper functions for filtering color data
 */

import type { ColorDefinition } from '../types/color.types';

/**
 * Filter colors by search query
 * Searches in colorId and description fields (case-insensitive)
 *
 * @param colors - Array of color definitions to filter
 * @param query - Search query string
 * @returns Filtered array of colors
 */
export function filterColorsByQuery(
  colors: ColorDefinition[],
  query: string
): ColorDefinition[] {
  if (!query.trim()) {
    return colors;
  }

  const lowerQuery = query.toLowerCase().trim();

  return colors.filter(
    (color) =>
      color.colorId.toLowerCase().includes(lowerQuery) ||
      color.description.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Normalize search query
 * Trims whitespace and converts to lowercase
 *
 * @param query - Raw search query
 * @returns Normalized query string
 */
export function normalizeQuery(query: string): string {
  return query.trim().toLowerCase();
}
