/**
 * Color ID Cell Component
 *
 * Displays color ID with copy button
 */

import { CopyButton } from './CopyButton';

export interface ColorIdCellProps {
  /** Color ID string */
  colorId: string;
}

/**
 * Cell component for displaying color ID with copy functionality
 */
export function ColorIdCell({ colorId }: ColorIdCellProps) {
  return (
    <div className="flex items-center">
      <code className="text-gray-100">{colorId}</code>
      <CopyButton value={colorId} label="Copy ID" />
    </div>
  );
}
