import { describe, it, expect } from 'vitest';
import { ColorParser } from '../ColorParser';
import { sampleColorsContent } from './fixtures/sample-colors-content';

describe('ColorParser', () => {
  it('should parse registerColor calls from content', () => {
    const parser = new ColorParser();
    parser.parseFileContent(sampleColorsContent, 'test.ts');

    expect(parser.getColorCount()).toBeGreaterThan(0);
  });

  it('should extract correct color IDs', () => {
    const parser = new ColorParser();
    parser.parseFileContent(sampleColorsContent, 'test.ts');

    const colorIds = parser.getColorIds();
    expect(colorIds).toContain('foreground');
    expect(colorIds).toContain('focusBorder');
    expect(colorIds).toContain('widget.shadow');
    expect(colorIds).toContain('editor.background');
  });

  it('should create theme-separated data', () => {
    const parser = new ColorParser();
    parser.parseFiles([{ content: sampleColorsContent, path: 'test.ts' }]);

    const versionData = parser.toVersionData('1.85.0');

    expect(versionData.version).toBe('1.85.0');
    expect(versionData.themes.dark).toBeDefined();
    expect(versionData.themes.light).toBeDefined();
    expect(versionData.themes.hcDark).toBeDefined();
    expect(versionData.themes.hcLight).toBeDefined();
  });

  it('should parse theme-specific defaults correctly', () => {
    const parser = new ColorParser();
    parser.parseFiles([{ content: sampleColorsContent, path: 'test.ts' }]);

    const versionData = parser.toVersionData('1.85.0');

    const darkForeground = versionData.themes.dark.colors.get('foreground');
    const lightForeground = versionData.themes.light.colors.get('foreground');

    expect(darkForeground).toBeDefined();
    expect(lightForeground).toBeDefined();
    expect(darkForeground?.defaultValue).toBe('#CCCCCC');
    expect(lightForeground?.defaultValue).toBe('#616161');
  });

  it('should handle null defaults', () => {
    const parser = new ColorParser();
    parser.parseFiles([{ content: sampleColorsContent, path: 'test.ts' }]);

    const versionData = parser.toVersionData('1.85.0');

    const contrastBorder = versionData.themes.dark.colors.get('contrastBorder');
    expect(contrastBorder).toBeDefined();
    expect(contrastBorder?.defaultValue).toBe('');
  });

  it('should extract dependencies', () => {
    const parser = new ColorParser();
    parser.parseFiles([{ content: sampleColorsContent, path: 'test.ts' }]);

    const versionData = parser.toVersionData('1.85.0');

    const selectionBg = versionData.themes.dark.colors.get('selectionBackground');
    expect(selectionBg).toBeDefined();
    expect(selectionBg?.dependsOn).toContain('foreground');
  });

  it('should extract transforms', () => {
    const parser = new ColorParser();
    parser.parseFiles([{ content: sampleColorsContent, path: 'test.ts' }]);

    const versionData = parser.toVersionData('1.85.0');

    const selectionBg = versionData.themes.dark.colors.get('selectionBackground');
    expect(selectionBg).toBeDefined();
    expect(selectionBg?.transform).toContain('transparent');
  });

  it('should compute reverse dependencies (usedBy)', () => {
    const parser = new ColorParser();
    parser.parseFiles([{ content: sampleColorsContent, path: 'test.ts' }]);

    const versionData = parser.toVersionData('1.85.0');

    const foreground = versionData.themes.dark.colors.get('foreground');
    expect(foreground).toBeDefined();
    expect(foreground?.usedBy.length).toBeGreaterThan(0);
    expect(foreground?.usedBy).toContain('selectionBackground');
  });

  it('should include source file path', () => {
    const parser = new ColorParser();
    parser.parseFiles([{ content: sampleColorsContent, path: 'baseColors.ts' }]);

    const versionData = parser.toVersionData('1.85.0');

    const foreground = versionData.themes.dark.colors.get('foreground');
    expect(foreground?.source).toBe('baseColors.ts');
  });

  it('should handle multiple files', () => {
    const file1 = `export const color1 = registerColor('color1', '#fff', 'Color 1');`;
    const file2 = `export const color2 = registerColor('color2', '#000', 'Color 2');`;

    const parser = new ColorParser();
    parser.parseFiles([
      { content: file1, path: 'file1.ts' },
      { content: file2, path: 'file2.ts' },
    ]);

    expect(parser.getColorCount()).toBe(2);
    expect(parser.getColorIds()).toContain('color1');
    expect(parser.getColorIds()).toContain('color2');
  });

  it('should have correct timestamp', () => {
    const parser = new ColorParser();
    parser.parseFiles([{ content: sampleColorsContent, path: 'test.ts' }]);

    const before = Date.now();
    const versionData = parser.toVersionData('1.85.0');
    const after = Date.now();

    expect(versionData.fetchedAt).toBeGreaterThanOrEqual(before);
    expect(versionData.fetchedAt).toBeLessThanOrEqual(after);
  });

  it('should handle variable references correctly', () => {
    const content = `
      export const base = registerColor('base', '#fff', 'Base');
      export const derived = registerColor('derived', { dark: base, light: base }, 'Derived');
    `;

    const parser = new ColorParser();
    parser.parseFiles([{ content, path: 'test.ts' }]);

    const versionData = parser.toVersionData('1.0.0');
    const derived = versionData.themes.dark.colors.get('derived');

    expect(derived?.dependsOn).toContain('base');
  });
});
