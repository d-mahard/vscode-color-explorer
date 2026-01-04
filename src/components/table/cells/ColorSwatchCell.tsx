/**
 * Color Swatch Cell Component
 *
 * Displays a visual color preview for hex and rgba values
 */

import { CopyButton } from './CopyButton';

export interface ColorSwatchCellProps {
  /** Color value (hex, rgba, or color reference) */
  value: string;
}

/**
 * Checks if a value is a valid hex color
 */
function isHexColor(value: string): boolean {
  return /^#[0-9A-Fa-f]{3,8}$/.test(value);
}

/**
 * Checks if a value is a valid rgba color
 */
function isRgbaColor(value: string): boolean {
  return /^rgba?\s*\(/.test(value);
}

/**
 * Cell component that shows a color swatch for visual colors,
 * or a placeholder for color references
 */
export function ColorSwatchCell({ value }: ColorSwatchCellProps) {
  const isVisualColor = isHexColor(value) || isRgbaColor(value);

  return (
    <div className="flex items-center gap-2">
      {isVisualColor ? (
        <div
          className="w-6 h-6 rounded border border-gray-600 flex-shrink-0"
          style={{ backgroundColor: value }}
          title={value}
        />
      ) : (
        <div
          className="w-6 h-6 rounded border border-dashed border-gray-600 flex-shrink-0"
          title="Color reference (not a direct value)"
        />
      )}
      <code className="text-gray-200 text-sm">{value}</code>
      <CopyButton value={value} />
    </div>
  );
}
