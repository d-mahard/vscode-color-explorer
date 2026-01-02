/**
 * Defaults Extractor
 *
 * Parses the default values for color definitions, handling:
 * - Single values (apply to all themes)
 * - Theme-specific objects ({ dark: ..., light: ..., hcDark: ..., hcLight: ... })
 * - Transform detection
 * - Theme-specific variation notes
 */

import type { ThemeType, ParsedDefaults } from '../../types';
import { formatValue } from '../formatters/ValueFormatter';
import { extractTransform } from '../formatters/TransformExtractor';
import { isSingleValue } from '../utils/validationUtils';
import { extractValueAtPosition } from '../utils/parserUtils';
import { extractDependenciesFromValue } from './DependencyExtractor';

/**
 * Parses the defaults value (second argument of registerColor).
 * Can be a single value or an object with theme-specific values.
 *
 * @param defaultsRaw - Raw defaults string from source code
 * @returns Parsed defaults with theme values, transforms, and notes
 *
 * @example
 * parseDefaults("'#ffffff'")
 * // Returns: { defaults: { dark: '#ffffff', light: '#ffffff', ... }, transforms: [], notes: [] }
 *
 * @example
 * parseDefaults("{ dark: '#000', light: '#fff' }")
 * // Returns: { defaults: { dark: '#000', light: '#fff', hcDark: '', hcLight: '' }, transforms: [], notes: [] }
 */
export function parseDefaults(defaultsRaw: string): ParsedDefaults {
  const defaults: Record<ThemeType, string> = {
    dark: '',
    light: '',
    hcDark: '',
    hcLight: '',
  };
  const transforms = new Set<string>();
  const notes: string[] = [];

  // Handle null
  if (defaultsRaw === 'null') {
    return {
      defaults,
      transforms: [],
      notes: ['All themes: null (inherits or not used)'],
    };
  }

  // Handle single value (applies to all themes)
  if (isSingleValue(defaultsRaw)) {
    const value = formatValue(defaultsRaw);
    defaults.dark = defaults.light = defaults.hcDark = defaults.hcLight = value;
    const transform = extractTransform(defaultsRaw);
    if (transform) {
      transforms.add(transform);
    }
    return { defaults, transforms: Array.from(transforms), notes };
  }

  // Parse object format - extract each theme value
  const themeValues = extractThemeValues(defaultsRaw);
  const themeTransforms: Partial<Record<ThemeType, string>> = {};

  for (const theme of ['dark', 'light', 'hcDark', 'hcLight'] as ThemeType[]) {
    if (themeValues[theme] !== undefined) {
      defaults[theme] = formatValue(themeValues[theme]);
      const transform = extractTransform(themeValues[theme]);
      if (transform) {
        transforms.add(transform);
        themeTransforms[theme] = transform;
      }
    }
  }

  // Check for theme-specific differences and add notes
  const darkTransform = themeTransforms.dark || '';
  const lightTransform = themeTransforms.light || '';

  if (darkTransform && lightTransform && darkTransform !== lightTransform) {
    notes.push(`Theme-specific transforms: dark uses ${darkTransform}, light uses ${lightTransform}`);
  }

  // Check for theme-specific dependencies
  const darkDeps = extractDependenciesFromValue(defaults.dark);
  const lightDeps = extractDependenciesFromValue(defaults.light);
  if (darkDeps.length > 0 || lightDeps.length > 0) {
    const darkOnly = darkDeps.filter((d) => !lightDeps.includes(d));
    const lightOnly = lightDeps.filter((d) => !darkDeps.includes(d));
    if (darkOnly.length > 0 || lightOnly.length > 0) {
      if (darkOnly.length > 0) notes.push(`Dark-only dependency: ${darkOnly.join(', ')}`);
      if (lightOnly.length > 0) notes.push(`Light-only dependency: ${lightOnly.join(', ')}`);
    }
  }

  return { defaults, transforms: Array.from(transforms), notes };
}

/**
 * Extracts theme-specific values from an object like:
 * { dark: value1, light: value2, hcDark: value3, hcLight: value4 }
 *
 * @param raw - Raw object string
 * @returns Object mapping theme names to their raw values
 */
export function extractThemeValues(raw: string): Partial<Record<ThemeType, string>> {
  const result: Partial<Record<ThemeType, string>> = {};
  const themes: ThemeType[] = ['dark', 'light', 'hcDark', 'hcLight'];

  for (const theme of themes) {
    const regex = new RegExp(`${theme}\\s*:\\s*`);
    const match = raw.match(regex);
    if (match && match.index !== undefined) {
      const startIndex = match.index + match[0].length;
      result[theme] = extractValueAtPosition(raw, startIndex);
    }
  }

  return result;
}
