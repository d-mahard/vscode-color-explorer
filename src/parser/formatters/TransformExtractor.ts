/**
 * Transform Extractor
 *
 * Extracts transform function names and parameters from color values.
 * Transform functions modify colors (transparent, lighten, darken, etc.).
 */

/**
 * Extracts the transform function name and parameters from a raw value.
 * Returns null if no transform is found.
 *
 * @param raw - The raw value string
 * @returns Transform description string or null
 *
 * @example
 * extractTransform('transparent(editorBackground, 0.5)') // 'transparent(0.5)'
 * extractTransform('lighten(base, 0.1)') // 'lighten(0.1)'
 * extractTransform('#ffffff') // null
 */
export function extractTransform(raw: string): string | null {
  if (!raw) return null;

  const transformPatterns: Array<{ pattern: RegExp; name: string }> = [
    { pattern: /transparent\s*\([^)]+,\s*([\d.]+)\s*\)/, name: 'transparent' },
    { pattern: /lighten\s*\([^)]+,\s*([\d.]+)\s*\)/, name: 'lighten' },
    { pattern: /darken\s*\([^)]+,\s*([\d.]+)\s*\)/, name: 'darken' },
    { pattern: /lessProminent\s*\(/, name: 'lessProminent' },
    { pattern: /oneOf\s*\(/, name: 'oneOf' },
    { pattern: /ifDefinedThenElse\s*\(/, name: 'ifDefinedThenElse' },
    { pattern: /opaque\s*\(/, name: 'opaque' },
    { pattern: /ColorTransformType\.Mix/, name: 'mix' },
  ];

  for (const { pattern, name } of transformPatterns) {
    const match = raw.match(pattern);
    if (match) {
      // If we captured a parameter (like 0.5), include it
      if (match[1]) {
        return `${name}(${match[1]})`;
      }
      return name;
    }
  }

  return null;
}
