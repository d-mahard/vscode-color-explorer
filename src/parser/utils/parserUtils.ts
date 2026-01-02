/**
 * Parser Utility Functions
 *
 * Low-level parsing utilities for extracting content from TypeScript source code.
 */

/**
 * Extracts content within balanced parentheses starting from a given index.
 * Handles nested parentheses correctly.
 *
 * @param content - The full source code string
 * @param startIndex - Index of the character after the opening '('
 * @returns The content between the parentheses, or null if unbalanced
 *
 * @example
 * const code = "func(a, nested(b, c), d)";
 * extractBalancedParens(code, 5) // Returns: "a, nested(b, c), d"
 */
export function extractBalancedParens(
  content: string,
  startIndex: number
): string | null {
  let depth = 1;
  let i = startIndex;

  while (i < content.length && depth > 0) {
    const char = content[i];
    if (char === '(') {
      depth++;
    } else if (char === ')') {
      depth--;
    }
    i++;
  }

  // If depth is not 0, parentheses are unbalanced
  if (depth !== 0) {
    return null;
  }

  return content.substring(startIndex, i - 1);
}

/**
 * Extracts a value at a specific position, handling balanced delimiters and strings.
 * Used for parsing object properties like `{ dark: value1, light: value2 }`.
 *
 * @param raw - The source string to extract from
 * @param startIndex - Starting position in the string
 * @returns The extracted value as a string
 *
 * @example
 * const obj = "{ dark: transparent(bg, 0.5), light: '#fff' }";
 * extractValueAtPosition(obj, 8) // Returns: "transparent(bg, 0.5)"
 */
export function extractValueAtPosition(
  raw: string,
  startIndex: number
): string {
  let i = startIndex;
  let depth = 0;
  let inString = false;
  let stringChar = '';

  // Skip leading whitespace
  while (i < raw.length && /\s/.test(raw[i])) {
    i++;
  }

  const valueStart = i;

  while (i < raw.length) {
    const char = raw[i];

    // Handle string literals (single or double quotes)
    if (
      (char === '"' || char === "'") &&
      (i === 0 || raw[i - 1] !== '\\')
    ) {
      if (!inString) {
        inString = true;
        stringChar = char;
      } else if (char === stringChar) {
        inString = false;
      }
    }

    // Only check delimiters when not inside a string
    if (!inString) {
      if (char === '(' || char === '{' || char === '[') {
        depth++;
      } else if (char === ')' || char === '}' || char === ']') {
        depth--;
        // If we hit a closing bracket at depth < 0, we've reached the end
        if (depth < 0) {
          break;
        }
      } else if (char === ',' && depth === 0) {
        // Comma at depth 0 means end of this value
        break;
      }
    }

    i++;
  }

  return raw.substring(valueStart, i).trim();
}
