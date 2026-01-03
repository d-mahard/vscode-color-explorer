/**
 * Argument Extractor
 *
 * Parses the arguments of `registerColor()` calls to extract:
 * - Color ID (first argument)
 * - Defaults object/value (second argument)
 * - Description (third argument)
 */

import type { ParsedArgs } from '../../types';

/**
 * Parses the arguments of a registerColor() call.
 * registerColor has the signature: registerColor(id, defaults, description, needsTransparency?)
 *
 * @param argsContent - The content between the parentheses of registerColor()
 * @returns Parsed arguments or null if parsing fails
 *
 * @example
 * parseRegisterColorArgs("'editor.background', { dark: '#1E1E1E', light: '#fff' }, 'Background color'")
 * // Returns: { colorId: 'editor.background', defaultsRaw: "{ dark: '#1E1E1E', light: '#fff' }", description: 'Background color' }
 */
export function parseRegisterColorArgs(argsContent: string): ParsedArgs | null {
  // First argument: color ID string
  const idMatch = argsContent.match(/^\s*['"]([^'"]+)['"]\s*,\s*/);
  if (!idMatch) return null;

  const colorId = idMatch[1];
  let remaining = argsContent.substring(idMatch[0].length);

  // Find where the defaults end and description begins
  // Description can be: localize(), nls.localize(), or a direct string
  // Note: Handle escaped quotes like \' in single-quoted strings
  const descPatterns = [
    // nls.localize('key', "description") - double quoted description with escaped quotes
    {
      regex: /,\s*nls\.localize\s*\(\s*['"][^'"]*['"]\s*,\s*"((?:[^"\\]|\\.)*)"\s*\)/,
      type: 'localize',
    },
    // nls.localize('key', 'description') - single quoted, handles escaped apostrophes \'
    {
      regex: /,\s*nls\.localize\s*\(\s*['"][^'"]*['"]\s*,\s*'((?:[^'\\]|\\.)*)'\s*\)/,
      type: 'localize',
    },
    // localize('key', "description") - double quoted description with escaped quotes
    {
      regex: /,\s*localize\s*\(\s*['"][^'"]*['"]\s*,\s*"((?:[^"\\]|\\.)*)"\s*\)/,
      type: 'localize',
    },
    // localize('key', 'description') - single quoted, handles escaped apostrophes \'
    {
      regex: /,\s*localize\s*\(\s*['"][^'"]*['"]\s*,\s*'((?:[^'\\]|\\.)*)'\s*\)/,
      type: 'localize',
    },
    // Direct string: , "description" at end - with escaped quotes
    { regex: /,\s*"((?:[^"\\]|\\.)*)"\s*\)?\s*$/, type: 'direct' },
    // Direct string: , 'description' at end (with escaped quotes)
    { regex: /,\s*'((?:[^'\\]|\\.)*)'\s*\)?\s*$/, type: 'direct' },
  ];

  let description = '';
  let defaultsRaw = remaining;

  for (const { regex } of descPatterns) {
    const descMatch = remaining.match(regex);
    if (descMatch) {
      const descIndex = remaining.indexOf(descMatch[0]);
      defaultsRaw = remaining.substring(0, descIndex).trim();
      // Unescape escaped quotes in description
      description = descMatch[1].replace(/\\'/g, "'").replace(/\\"/g, '"');
      break;
    }
  }

  // Clean up trailing comma from defaults
  defaultsRaw = defaultsRaw.replace(/,\s*$/, '').trim();

  return { colorId, defaultsRaw, description };
}
