/**
 * Color Data Service
 *
 * High-level orchestration layer that combines GitHub API, storage, and parser services.
 * Implements cache-first strategy with progress tracking.
 */

import { GitHubService } from './githubService';
import { StorageService } from './storageService';
import { parseVSCodeColors, type ParsedColorDatabase } from './colorParserService';
import {
  VSCODE_COLOR_FILES,
  METADATA_KEYS,
  RATE_LIMIT,
} from '../config/constants';
import type { CacheStats, StoredVersionData } from '../types';

/**
 * Progress stages for loading color data
 */
export type LoadStage =
  | 'checking-cache'
  | 'fetching-files'
  | 'parsing'
  | 'storing'
  | 'complete';

/**
 * Progress information for loading color data
 */
export interface LoadProgress {
  stage: LoadStage;
  filesTotal?: number;
  filesCompleted?: number;
  currentFile?: string;
  errors?: string[];
}

/**
 * Options for loading color data
 */
export interface LoadColorDataOptions {
  /** VS Code version tag (e.g., '1.95.0') */
  version: string;

  /** Force refresh, bypass cache */
  forceRefresh?: boolean;

  /** Progress callback */
  onProgress?: (progress: LoadProgress) => void;

  /** Custom file paths (overrides default list) */
  filePaths?: string[];
}

/**
 * Color Data Service for orchestrating data fetching and caching
 */
export class ColorDataService {
  private github: GitHubService;
  private storage: StorageService;
  private initialized = false;

  constructor() {
    this.github = new GitHubService();
    this.storage = new StorageService();
  }

  /**
   * Initialize services
   */
  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    await this.storage.initialize();
    this.initialized = true;
  }

  /**
   * Load color data for specific version
   * Implements cache-first strategy with fallback to GitHub
   */
  async loadColorData(
    options: LoadColorDataOptions
  ): Promise<ParsedColorDatabase> {
    await this.ensureInitialized();

    const { version, forceRefresh = false, onProgress, filePaths } = options;

    // Check cache first (unless force refresh)
    if (!forceRefresh) {
      onProgress?.({ stage: 'checking-cache' });

      const cached = await this.storage.getVersionData(version);

      if (cached) {
        onProgress?.({ stage: 'complete' });
        return {
          versionData: cached.versionData,
          stats: {
            totalColors: this.countTotalColors(cached),
            colorsPerTheme: {
              dark: cached.versionData.themes.dark.colors.size,
              light: cached.versionData.themes.light.colors.size,
              hcDark: cached.versionData.themes.hcDark.colors.size,
              hcLight: cached.versionData.themes.hcLight.colors.size,
            },
            filesProcessed: cached.fileCount,
          },
        };
      }
    }

    // Not in cache or force refresh - fetch from GitHub
    return this.fetchAndParseVersion(version, onProgress, filePaths);
  }

  /**
   * Get list of available VS Code versions
   * Returns cached list if available, fetches from GitHub otherwise
   */
  async getAvailableVersions(forceRefresh = false): Promise<string[]> {
    await this.ensureInitialized();

    // Check cache first
    if (!forceRefresh) {
      const cached = await this.storage.getMetadata(
        METADATA_KEYS.AVAILABLE_VERSIONS
      );

      if (cached && Array.isArray(cached)) {
        return cached as string[];
      }
    }

    // Fetch from GitHub
    const releases = await this.github.fetchReleases();
    const versions = releases.map((release) => release.tag_name);

    // Cache the list
    await this.storage.storeMetadata(METADATA_KEYS.AVAILABLE_VERSIONS, versions);

    return versions;
  }

  /**
   * Check if version is cached
   */
  async isCached(version: string): Promise<boolean> {
    await this.ensureInitialized();

    const cached = await this.storage.getVersionData(version);
    return cached !== null;
  }

  /**
   * Get cache statistics
   */
  async getCacheStats(): Promise<CacheStats> {
    await this.ensureInitialized();

    return this.storage.getCacheStats();
  }

  /**
   * Clear cache for specific version
   */
  async clearVersion(version: string): Promise<void> {
    await this.ensureInitialized();

    await this.storage.deleteVersion(version);
  }

  /**
   * Clear all cached data
   */
  async clearAllCache(): Promise<void> {
    await this.ensureInitialized();

    await this.storage.clearCache();
  }

  /**
   * Check rate limit status
   * Returns warning if remaining requests are low
   */
  async checkRateLimit(): Promise<{
    remaining: number;
    limit: number;
    warning: boolean;
  }> {
    const rateLimit = await this.github.checkRateLimit();

    return {
      remaining: rateLimit.remaining,
      limit: rateLimit.limit,
      warning: rateLimit.remaining < RATE_LIMIT.WARNING_THRESHOLD,
    };
  }

  /**
   * Close services and cleanup
   */
  close(): void {
    this.storage.close();
    this.initialized = false;
  }

  /**
   * Fetch and parse version data from GitHub
   * @private
   */
  private async fetchAndParseVersion(
    version: string,
    onProgress?: (progress: LoadProgress) => void,
    customFilePaths?: string[]
  ): Promise<ParsedColorDatabase> {
    const filePaths = customFilePaths || VSCODE_COLOR_FILES;

    // Fetch files from GitHub
    onProgress?.({
      stage: 'fetching-files',
      filesTotal: filePaths.length,
      filesCompleted: 0,
      errors: [],
    });

    const fetchedFiles = await this.github.fetchFiles(
      version,
      filePaths,
      (fetchProgress) => {
        onProgress?.({
          stage: 'fetching-files',
          filesTotal: fetchProgress.total,
          filesCompleted: fetchProgress.completed,
          currentFile: fetchProgress.currentFile,
          errors: fetchProgress.errors,
        });
      }
    );

    if (fetchedFiles.length === 0) {
      throw new Error(
        `No files could be fetched for version ${version}. Check if the version tag exists and file paths are correct.`
      );
    }

    // Parse files
    onProgress?.({
      stage: 'parsing',
      filesTotal: fetchedFiles.length,
      filesCompleted: 0,
    });

    const files = fetchedFiles.map((f) => ({
      content: f.content,
      path: f.path,
    }));

    const parsed = await parseVSCodeColors(files, version);

    // Store in cache
    onProgress?.({
      stage: 'storing',
    });

    const storedData: StoredVersionData = {
      version,
      versionData: parsed.versionData,
      fetchedAt: Date.now(),
      fileCount: fetchedFiles.length,
    };

    await this.storage.storeVersionData(storedData);

    // Complete
    onProgress?.({
      stage: 'complete',
    });

    return parsed;
  }

  /**
   * Ensure service is initialized
   */
  private async ensureInitialized(): Promise<void> {
    if (!this.initialized) {
      await this.initialize();
    }
  }

  /**
   * Count total unique colors from stored data
   */
  private countTotalColors(data: StoredVersionData): number {
    // Get unique color IDs across all themes
    const allColorIds = new Set<string>();

    for (const themeData of Object.values(data.versionData.themes)) {
      for (const colorId of themeData.colors.keys()) {
        allColorIds.add(colorId);
      }
    }

    return allColorIds.size;
  }
}
