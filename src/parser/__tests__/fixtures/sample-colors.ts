/**
 * Sample VS Code color definitions for testing
 * Based on real VS Code source code patterns
 */

// Sample 1: Simple single value (applies to all themes)
export const foreground = registerColor('foreground', {
	dark: '#CCCCCC',
	light: '#616161',
	hcDark: '#FFFFFF',
	hcLight: '#292929'
}, 'Overall foreground color. This color is only used if not overridden by a component.');

// Sample 2: Theme-specific values
export const focusBorder = registerColor('focusBorder', {
	dark: '#007FD4',
	light: '#0090F1',
	hcDark: '#F38518',
	hcLight: '#0F4A85'
}, 'Overall border color for focused elements. This color is only used if not overridden by a component.');

// Sample 3: Using transparent function
export const selectionBackground = registerColor('selectionBackground', {
	dark: transparent(foreground, 0.3),
	light: transparent(foreground, 0.3),
	hcDark: null,
	hcLight: null
}, 'The background color of text selections in the workbench.');

// Sample 4: Color reference by string
export const widgetShadow = registerColor('widget.shadow', { dark: '#000000', light: '#A8A8A8', hcDark: null, hcLight: null }, 'Shadow color of widgets such as find/replace inside the editor.');

// Sample 5: Null value
export const contrastBorder = registerColor('contrastBorder', null, 'An extra border around elements to separate them from others for greater contrast.');

// Sample 6: Using nls.localize for description
export const errorForeground = registerColor('errorForeground', { dark: '#F48771', light: '#A1260D', hcDark: '#F48771', hcLight: '#B5200D' }, nls.localize('errorForeground', "Overall foreground color for error messages. This color is only used if not overridden by a component."));

// Sample 7: Complex dependency
export const listActiveSelectionBackground = registerColor('list.activeSelectionBackground', { dark: '#04395E', light: '#0060C0', hcDark: null, hcLight: '#0F4A85' }, 'List/Tree background color for the selected item when the list/tree is active.');

export const listActiveSelectionForeground = registerColor('list.activeSelectionForeground', { dark: '#FFFFFF', light: '#FFFFFF', hcDark: '#FFFFFF', hcLight: '#FFFFFF' }, 'List/Tree foreground color for the selected item when the list/tree is active.');
