import { describe, it, expect } from 'vitest';
import { extractBalancedParens, extractValueAtPosition } from '../parserUtils';

describe('extractBalancedParens', () => {
  it('should extract simple content', () => {
    const code = 'func(a, b, c)';
    const result = extractBalancedParens(code, 5); // Start after '('
    expect(result).toBe('a, b, c');
  });

  it('should handle nested parentheses', () => {
    const code = 'func(a, nested(b, c), d)';
    const result = extractBalancedParens(code, 5);
    expect(result).toBe('a, nested(b, c), d');
  });

  it('should handle multiple levels of nesting', () => {
    const code = 'func(a, f1(b, f2(c, d)), e)';
    const result = extractBalancedParens(code, 5);
    expect(result).toBe('a, f1(b, f2(c, d)), e');
  });

  it('should return null for unbalanced parentheses', () => {
    const code = 'func(a, b, c';
    const result = extractBalancedParens(code, 5);
    expect(result).toBeNull();
  });

  it('should handle empty content', () => {
    const code = 'func()';
    const result = extractBalancedParens(code, 5);
    expect(result).toBe('');
  });

  it('should handle complex real-world case', () => {
    const code = `registerColor('id', { dark: transparent(bg, 0.5), light: '#fff' }, 'desc')`;
    const result = extractBalancedParens(code, 14); // After 'registerColor('
    expect(result).toBe(`'id', { dark: transparent(bg, 0.5), light: '#fff' }, 'desc'`);
  });
});

describe('extractValueAtPosition', () => {
  it('should extract simple value', () => {
    const obj = '  value1, value2';
    const result = extractValueAtPosition(obj, 0);
    expect(result).toBe('value1');
  });

  it('should handle nested objects', () => {
    const obj = '{ nested: { a: 1 } }, next';
    const result = extractValueAtPosition(obj, 0);
    expect(result).toBe('{ nested: { a: 1 } }');
  });

  it('should handle function calls', () => {
    const obj = 'transparent(bg, 0.5), light';
    const result = extractValueAtPosition(obj, 0);
    expect(result).toBe('transparent(bg, 0.5)');
  });

  it('should handle quoted strings', () => {
    const obj = `'#FFFFFF', light: '#000000'`;
    const result = extractValueAtPosition(obj, 0);
    expect(result).toBe(`'#FFFFFF'`);
  });

  it('should extract value after colon in object', () => {
    const obj = 'dark: transparent(bg, 0.5), light: #fff';
    const darkStart = obj.indexOf('transparent');
    const result = extractValueAtPosition(obj, darkStart);
    expect(result).toBe('transparent(bg, 0.5)');
  });

  it('should handle closing bracket', () => {
    const obj = '#fff }';
    const result = extractValueAtPosition(obj, 0);
    expect(result).toBe('#fff');
  });

  it('should skip leading whitespace', () => {
    const obj = '   value';
    const result = extractValueAtPosition(obj, 0);
    expect(result).toBe('value');
  });
});
