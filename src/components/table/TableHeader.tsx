/**
 * Table Header Component
 *
 * Column headers with sorting capability
 */

import type { SortConfig, TableColumn } from '../../types/ui.types';
import type { ColorDefinition } from '../../types/color.types';

interface TableHeaderProps {
  columns: TableColumn[];
  sortConfig: SortConfig;
  onSort: (column: keyof ColorDefinition | 'usedByCount') => void;
}

export function TableHeader({ columns, sortConfig, onSort }: TableHeaderProps) {
  const getSortIcon = (column: TableColumn) => {
    if (!column.sortable || sortConfig.column !== column.key) {
      return null;
    }

    return sortConfig.direction === 'asc' ? (
      <svg className="w-4 h-4 ml-1" fill="currentColor" viewBox="0 0 20 20">
        <path d="M5 10l5-5 5 5H5z" />
      </svg>
    ) : (
      <svg className="w-4 h-4 ml-1" fill="currentColor" viewBox="0 0 20 20">
        <path d="M15 10l-5 5-5-5h10z" />
      </svg>
    );
  };

  return (
    <thead className="bg-gray-900 sticky top-0 z-10">
      <tr>
        {columns.map((column) => (
          <th
            key={column.key}
            scope="col"
            className={`
              px-6 py-3 text-${column.align} text-xs font-medium text-gray-400 uppercase tracking-wider
              ${column.sortable ? 'cursor-pointer hover:bg-gray-800 select-none' : ''}
              ${column.width}
            `}
            onClick={() => column.sortable && onSort(column.key)}
          >
            <div className="flex items-center justify-start">
              <span>{column.label}</span>
              {getSortIcon(column)}
            </div>
          </th>
        ))}
      </tr>
    </thead>
  );
}
