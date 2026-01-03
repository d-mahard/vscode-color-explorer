/**
 * Version Selector Component
 *
 * Dropdown to select VS Code version to explore
 */

import { useState, useEffect } from 'react';
import { getAvailableVersions } from '../../services/colorParserService';
import type { VersionSelectorProps } from '../../types/ui.types';

export function VersionSelector({ value, onChange }: VersionSelectorProps) {
  const [versions, setVersions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchVersions = async () => {
      try {
        setLoading(true);
        setError(null);
        const fetchedVersions = await getAvailableVersions();
        setVersions(fetchedVersions);

        // Auto-select latest version if no version selected
        if (!value && fetchedVersions.length > 0) {
          onChange(fetchedVersions[0]);
        }
      } catch (err) {
        console.error('Failed to fetch versions:', err);
        setError(err instanceof Error ? err : new Error('Failed to fetch versions'));
      } finally {
        setLoading(false);
      }
    };

    fetchVersions();
  }, []);

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(event.target.value);
  };

  if (error) {
    return (
      <div className="text-sm text-red-400">
        Failed to load versions: {error.message}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <label
        htmlFor="version-select"
        className="text-sm font-medium text-gray-300"
      >
        VS Code Version:
      </label>
      <select
        id="version-select"
        value={value || ''}
        onChange={handleChange}
        disabled={loading}
        className="block w-48 px-3 py-2 bg-gray-800 border border-gray-600 text-gray-100 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-700 disabled:cursor-not-allowed"
        aria-label="Select VS Code version"
      >
        {loading ? (
          <option value="">Loading versions...</option>
        ) : (
          <>
            {versions.length === 0 && (
              <option value="">No versions available</option>
            )}
            {versions.map((version) => (
              <option key={version} value={version}>
                {version}
              </option>
            ))}
          </>
        )}
      </select>
      {loading && (
        <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
      )}
    </div>
  );
}
