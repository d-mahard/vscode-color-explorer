/**
 * useColorData Hook
 *
 * Custom hook for loading VS Code color data with progress tracking.
 * Encapsulates the data loading logic and state management.
 */

import { useState, useEffect } from 'react';
import { loadVersionColorData, type LoadProgress } from '../services/colorParserService';
import type { VersionData } from '../types/color.types';

/**
 * Return type for useColorData hook
 */
export interface UseColorDataResult {
  /** Loaded version data */
  data: VersionData | null;

  /** Loading state */
  loading: boolean;

  /** Progress information during loading */
  progress: LoadProgress | null;

  /** Error if loading failed */
  error: Error | null;

  /** Retry function to reload data */
  retry: () => void;
}

/**
 * Hook to load color data for a specific VS Code version
 *
 * @param version - VS Code version to load (e.g., '1.95.0')
 * @returns Color data, loading state, progress, error, and retry function
 *
 * @example
 * ```tsx
 * const { data, loading, progress, error, retry } = useColorData('1.95.0');
 *
 * if (loading) return <LoadingOverlay {...progress} />;
 * if (error) return <ErrorDisplay error={error} onRetry={retry} />;
 * if (!data) return null;
 *
 * return <ColorExplorer data={data} />;
 * ```
 */
export function useColorData(version: string | null): UseColorDataResult {
  const [data, setData] = useState<VersionData | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<LoadProgress | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    // Reset state when version changes
    if (!version) {
      setData(null);
      setLoading(false);
      setProgress(null);
      setError(null);
      return;
    }

    const loadData = async () => {
      setLoading(true);
      setError(null);
      setProgress({ stage: 'checking-cache' });

      try {
        const result = await loadVersionColorData(version, {
          onProgress: setProgress,
        });

        setData(result.versionData);
        setProgress({ stage: 'complete' });
      } catch (err) {
        console.error('Failed to load color data:', err);
        setError(err instanceof Error ? err : new Error('Failed to load data'));
        setProgress(null);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [version, retryCount]);

  const retry = () => {
    setRetryCount((prev) => prev + 1);
  };

  return {
    data,
    loading,
    progress,
    error,
    retry,
  };
}
