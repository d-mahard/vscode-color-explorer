/**
 * Validation Utility Functions
 *
 * Helper functions for validating and checking string patterns.
 */

/**
 * Checks if a string looks like a hexadecimal color value.
 * Used to filter out hex-like strings from dependency detection.
 *
 * @param str - The string to check
 * @returns true if the string matches hex color pattern (3-8 hex digits)
 *
 * @example
 * isHexLike('1E1E1E') // true
 * isHexLike('fff')    // true
 * isHexLike('editor') // false
 */
export function isHexLike(str: string): boolean {
  return /^[0-9A-Fa-f]{3,8}$/.test(str);
}

/**
 * Checks if a defaults value is a single value (not an object with theme variants).
 * Single values apply to all themes, while objects specify per-theme values.
 *
 * @param raw - The raw defaults string
 * @returns true if it's a single value, false if it's a theme object
 *
 * @example
 * isSingleValue("'#fff'") // true (applies to all themes)
 * isSingleValue("{ dark: '#000', light: '#fff' }") // false (theme-specific)
 */
export function isSingleValue(raw: string): boolean {
  // If it contains theme keywords with colons, it's an object with theme variants
  return !raw.includes('dark:') && !raw.includes('light:');
}
