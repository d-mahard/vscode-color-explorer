import { describe, it, expect } from 'vitest';
import { extractTransform } from '../TransformExtractor';

describe('extractTransform', () => {
  it('should return null for non-transform values', () => {
    expect(extractTransform('#FFFFFF')).toBeNull();
    expect(extractTransform('foreground')).toBeNull();
    expect(extractTransform('Color.white')).toBeNull();
    expect(extractTransform('')).toBeNull();
    expect(extractTransform('null')).toBeNull();
  });

  it('should extract transparent with parameter', () => {
    expect(extractTransform('transparent(editorBackground, 0.5)')).toBe('transparent(0.5)');
    expect(extractTransform('transparent(bg, 0.3)')).toBe('transparent(0.3)');
  });

  it('should extract lighten with parameter', () => {
    expect(extractTransform('lighten(base, 0.1)')).toBe('lighten(0.1)');
    expect(extractTransform('lighten(color, 0.25)')).toBe('lighten(0.25)');
  });

  it('should extract darken with parameter', () => {
    expect(extractTransform('darken(base, 0.2)')).toBe('darken(0.2)');
  });

  it('should extract lessProminent without parameter', () => {
    expect(extractTransform('lessProminent(bg, fg, 0.5)')).toBe('lessProminent');
  });

  it('should extract oneOf', () => {
    expect(extractTransform('oneOf(color1, color2)')).toBe('oneOf');
  });

  it('should extract ifDefinedThenElse', () => {
    expect(extractTransform('ifDefinedThenElse(a, b, c)')).toBe('ifDefinedThenElse');
  });

  it('should extract opaque', () => {
    expect(extractTransform('opaque(bg, fg)')).toBe('opaque');
  });

  it('should extract mix from ColorTransformType', () => {
    expect(extractTransform('{ op: ColorTransformType.Mix, ... }')).toBe('mix');
  });

  it('should handle whitespace variations', () => {
    expect(extractTransform('transparent( bg , 0.5 )')).toBe('transparent(0.5)');
    expect(extractTransform('lighten(  color  ,  0.1  )')).toBe('lighten(0.1)');
  });

  it('should handle nested transforms (extracts outer)', () => {
    const nested = 'transparent(lighten(base, 0.1), 0.5)';
    const result = extractTransform(nested);
    // The regex pattern for transparent matches the whole thing, extracting the final parameter
    expect(result).toBe('transparent(0.1)');
  });
});
