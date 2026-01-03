import { describe, it, expect } from 'vitest';
import { extractDependencies, extractDependenciesFromValue } from '../DependencyExtractor';

describe('extractDependencies', () => {
  it('should extract quoted color IDs', () => {
    const deps = extractDependencies("transparent('editor.background', 0.5)");
    expect(deps).toContain('editor.background');
  });

  it('should extract variable references', () => {
    const deps = extractDependencies('{ dark: editorBackground, light: panelBackground }');
    expect(deps).toContain('editorBackground');
    expect(deps).toContain('panelBackground');
  });

  it('should filter out Color methods', () => {
    // Test case from editorUnnecessaryCode.opacity
    const deps = extractDependencies("Color.fromHex('#000a')");
    expect(deps).not.toContain('fromHex');
    expect(deps).not.toContain('Color');
  });

  it('should filter out color literals', () => {
    // Test case from activityBar.foreground
    const deps = extractDependencies('Color.white');
    expect(deps).not.toContain('white');
    expect(deps).not.toContain('Color');
  });

  it('should filter out all color literal keywords', () => {
    const colorLiterals = ['white', 'black', 'red', 'blue', 'green', 'cyan', 'lightgrey'];
    colorLiterals.forEach(color => {
      const deps = extractDependencies(`Color.${color}`);
      expect(deps).not.toContain(color);
    });
  });

  it('should filter out transform function names', () => {
    const deps = extractDependencies('transparent(editorBackground, 0.5)');
    expect(deps).not.toContain('transparent');
    expect(deps).toContain('editorBackground');
  });

  it('should handle null values', () => {
    const deps = extractDependencies('null');
    expect(deps).toHaveLength(0);
  });
});

describe('extractDependenciesFromValue', () => {
  it('should extract variable references from formatted values', () => {
    const deps = extractDependenciesFromValue('transparent(editorBackground, 0.5)');
    expect(deps).toContain('editorBackground');
  });

  it('should filter out Color methods using KEYWORDS', () => {
    // Test case from editorUnnecessaryCode.opacity
    const deps = extractDependenciesFromValue("Color.fromHex('#000a')");
    expect(deps).not.toContain('fromHex');
    expect(deps).not.toContain('Color');
  });

  it('should filter out color literals using KEYWORDS', () => {
    // Test case from activityBar.foreground
    const deps = extractDependenciesFromValue('Color.white');
    expect(deps).not.toContain('white');
    expect(deps).not.toContain('Color');
  });

  it('should filter out transform function names', () => {
    const deps = extractDependenciesFromValue('transparent(editorBg, 0.5)');
    expect(deps).not.toContain('transparent');
    expect(deps).toContain('editorBg');
  });

  it('should return empty array for null values', () => {
    expect(extractDependenciesFromValue('null')).toHaveLength(0);
    expect(extractDependenciesFromValue('')).toHaveLength(0);
  });

  it('should filter out all color-related keywords', () => {
    // These keywords are in the main KEYWORDS set
    const keywords = ['Color', 'nls', 'localize', 'fromHex', 'white', 'black', 'transparent'];
    keywords.forEach(keyword => {
      const deps = extractDependenciesFromValue(keyword);
      expect(deps).not.toContain(keyword);
    });
  });
});
