/**
 * Storage Types
 *
 * Type definitions for IndexedDB schema and caching operations.
 */

import type { VersionData } from './color.types';

/**
 * IndexedDB schema definition
 * Defines the structure of all object stores
 */
export interface DBSchema {
  versionData: {
    key: string; // version tag (e.g., '1.95.0')
    value: StoredVersionData;
  };
  fileLists: {
    key: string; // identifier (e.g., 'vscode-color-files')
    value: StoredFileList;
  };
  metadata: {
    key: string; // metadata key (e.g., 'lastSync', 'availableVersions')
    value: StoredMetadata;
  };
}

/**
 * Stored version data in IndexedDB
 * Wraps VersionData with additional metadata
 */
export interface StoredVersionData {
  /** VS Code version tag */
  version: string;

  /** Parsed color data with theme separation */
  versionData: VersionData;

  /** Unix timestamp when data was fetched and stored */
  fetchedAt: number;

  /** Number of files that were parsed */
  fileCount: number;
}

/**
 * Stored file list in IndexedDB
 * Caches the list of color files to fetch
 */
export interface StoredFileList {
  /** Unique identifier for the file list */
  id: string;

  /** Array of file paths relative to repository root */
  files: string[];

  /** Unix timestamp when list was last updated */
  lastUpdated: number;
}

/**
 * Stored metadata in IndexedDB
 * Generic key-value store for application metadata
 */
export interface StoredMetadata {
  /** Metadata key */
  key: string;

  /** Metadata value (can be any JSON-serializable type) */
  value: unknown;

  /** Unix timestamp when metadata was last updated */
  lastUpdated: number;
}

/**
 * Configuration for storage service
 */
export interface StorageServiceConfig {
  /** IndexedDB database name */
  dbName: string;

  /** Database schema version */
  version: number;

  /** Optional maximum age in milliseconds (null = indefinite) */
  maxAge?: number | null;
}

/**
 * Options for cache queries
 */
export interface CacheOptions {
  /** Force refresh, bypass cache */
  forceRefresh?: boolean;

  /** Override default max age in milliseconds */
  maxAge?: number;
}

/**
 * Cache statistics
 */
export interface CacheStats {
  /** Total number of versions cached */
  totalVersionsCached: number;

  /** Approximate total size in megabytes */
  totalSizeMB: number;

  /** Unix timestamp of oldest cached data */
  oldestCache: number;

  /** Unix timestamp of newest cached data */
  newestCache: number;

  /** List of cached version tags */
  cachedVersions: string[];
}

/**
 * Error class for storage errors
 */
export class StorageError extends Error {
  code: string;
  cause?: unknown;

  constructor(message: string, code: string, cause?: unknown) {
    super(message);
    this.name = 'StorageError';
    this.code = code;
    this.cause = cause;
  }
}

/**
 * Error class for IndexedDB-specific errors
 */
export class DatabaseError extends StorageError {
  dbError?: unknown;

  constructor(message: string, dbError?: unknown) {
    super(message, 'DATABASE_ERROR', dbError);
    this.name = 'DatabaseError';
    this.dbError = dbError;
  }
}

/**
 * Error class for quota exceeded
 */
export class QuotaExceededError extends StorageError {
  constructor(message?: string) {
    super(
      message || 'IndexedDB quota exceeded. Consider clearing old cached versions.',
      'QUOTA_EXCEEDED'
    );
    this.name = 'QuotaExceededError';
  }
}
