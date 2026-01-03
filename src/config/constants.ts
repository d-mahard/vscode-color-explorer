/**
 * Application Constants
 *
 * Central configuration for GitHub API, storage, and application settings.
 */

import type { GitHubServiceConfig, StorageServiceConfig } from '../types';

/**
 * GitHub API Configuration
 */
export const GITHUB_CONFIG: GitHubServiceConfig = {
  owner: 'microsoft',
  repo: 'vscode',
  maxRetries: 3,
  retryDelayMs: 1000, // Start with 1s, use exponential backoff
  timeoutMs: 30000, // 30 second timeout
};

/**
 * GitHub API base URLs
 */
export const GITHUB_API_BASE = 'https://api.github.com';
export const GITHUB_RAW_BASE = 'https://raw.githubusercontent.com';

/**
 * IndexedDB Configuration
 */
export const STORAGE_CONFIG: StorageServiceConfig = {
  dbName: 'vscode-color-explorer',
  version: 1,
  maxAge: null, // Versions are immutable - cache indefinitely
};

/**
 * VS Code Color File Paths
 *
 * Hardcoded list of TypeScript files in the VS Code repository
 * that contain registerColor() calls.
 *
 * Strategy: Start with minimal core files (~20) covering majority of colors.
 * These files are stable across VS Code versions.
 *
 * TODO: Future expansion to ~63 files total. See implementation plan for details.
 */
export const VSCODE_COLOR_FILES = [
  // Core platform colors (base theme colors)
  'src/vs/platform/theme/common/colorRegistry.ts',

  // Editor colors
  'src/vs/editor/common/core/editorColorRegistry.ts',

  // Workbench colors (main UI)
  'src/vs/workbench/common/theme.ts',

  // Terminal colors
  'src/vs/workbench/contrib/terminal/common/terminalColorRegistry.ts',

  // Debug colors
  'src/vs/workbench/contrib/debug/browser/debugColors.ts',

  // Testing colors
  'src/vs/workbench/contrib/testing/browser/testingColors.ts',

  // Merge editor colors
  'src/vs/workbench/contrib/mergeEditor/browser/mergeEditorColors.ts',

  // Charts colors
  'src/vs/workbench/contrib/charts/browser/chartColors.ts',

  // Notebook colors
  'src/vs/workbench/contrib/notebook/browser/notebookEditorWidget.ts',

  // Source Control (SCM) colors
  'src/vs/workbench/contrib/scm/browser/scmColors.ts',

  // Search colors
  'src/vs/workbench/contrib/search/browser/searchColors.ts',

  // Comments colors
  'src/vs/workbench/contrib/comments/browser/commentColors.ts',

  // Extensions colors
  'src/vs/workbench/contrib/extensions/browser/extensionsColors.ts',

  // Welcome/Getting Started colors
  'src/vs/workbench/contrib/welcome/gettingStarted/browser/gettingStartedColors.ts',

  // Timeline colors
  'src/vs/workbench/contrib/timeline/browser/timelinePane.ts',

  // Output panel colors
  'src/vs/workbench/contrib/output/browser/outputColors.ts',

  // Chat colors (Copilot/AI features)
  'src/vs/workbench/contrib/chat/browser/chatColors.ts',

  // Inline chat colors
  'src/vs/workbench/contrib/inlineChat/common/inlineChatColors.ts',
];

/**
 * Rate Limiting Configuration
 */
export const RATE_LIMIT = {
  /** GitHub API requests per hour without authentication */
  UNAUTHENTICATED_PER_HOUR: 60,

  /** GitHub API requests per hour with Personal Access Token */
  AUTHENTICATED_PER_HOUR: 5000,

  /** Warn user when remaining requests fall below this threshold */
  WARNING_THRESHOLD: 10,
} as const;

/**
 * Batch Fetching Configuration
 */
export const FETCH_CONFIG = {
  /** Number of files to fetch concurrently */
  BATCH_SIZE: 10,

  /** Delay in milliseconds between batches */
  BATCH_DELAY_MS: 500,
} as const;

/**
 * Object store names for IndexedDB
 */
export const OBJECT_STORES = {
  VERSION_DATA: 'versionData',
  FILE_LISTS: 'fileLists',
  METADATA: 'metadata',
} as const;

/**
 * Metadata keys for IndexedDB metadata store
 */
export const METADATA_KEYS = {
  LAST_SYNC: 'lastSync',
  AVAILABLE_VERSIONS: 'availableVersions',
  FILE_LIST: 'vscode-color-files',
} as const;
