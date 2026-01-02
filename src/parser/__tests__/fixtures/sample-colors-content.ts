/**
 * Raw content string for testing parser
 * This simulates what would be fetched from GitHub
 */

export const sampleColorsContent = `
import * as nls from 'vs/nls';
import { Color } from 'vs/base/common/color';
import { registerColor, transparent } from 'vs/platform/theme/common/colorRegistry';

export const foreground = registerColor('foreground', {
	dark: '#CCCCCC',
	light: '#616161',
	hcDark: '#FFFFFF',
	hcLight: '#292929'
}, 'Overall foreground color. This color is only used if not overridden by a component.');

export const focusBorder = registerColor('focusBorder', {
	dark: '#007FD4',
	light: '#0090F1',
	hcDark: '#F38518',
	hcLight: '#0F4A85'
}, 'Overall border color for focused elements. This color is only used if not overridden by a component.');

export const selectionBackground = registerColor('selectionBackground', {
	dark: transparent(foreground, 0.3),
	light: transparent(foreground, 0.3),
	hcDark: null,
	hcLight: null
}, 'The background color of text selections in the workbench.');

export const widgetShadow = registerColor('widget.shadow', { dark: '#000000', light: '#A8A8A8', hcDark: null, hcLight: null }, 'Shadow color of widgets such as find/replace inside the editor.');

export const contrastBorder = registerColor('contrastBorder', null, 'An extra border around elements to separate them from others for greater contrast.');

export const errorForeground = registerColor('errorForeground', { dark: '#F48771', light: '#A1260D', hcDark: '#F48771', hcLight: '#B5200D' }, nls.localize('errorForeground', "Overall foreground color for error messages. This color is only used if not overridden by a component."));

export const editorBackground = registerColor('editor.background', { dark: '#1E1E1E', light: '#FFFFFF', hcDark: '#000000', hcLight: '#FFFFFF' }, 'Editor background color.');

export const editorForeground = registerColor('editor.foreground', { dark: foreground, light: foreground, hcDark: foreground, hcLight: foreground }, 'Editor default foreground color.');
`;
