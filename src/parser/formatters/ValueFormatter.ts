/**
 * Value Formatter
 *
 * Formats and normalizes color values from various source formats
 * (hex, RGBA, Color.xxx, transforms, etc.) into standardized strings.
 */

/**
 * Formats a raw value string into a normalized color value.
 * Handles multiple formats: hex colors, RGBA values, Color constants, transforms, etc.
 *
 * @param raw - The raw value string from source code
 * @returns Normalized color value string
 */
export function formatValue(raw: string): string {
  if (!raw) return '';

  raw = raw.trim().replace(/,\s*$/, '').trim();

  // Handle null
  if (raw === 'null') return 'null';

  // Handle Color.xxx constants
  if (raw.startsWith('Color.')) return raw;

  // Handle hex strings - strip quotes
  if (raw.startsWith("'#") || raw.startsWith('"#')) {
    return raw.replace(/['"]/g, '');
  }

  // Handle quoted color ID references like 'sideBar.background' or 'foreground'
  // These are string references to other color IDs
  if ((raw.startsWith("'") && raw.endsWith("'")) || (raw.startsWith('"') && raw.endsWith('"'))) {
    const unquoted = raw.slice(1, -1);
    // If it looks like a color ID (alphanumeric with dots), return unquoted
    if (/^[a-zA-Z][a-zA-Z0-9.]*$/.test(unquoted)) {
      return unquoted;
    }
  }

  // Handle new Color(new RGBA(...))
  if (raw.includes('new Color')) {
    const rgbaMatch = raw.match(/RGBA\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/);
    if (rgbaMatch) {
      const [, r, g, b, a] = rgbaMatch;
      if (a !== undefined && parseFloat(a) < 1) {
        return `rgba(${r},${g},${b},${a})`;
      }
      return `#${toHex(parseInt(r))}${toHex(parseInt(g))}${toHex(parseInt(b))}`;
    }
  }

  // Handle transform functions - keep them complete
  if (
    raw.includes('transparent(') ||
    raw.includes('lighten(') ||
    raw.includes('darken(') ||
    raw.includes('lessProminent(') ||
    raw.includes('oneOf(') ||
    raw.includes('ifDefinedThenElse(') ||
    raw.includes('opaque(')
  ) {
    return raw.replace(/\s+/g, ' ').replace(/\n/g, '');
  }

  // Handle object transforms (ColorTransformType)
  if (raw.includes('op:') || raw.includes('ColorTransformType')) {
    return formatObjectTransform(raw);
  }

  // Variable reference
  return raw;
}

/**
 * Formats object-based transform definitions (ColorTransformType).
 * Converts verbose object syntax to compact function syntax.
 *
 * @param raw - The raw object transform string
 * @returns Formatted transform string
 *
 * @example
 * formatObjectTransform("{ op: ColorTransformType.Mix, color: bg, with: fg, ratio: 0.5 }")
 * // Returns: "mix(bg, fg, 0.5)"
 */
export function formatObjectTransform(raw: string): string {
  if (raw.includes('ColorTransformType.Mix')) {
    const colorMatch = raw.match(/color:\s*(\w+)/);
    const withMatch = raw.match(/with:\s*(\w+)/);
    const ratioMatch = raw.match(/ratio:\s*([\d.]+)/);
    const color = colorMatch ? colorMatch[1] : '?';
    const withColor = withMatch ? withMatch[1] : '?';
    const ratio = ratioMatch ? ratioMatch[1] : '0.5';
    return `mix(${color}, ${withColor}, ${ratio})`;
  }
  return raw.replace(/\s+/g, ' ').replace(/\n/g, '').substring(0, 100);
}

/**
 * Converts a number to a 2-digit hexadecimal string.
 * Used for RGB to hex conversion.
 *
 * @param n - Number to convert (0-255)
 * @returns 2-digit hex string
 *
 * @example
 * toHex(255) // 'ff'
 * toHex(16)  // '10'
 * toHex(0)   // '00'
 */
export function toHex(n: number): string {
  const hex = n.toString(16);
  return hex.length === 1 ? '0' + hex : hex;
}
