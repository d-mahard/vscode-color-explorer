/**
 * Color Table Component
 *
 * Main table for displaying VS Code colors with sorting
 */

import { useState, useMemo } from 'react';
import { TableHeader } from './TableHeader';
import { ColorRow } from './ColorRow';
import type { ColorTableProps } from '../../types/ui.types';
import type { TableColumn, SortConfig } from '../../types/ui.types';
import type { ColorDefinition } from '../../types/color.types';

// Table column configuration
const COLUMNS: TableColumn[] = [
  {
    key: 'colorId',
    label: 'Color ID',
    sortable: true,
    width: 'w-64',
    align: 'left',
  },
  {
    key: 'description',
    label: 'Description',
    sortable: true,
    width: 'flex-1',
    align: 'left',
  },
  {
    key: 'defaultValue',
    label: 'Default Value',
    sortable: false,
    width: 'w-48',
    align: 'left',
  },
  {
    key: 'dependsOn',
    label: 'Dependencies',
    sortable: false,
    width: 'w-64',
    align: 'left',
  },
  {
    key: 'usedBy',
    label: 'Used By',
    sortable: false,
    width: 'w-64',
    align: 'left',
  },
  {
    key: 'usedByCount',
    label: 'Count',
    sortable: true,
    width: 'w-24',
    align: 'center',
  },
  {
    key: 'transform',
    label: 'Transform',
    sortable: true,
    width: 'w-40',
    align: 'left',
  },
  {
    key: 'source',
    label: 'Source',
    sortable: true,
    width: 'w-48',
    align: 'left',
  },
  {
    key: 'rawDefaults',
    label: 'Raw Text',
    sortable: false,
    width: 'w-[600px]',
    align: 'left',
  },
];

export function ColorTable({ colors }: ColorTableProps) {
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    column: 'colorId',
    direction: 'asc',
  });

  // Handle column sort
  const handleSort = (column: keyof ColorDefinition | 'usedByCount') => {
    setSortConfig((prev) => ({
      column,
      direction:
        prev.column === column && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  // Sort colors based on current sort configuration
  const sortedColors = useMemo(() => {
    if (!sortConfig.column) {
      return colors;
    }

    const sorted = [...colors];
    sorted.sort((a, b) => {
      // Special handling for usedByCount
      if (sortConfig.column === 'usedByCount') {
        const result = a.usedBy.length - b.usedBy.length;
        return sortConfig.direction === 'asc' ? result : -result;
      }

      const aVal = a[sortConfig.column!];
      const bVal = b[sortConfig.column!];

      // String comparison
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        const result = aVal.localeCompare(bVal);
        return sortConfig.direction === 'asc' ? result : -result;
      }

      // Array comparison by length
      if (Array.isArray(aVal) && Array.isArray(bVal)) {
        const result = aVal.length - bVal.length;
        return sortConfig.direction === 'asc' ? result : -result;
      }

      return 0;
    });

    return sorted;
  }, [colors, sortConfig]);

  if (colors.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400 border border-gray-700 rounded-lg bg-gray-800">
        No colors to display
      </div>
    );
  }

  return (
    <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-20rem)] border border-gray-700 rounded-lg">
      <table className="min-w-full divide-y divide-gray-700">
        <TableHeader
          columns={COLUMNS}
          sortConfig={sortConfig}
          onSort={handleSort}
        />
        <tbody className="bg-gray-800 divide-y divide-gray-700">
          {sortedColors.map((color) => (
            <ColorRow key={color.colorId} color={color} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
