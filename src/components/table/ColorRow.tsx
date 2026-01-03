/**
 * Color Row Component
 *
 * Individual row in the color table
 */

import { memo } from 'react';
import type { ColorRowProps } from '../../types/ui.types';

export const ColorRow = memo(function ColorRow({ color }: ColorRowProps) {
  return (
    <tr className="hover:bg-gray-50">
      {/* Color ID */}
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
        <code>{color.colorId}</code>
      </td>

      {/* Description */}
      <td className="px-6 py-4 text-sm text-gray-700">
        {color.description}
      </td>

      {/* Default Value */}
      <td className="px-6 py-4 whitespace-nowrap text-sm">
        <code className="text-gray-900">{color.defaultValue}</code>
      </td>

      {/* Dependencies */}
      <td className="px-6 py-4 text-sm">
        {color.dependsOn.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {color.dependsOn.slice(0, 3).map((dep) => (
              <span
                key={dep}
                className="inline-block px-2 py-0.5 text-xs rounded bg-blue-100 text-blue-700"
              >
                {dep}
              </span>
            ))}
            {color.dependsOn.length > 3 && (
              <span className="text-xs text-gray-500">
                +{color.dependsOn.length - 3} more
              </span>
            )}
          </div>
        ) : (
          <span className="text-gray-400">None</span>
        )}
      </td>

      {/* Used By */}
      <td className="px-6 py-4 text-sm">
        {color.usedBy.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {color.usedBy.slice(0, 3).map((user) => (
              <span
                key={user}
                className="inline-block px-2 py-0.5 text-xs rounded bg-green-100 text-green-700"
              >
                {user}
              </span>
            ))}
            {color.usedBy.length > 3 && (
              <span className="text-xs text-gray-500">
                +{color.usedBy.length - 3} more
              </span>
            )}
          </div>
        ) : (
          <span className="text-gray-400">None</span>
        )}
      </td>

      {/* Transform */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
        {color.transform || <span className="text-gray-400">—</span>}
      </td>

      {/* Source */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
        <span title={color.source}>
          {color.source.split('/').pop() || color.source}
        </span>
      </td>
    </tr>
  );
});
