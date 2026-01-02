/**
 * Dependency Extractor
 *
 * Extracts color dependencies from default values and resolves variable references.
 * Handles quoted color IDs, variable names, and filters out keywords/hex values.
 */

import type { ParsedColorData } from '../../types';
import { isHexLike } from '../utils/validationUtils';

// Keywords to exclude from dependency detection
const KEYWORDS = new Set([
  'dark',
  'light',
  'hcDark',
  'hcLight',
  'null',
  'Color',
  'new',
  'RGBA',
  'op',
  'ColorTransformType',
  'factor',
  'value',
  'background',
  'with',
  'ratio',
  'color',
  'then',
  'else',
  'if',
  'transparent',
  'lighten',
  'darken',
  'lessProminent',
  'oneOf',
  'ifDefinedThenElse',
  'opaque',
  'true',
  'false',
  'Mix',
  'Darken',
  'Lighten',
  'Transparent',
  'Opaque',
  'OneOf',
  'LessProminent',
  'IfDefinedThenElse',
  'fromHex',
  'white',
  'black',
  'red',
  'blue',
  'green',
  'cyan',
  'lightgrey',
  'transparent',
  'nls',
  'localize',
]);

/**
 * Extracts dependencies from a raw defaults string.
 * Finds quoted color IDs and variable references.
 *
 * @param defaultsRaw - Raw defaults string
 * @returns Array of dependency strings (variable names or color IDs)
 *
 * @example
 * extractDependencies("transparent('editor.background', 0.5)")
 * // Returns: ['editor.background']
 *
 * @example
 * extractDependencies("{ dark: editorBackground, light: panelBackground }")
 * // Returns: ['editorBackground', 'panelBackground']
 */
export function extractDependencies(defaultsRaw: string): string[] {
  const deps = new Set<string>();

  // First, extract quoted color ID references like 'sideBar.background' or "foreground"
  const quotedColorIdPattern = /['"]([a-zA-Z][a-zA-Z0-9.]+)['"]/g;
  let match;
  while ((match = quotedColorIdPattern.exec(defaultsRaw)) !== null) {
    const colorId = match[1];
    // Skip hex colors and keywords
    if (!colorId.startsWith('#') && !isHexLike(colorId)) {
      deps.add(colorId);
    }
  }

  // Find all potential variable references (camelCase or UPPER_CASE)
  const varPatterns = [
    /\b([a-z][a-zA-Z0-9]*)\b/g, // camelCase
    /\b([A-Z][A-Z0-9_]+)\b/g, // UPPER_CASE constants
  ];

  for (const varPattern of varPatterns) {
    while ((match = varPattern.exec(defaultsRaw)) !== null) {
      const varName = match[1];
      if (!KEYWORDS.has(varName) && varName.length > 2 && !isHexLike(varName)) {
        deps.add(varName);
      }
    }
  }

  // Remove partial matches when full dotted ID exists
  // e.g., if we have 'sideBar.background', remove 'sideBar' and 'background'
  const depsArray = Array.from(deps);
  const dottedIds = depsArray.filter((d) => d.includes('.'));
  const partsToRemove = new Set<string>();
  for (const dottedId of dottedIds) {
    for (const part of dottedId.split('.')) {
      partsToRemove.add(part);
    }
  }

  return depsArray.filter((d) => d.includes('.') || !partsToRemove.has(d));
}

/**
 * Extracts dependencies from a formatted value (used for theme-specific analysis).
 * Simpler than extractDependencies - used after values are already formatted.
 *
 * @param value - Formatted color value
 * @returns Array of dependency strings
 */
export function extractDependenciesFromValue(value: string): string[] {
  if (!value || value === 'null') return [];

  const deps: string[] = [];
  const varPatterns = [
    /\b([a-z][a-zA-Z0-9]+)\b/g, // camelCase
    /\b([A-Z][A-Z0-9_]+)\b/g, // UPPER_CASE
  ];
  const keywords = new Set([
    'transparent',
    'lighten',
    'darken',
    'lessProminent',
    'oneOf',
    'ifDefinedThenElse',
    'opaque',
    'mix',
    'rgba',
    'null',
    'Color',
    'nls',
    'localize',
  ]);

  for (const varPattern of varPatterns) {
    let match;
    while ((match = varPattern.exec(value)) !== null) {
      if (!keywords.has(match[1]) && match[1].length > 2 && !isHexLike(match[1])) {
        deps.push(match[1]);
      }
    }
  }

  return deps;
}

/**
 * Resolves variable names to color IDs across all parsed colors.
 * Updates the dependencies array to use color IDs instead of variable names.
 *
 * @param colors - Map of colorId to parsed color data
 * @param variableToColorId - Map of variable name to color ID
 */
export function resolveVariableReferences(
  colors: Map<string, ParsedColorData>,
  variableToColorId: Map<string, string>
): void {
  for (const [colorId, data] of colors) {
    data.dependencies = data.dependencies
      .map((varName) => variableToColorId.get(varName) || varName)
      .filter((dep) => dep !== colorId); // Remove self-references

    // Add notes for multi-input transforms
    if (
      data.dependencies.length > 1 &&
      data.transforms.some(
        (t) => t.includes('lessProminent') || t.includes('opaque') || t.includes('mix')
      )
    ) {
      data.notes.push(`Multi-input transform using: ${data.dependencies.join(', ')}`);
    }
  }
}
