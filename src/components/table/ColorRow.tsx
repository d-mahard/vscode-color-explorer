/**
 * Color Row Component
 *
 * Individual row in the color table
 */

import { memo } from 'react';
import type { ColorRowProps } from '../../types/ui.types';
import { ColorIdCell } from './cells/ColorIdCell';
import { ColorSwatchCell } from './cells/ColorSwatchCell';

export const ColorRow = memo(function ColorRow({ color }: ColorRowProps) {
  return (
    <tr className="hover:bg-gray-750">
      {/* Color ID */}
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
        <ColorIdCell colorId={color.colorId} />
      </td>

      {/* Description */}
      <td className="px-6 py-4 text-sm text-gray-300">
        {color.description}
      </td>

      {/* Default Value */}
      <td className="px-6 py-4 text-sm">
        <ColorSwatchCell value={color.defaultValue} />
      </td>

      {/* Dependencies - Show all */}
      <td className="px-6 py-4 text-sm">
        {color.dependsOn.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {color.dependsOn.map((dep) => (
              <span
                key={dep}
                className="inline-block px-2 py-0.5 text-xs rounded bg-blue-900 text-blue-300"
              >
                {dep}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-gray-500">None</span>
        )}
      </td>

      {/* Used By - Show all */}
      <td className="px-6 py-4 text-sm">
        {color.usedBy.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {color.usedBy.map((user) => (
              <span
                key={user}
                className="inline-block px-2 py-0.5 text-xs rounded bg-green-900 text-green-300"
              >
                {user}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-gray-500">None</span>
        )}
      </td>

      {/* Used By Count */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-100">
        {color.usedBy.length}
      </td>

      {/* Transform */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
        {color.transform || <span className="text-gray-500">—</span>}
      </td>

      {/* Source */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
        <span title={color.source}>
          {color.source.split('/').pop() || color.source}
        </span>
      </td>

      {/* Raw Text */}
      <td className="px-6 py-4 text-sm text-gray-400 font-mono">
        <div className="max-w-[600px] overflow-x-auto">
          <code className="whitespace-pre-wrap break-words">{color.rawDefaults}</code>
        </div>
      </td>
    </tr>
  );
});
