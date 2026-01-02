import { describe, it, expect } from 'vitest';
import { isHexLike, isSingleValue } from '../validationUtils';

describe('isHexLike', () => {
  it('should recognize 3-digit hex', () => {
    expect(isHexLike('fff')).toBe(true);
    expect(isHexLike('000')).toBe(true);
    expect(isHexLike('A1B')).toBe(true);
  });

  it('should recognize 6-digit hex', () => {
    expect(isHexLike('FFFFFF')).toBe(true);
    expect(isHexLike('000000')).toBe(true);
    expect(isHexLike('1E1E1E')).toBe(true);
  });

  it('should recognize 8-digit hex (with alpha)', () => {
    expect(isHexLike('FFFFFFFF')).toBe(true);
    expect(isHexLike('00000080')).toBe(true);
  });

  it('should reject non-hex strings', () => {
    expect(isHexLike('editor')).toBe(false);
    expect(isHexLike('foreground')).toBe(false);
    expect(isHexLike('GGGGGG')).toBe(false);
  });

  it('should reject hex with wrong length', () => {
    expect(isHexLike('ff')).toBe(false); // Too short
    expect(isHexLike('fffffffff')).toBe(false); // Too long
  });

  it('should be case insensitive', () => {
    expect(isHexLike('AbCdEf')).toBe(true);
    expect(isHexLike('abcdef')).toBe(true);
    expect(isHexLike('ABCDEF')).toBe(true);
  });
});

describe('isSingleValue', () => {
  it('should recognize single values', () => {
    expect(isSingleValue("'#FFFFFF'")).toBe(true);
    expect(isSingleValue('null')).toBe(true);
    expect(isSingleValue('Color.white')).toBe(true);
    expect(isSingleValue('foreground')).toBe(true);
  });

  it('should recognize theme objects', () => {
    expect(isSingleValue('{ dark: "#000", light: "#fff" }')).toBe(false);
    expect(isSingleValue('{ dark: x, light: y, hcDark: z }')).toBe(false);
  });

  it('should handle edge cases', () => {
    // Contains "dark" but not as "dark:"
    expect(isSingleValue('darkMode')).toBe(true);
    expect(isSingleValue('{ darkness: true }')).toBe(true);

    // Actually has "dark:"
    expect(isSingleValue('{ dark: value }')).toBe(false);
  });
});
