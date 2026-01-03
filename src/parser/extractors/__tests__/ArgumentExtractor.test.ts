import { describe, it, expect } from 'vitest';
import { parseRegisterColorArgs } from '../ArgumentExtractor';

describe('parseRegisterColorArgs', () => {
  it('should parse simple arguments', () => {
    const args = `'foreground', '#CCCCCC', 'Overall foreground color'`;
    const result = parseRegisterColorArgs(args);

    expect(result).not.toBeNull();
    expect(result?.colorId).toBe('foreground');
    expect(result?.defaultsRaw).toBe("'#CCCCCC'"); // Raw includes quotes
    expect(result?.description).toBe('Overall foreground color');
  });

  it('should parse with object defaults', () => {
    const args = `'editor.background', { dark: '#1E1E1E', light: '#FFFFFF' }, 'Editor background'`;
    const result = parseRegisterColorArgs(args);

    expect(result).not.toBeNull();
    expect(result?.colorId).toBe('editor.background');
    expect(result?.defaultsRaw).toBe(`{ dark: '#1E1E1E', light: '#FFFFFF' }`);
    expect(result?.description).toBe('Editor background');
  });

  it('should parse with nls.localize description', () => {
    const args = `'errorForeground', '#F48771', nls.localize('errorForeground', "Overall error color")`;
    const result = parseRegisterColorArgs(args);

    expect(result).not.toBeNull();
    expect(result?.colorId).toBe('errorForeground');
    expect(result?.description).toBe('Overall error color');
  });

  it('should parse with localize description', () => {
    const args = `'focusBorder', '#007FD4', localize('focusBorder', "Focus border color")`;
    const result = parseRegisterColorArgs(args);

    expect(result).not.toBeNull();
    expect(result?.description).toBe('Focus border color');
  });

  it('should handle escaped quotes in description', () => {
    const args = `'test', '#fff', 'Editor\\'s background'`;
    const result = parseRegisterColorArgs(args);

    expect(result).not.toBeNull();
    expect(result?.description).toBe("Editor's background");
  });

  it('should parse with single-quoted description', () => {
    const args = `'widget.shadow', { dark: '#000000', light: '#A8A8A8' }, 'Shadow color of widgets'`;
    const result = parseRegisterColorArgs(args);

    expect(result).not.toBeNull();
    expect(result?.description).toBe('Shadow color of widgets');
  });

  it('should handle null defaults', () => {
    const args = `'contrastBorder', null, 'Extra border for contrast'`;
    const result = parseRegisterColorArgs(args);

    expect(result).not.toBeNull();
    expect(result?.defaultsRaw).toBe('null');
  });

  it('should handle complex nested defaults', () => {
    const args = `'selection.background', { dark: transparent(foreground, 0.3), light: transparent(foreground, 0.3) }, 'Selection background'`;
    const result = parseRegisterColorArgs(args);

    expect(result).not.toBeNull();
    expect(result?.defaultsRaw).toContain('transparent(foreground, 0.3)');
  });

  it('should return null for invalid input', () => {
    expect(parseRegisterColorArgs('')).toBeNull();
    expect(parseRegisterColorArgs('invalid')).toBeNull();
    expect(parseRegisterColorArgs('123, 456')).toBeNull();
  });

  it('should handle multi-line defaults', () => {
    const args = `'test', {
      dark: '#000',
      light: '#fff'
    }, 'Test color'`;
    const result = parseRegisterColorArgs(args);

    expect(result).not.toBeNull();
    expect(result?.colorId).toBe('test');
  });

  it('should handle escaped quotes in localize() description', () => {
    // Test case from editorGroupHeader.noTabsBackground
    const args = `'editorGroupHeader.noTabsBackground', editorBackground, localize('editorGroupHeaderBackground', "Background color of the editor group title header when (\\"workbench.editor.showTabs\\": \\"single\\"). Editor groups are the containers of editors.")`;
    const result = parseRegisterColorArgs(args);

    expect(result).not.toBeNull();
    expect(result?.colorId).toBe('editorGroupHeader.noTabsBackground');
    expect(result?.defaultsRaw).toBe('editorBackground');
    expect(result?.description).toBe('Background color of the editor group title header when ("workbench.editor.showTabs": "single"). Editor groups are the containers of editors.');
  });

  it('should handle escaped quotes in nls.localize() description', () => {
    const args = `'test.color', '#fff', nls.localize('testKey', "Text with \\"quoted\\" words")`;
    const result = parseRegisterColorArgs(args);

    expect(result).not.toBeNull();
    expect(result?.colorId).toBe('test.color');
    expect(result?.description).toBe('Text with "quoted" words');
  });
});
