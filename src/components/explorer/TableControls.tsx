/**
 * Table Controls Component
 *
 * Displays color count and future export controls
 */

import type { TableControlsProps } from '../../types/ui.types';

export function TableControls({ totalCount, filteredCount }: TableControlsProps) {
  const isFiltered = filteredCount !== totalCount;

  return (
    <div className="flex items-center justify-between py-3">
      <div className="text-sm text-gray-600">
        {isFiltered ? (
          <span>
            Showing <strong>{filteredCount}</strong> of <strong>{totalCount}</strong> colors
          </span>
        ) : (
          <span>
            <strong>{totalCount}</strong> colors
          </span>
        )}
      </div>

      {/* Future: Export button will go here */}
      {/* <div>
        <button className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50">
          Export
        </button>
      </div> */}
    </div>
  );
}
