import { describe, it, expect } from 'vitest';
import { formatValue, formatObjectTransform, toHex } from '../ValueFormatter';

describe('formatValue', () => {
  it('should return empty for empty input', () => {
    expect(formatValue('')).toBe('');
  });

  it('should handle null', () => {
    expect(formatValue('null')).toBe('null');
  });

  it('should preserve Color constants', () => {
    expect(formatValue('Color.white')).toBe('Color.white');
    expect(formatValue('Color.transparent')).toBe('Color.transparent');
  });

  it('should strip quotes from hex colors', () => {
    expect(formatValue("'#FFFFFF'")).toBe('#FFFFFF');
    expect(formatValue('"#000000"')).toBe('#000000');
  });

  it('should unquote color ID references', () => {
    expect(formatValue("'editor.background'")).toBe('editor.background');
    expect(formatValue('"foreground"')).toBe('foreground');
    expect(formatValue("'sideBar.background'")).toBe('sideBar.background');
  });

  it('should keep non-color-id quoted strings as-is', () => {
    // Quoted strings that aren't color IDs should remain quoted
    const result = formatValue("'some text'");
    // Should preserve quotes for non-alphanumeric-dot strings
    expect(result).toBe("'some text'");
  });

  it('should convert RGBA to hex or rgba', () => {
    expect(formatValue('new Color(new RGBA(255, 255, 255))')).toBe('#ffffff');
    expect(formatValue('new Color(new RGBA(30, 30, 30))')).toBe('#1e1e1e');
    expect(formatValue('new Color(new RGBA(255, 0, 0, 0.5))')).toBe('rgba(255,0,0,0.5)');
  });

  it('should normalize transform functions', () => {
    const input = `transparent(
      background,
      0.5
    )`;
    const result = formatValue(input);
    expect(result).not.toContain('\n');
    expect(result).toContain('transparent');
  });

  it('should preserve variable references', () => {
    expect(formatValue('foreground')).toBe('foreground');
    expect(formatValue('editorBackground')).toBe('editorBackground');
  });

  it('should remove trailing commas', () => {
    expect(formatValue('#FFFFFF,')).toBe('#FFFFFF');
    expect(formatValue('value  ,  ')).toBe('value');
  });
});

describe('formatObjectTransform', () => {
  it('should format Mix transform', () => {
    const input = '{ op: ColorTransformType.Mix, color: bg, with: fg, ratio: 0.5 }';
    const result = formatObjectTransform(input);
    expect(result).toBe('mix(bg, fg, 0.5)');
  });

  it('should handle missing ratio', () => {
    const input = '{ op: ColorTransformType.Mix, color: bg, with: fg }';
    const result = formatObjectTransform(input);
    expect(result).toContain('0.5'); // Default ratio
  });

  it('should truncate long non-Mix transforms', () => {
    const longInput = 'a'.repeat(200);
    const result = formatObjectTransform(longInput);
    expect(result.length).toBeLessThanOrEqual(100);
  });
});

describe('toHex', () => {
  it('should convert single digit to 2-digit hex', () => {
    expect(toHex(0)).toBe('00');
    expect(toHex(5)).toBe('05');
    expect(toHex(15)).toBe('0f');
  });

  it('should convert 2-digit numbers correctly', () => {
    expect(toHex(16)).toBe('10');
    expect(toHex(255)).toBe('ff');
    expect(toHex(128)).toBe('80');
  });

  it('should handle common RGB values', () => {
    expect(toHex(0)).toBe('00');
    expect(toHex(30)).toBe('1e');
    expect(toHex(204)).toBe('cc');
    expect(toHex(255)).toBe('ff');
  });
});
