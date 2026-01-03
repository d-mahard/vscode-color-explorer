/**
 * Color Parser Service
 *
 * High-level API for parsing VS Code color definitions.
 * Provides easy-to-use functions with statistics and error handling.
 */

import type { VersionData, ThemeType, CacheStats } from '../types';
import { ColorParser } from '../parser';
import { ColorDataService, type LoadProgress } from './colorDataService';
import { GitHubService } from './githubService';

export interface ParsedColorDatabase {
  /** Parsed version data with theme-separated colors */
  versionData: VersionData;

  /** Statistics about the parsing operation */
  stats: {
    /** Total number of unique colors */
    totalColors: number;

    /** Number of colors per theme */
    colorsPerTheme: Record<ThemeType, number>;

    /** Number of files processed */
    filesProcessed: number;
  };
}

/**
 * Parses VS Code color definition files and returns structured data.
 *
 * @param files - Array of file content and paths
 * @param version - VS Code version string (e.g., '1.85.0')
 * @returns Parsed color database with statistics
 *
 * @example
 * const files = [
 *   { content: baseColorsContent, path: 'baseColors.ts' },
 *   { content: editorColorsContent, path: 'editorColors.ts' },
 * ];
 * const result = await parseVSCodeColors(files, '1.85.0');
 * console.log(`Parsed ${result.stats.totalColors} colors from ${result.stats.filesProcessed} files`);
 */
export async function parseVSCodeColors(
  files: Array<{ content: string; path: string }>,
  version: string
): Promise<ParsedColorDatabase> {
  const parser = new ColorParser({ verbose: false });

  // Parse all files
  parser.parseFiles(files);

  // Convert to version data
  const versionData = parser.toVersionData(version);

  // Calculate statistics
  const stats = {
    totalColors: parser.getColorCount(),
    colorsPerTheme: {
      dark: versionData.themes.dark.colors.size,
      light: versionData.themes.light.colors.size,
      hcDark: versionData.themes.hcDark.colors.size,
      hcLight: versionData.themes.hcLight.colors.size,
    } as Record<ThemeType, number>,
    filesProcessed: files.length,
  };

  return {
    versionData,
    stats,
  };
}

/**
 * Singleton instance of ColorDataService
 */
let colorDataService: ColorDataService | null = null;

/**
 * Get or create singleton ColorDataService instance
 */
async function getColorDataService(): Promise<ColorDataService> {
  if (!colorDataService) {
    colorDataService = new ColorDataService();
    await colorDataService.initialize();
  }
  return colorDataService;
}

/**
 * Load complete color data for a VS Code version.
 *
 * This is the recommended way to load color data. It handles:
 * - Caching (checks cache first, stores after fetching)
 * - Fetching from GitHub
 * - Parsing color definitions
 * - Progress tracking
 *
 * @param version - VS Code version tag (e.g., '1.95.0')
 * @param options - Loading options
 * @returns Parsed color database with statistics
 *
 * @example
 * ```typescript
 * const data = await loadVersionColorData('1.95.0', {
 *   onProgress: (progress) => {
 *     console.log(`Stage: ${progress.stage}`);
 *     if (progress.filesCompleted) {
 *       console.log(`Files: ${progress.filesCompleted}/${progress.filesTotal}`);
 *     }
 *   }
 * });
 * ```
 */
export async function loadVersionColorData(
  version: string,
  options?: {
    /** Force refresh, bypass cache */
    forceRefresh?: boolean;

    /** Progress callback */
    onProgress?: (progress: LoadProgress) => void;

    /** Custom file paths (overrides default list) */
    filePaths?: string[];
  }
): Promise<ParsedColorDatabase> {
  const service = await getColorDataService();

  return service.loadColorData({
    version,
    ...options,
  });
}

/**
 * Get list of available VS Code versions.
 *
 * Returns a cached list if available, fetches from GitHub API otherwise.
 *
 * @param forceRefresh - Force refresh from GitHub API
 * @returns Array of version tags (e.g., ['1.95.0', '1.94.0', ...])
 *
 * @example
 * ```typescript
 * const versions = await getAvailableVersions();
 * console.log(`Latest version: ${versions[0]}`);
 * ```
 */
export async function getAvailableVersions(
  forceRefresh = false
): Promise<string[]> {
  const service = await getColorDataService();
  return service.getAvailableVersions(forceRefresh);
}

/**
 * Check if a version is cached locally.
 *
 * @param version - VS Code version tag
 * @returns True if the version data is in cache
 */
export async function isVersionCached(version: string): Promise<boolean> {
  const service = await getColorDataService();
  return service.isCached(version);
}

/**
 * Get cache statistics.
 *
 * @returns Cache statistics including size, version count, etc.
 */
export async function getCacheStatistics(): Promise<CacheStats> {
  const service = await getColorDataService();
  return service.getCacheStats();
}

/**
 * Clear cached data for a specific version.
 *
 * @param version - VS Code version tag to remove from cache
 */
export async function clearVersionCache(version: string): Promise<void> {
  const service = await getColorDataService();
  await service.clearVersion(version);
}

/**
 * Clear all cached data.
 */
export async function clearAllCache(): Promise<void> {
  const service = await getColorDataService();
  await service.clearAllCache();
}

/**
 * Fetch VS Code color files from GitHub.
 *
 * Lower-level API for fetching files directly without caching or parsing.
 * Most users should use `loadVersionColorData()` instead.
 *
 * @param version - VS Code version tag
 * @param filePaths - Array of file paths to fetch
 * @returns Array of file content and paths
 *
 * @example
 * ```typescript
 * const files = await fetchVSCodeColorFiles('1.95.0', [
 *   'src/vs/platform/theme/common/colorRegistry.ts',
 *   'src/vs/editor/common/core/editorColorRegistry.ts',
 * ]);
 * ```
 */
export async function fetchVSCodeColorFiles(
  version: string,
  filePaths: string[]
): Promise<Array<{ content: string; path: string }>> {
  const github = new GitHubService();

  const files = await github.fetchFiles(version, filePaths);

  return files.map((f) => ({
    content: f.content,
    path: f.path,
  }));
}

/**
 * Export LoadProgress type for consumers
 */
export type { LoadProgress };
