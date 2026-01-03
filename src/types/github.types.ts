/**
 * GitHub API Types
 *
 * Type definitions for GitHub REST API responses and GitHub-related operations.
 */

/**
 * GitHub Release response from /repos/{owner}/{repo}/releases
 */
export interface GitHubRelease {
  id: number;
  tag_name: string;
  name: string;
  published_at: string;
  prerelease: boolean;
  draft: boolean;
  body?: string;
  html_url: string;
  created_at: string;
}

/**
 * GitHub Tag response from /repos/{owner}/{repo}/tags
 */
export interface GitHubTag {
  name: string;
  commit: {
    sha: string;
    url: string;
  };
  zipball_url: string;
  tarball_url: string;
}

/**
 * GitHub API rate limit information
 * Parsed from response headers or /rate_limit endpoint
 */
export interface GitHubRateLimit {
  /** Maximum number of requests per hour */
  limit: number;

  /** Number of requests remaining in current window */
  remaining: number;

  /** Unix timestamp when rate limit resets */
  reset: number;

  /** Number of requests used in current window */
  used: number;
}

/**
 * GitHub API error response
 */
export interface GitHubAPIError {
  message: string;
  documentation_url?: string;
  status: number;
}

/**
 * File to fetch from GitHub repository
 */
export interface FileToFetch {
  /** Relative path in repository (e.g., 'src/vs/platform/theme/common/colorRegistry.ts') */
  path: string;

  /** Constructed raw GitHub URL (optional, can be built by service) */
  url?: string;
}

/**
 * Successfully fetched file from GitHub
 */
export interface FetchedFile {
  /** File content as string */
  content: string;

  /** Relative path in repository */
  path: string;

  /** Unix timestamp when file was fetched */
  fetchedAt: number;
}

/**
 * Progress information for batch file fetching
 */
export interface FetchProgress {
  /** Total number of files to fetch */
  total: number;

  /** Number of files completed (success or failure) */
  completed: number;

  /** Currently processing file path */
  currentFile: string;

  /** List of error messages for failed files */
  errors: string[];
}

/**
 * Configuration for GitHub service
 */
export interface GitHubServiceConfig {
  /** Repository owner (e.g., 'microsoft') */
  owner: string;

  /** Repository name (e.g., 'vscode') */
  repo: string;

  /** Optional Personal Access Token for higher rate limits */
  personalAccessToken?: string;

  /** Maximum number of retry attempts for failed requests */
  maxRetries: number;

  /** Initial delay in milliseconds between retries (will use exponential backoff) */
  retryDelayMs: number;

  /** Request timeout in milliseconds */
  timeoutMs: number;
}

/**
 * Error class for GitHub API errors
 */
export class GitHubAPIErrorClass extends Error {
  status: number;
  response?: unknown;

  constructor(
    message: string,
    status: number,
    response?: unknown
  ) {
    super(message);
    this.name = 'GitHubAPIError';
    this.status = status;
    this.response = response;
  }
}

/**
 * Error class for rate limit exceeded
 */
export class RateLimitError extends GitHubAPIErrorClass {
  resetAt: number;

  constructor(resetAt: number, response?: unknown) {
    const resetDate = new Date(resetAt * 1000);
    super(
      `GitHub API rate limit exceeded. Resets at ${resetDate.toLocaleTimeString()}`,
      429,
      response
    );
    this.name = 'RateLimitError';
    this.resetAt = resetAt;
  }
}

/**
 * Error class for network errors
 */
export class NetworkError extends Error {
  cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = 'NetworkError';
    this.cause = cause;
  }
}
