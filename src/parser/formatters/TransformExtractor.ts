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

  // For transforms with numeric parameters, find the LAST comma and number before the closing paren
  // This handles nested transforms correctly: transparent(lighten(base, 0.1), 0.5) -> transparent(0.5)
  // Also handles method-style transforms: Color.fromHex('#808080').transparent(0.2) -> transparent(0.2)
  const transformPatterns: Array<{ pattern: RegExp; name: string }> = [
    { pattern: /(?:^|\.)transparent\s*\(/, name: 'transparent' },
    { pattern: /(?:^|\.)lighten\s*\(/, name: 'lighten' },
    { pattern: /(?:^|\.)darken\s*\(/, name: 'darken' },
    { pattern: /(?:^|\.)lessProminent\s*\(/, name: 'lessProminent' },
    { pattern: /(?:^|\.)oneOf\s*\(/, name: 'oneOf' },
    { pattern: /(?:^|\.)ifDefinedThenElse\s*\(/, name: 'ifDefinedThenElse' },
    { pattern: /(?:^|\.)opaque\s*\(/, name: 'opaque' },
    { pattern: /ColorTransformType\.Mix/, name: 'mix' },
  ];

  for (const { pattern, name } of transformPatterns) {
    if (pattern.test(raw)) {
      // For functions that take a final numeric parameter, extract it
      if (['transparent', 'lighten', 'darken'].includes(name)) {
        // Find the last number before the closing paren at the end
        // Matches both: transparent(color, 0.5) and .transparent(0.5)
        const paramMatch = raw.match(/[\(,]\s*([\d.]+)\s*\)$/);
        if (paramMatch) {
          return `${name}(${paramMatch[1]})`;
        }
      }
      return name;
    }
  }

  return null;
}
