/**
 * Type definitions for VS Code color parsing
 */

// Color types
export type {
  ThemeType,
  ColorDefinition,
  ThemeData,
  VersionData,
  ParsedColorData,
  ParsedArgs,
  ParsedDefaults,
} from './color.types';

// GitHub API types
export type {
  GitHubRelease,
  GitHubTag,
  GitHubRateLimit,
  GitHubAPIError,
  FileToFetch,
  FetchedFile,
  FetchProgress,
  GitHubServiceConfig,
} from './github.types';

export {
  GitHubAPIErrorClass,
  RateLimitError,
  NetworkError,
} from './github.types';

// Storage types
export type {
  DBSchema,
  StoredVersionData,
  StoredFileList,
  StoredMetadata,
  StorageServiceConfig,
  CacheOptions,
  CacheStats,
} from './storage.types';

export {
  StorageError,
  DatabaseError,
  QuotaExceededError,
} from './storage.types';
