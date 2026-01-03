/**
 * GitHub Service
 *
 * Handles all GitHub API interactions for fetching VS Code releases and files.
 * Pure API layer - no caching logic.
 */

import {
  GITHUB_API_BASE,
  GITHUB_RAW_BASE,
  GITHUB_CONFIG,
  FETCH_CONFIG,
} from '../config/constants';
import type {
  GitHubRelease,
  GitHubTag,
  GitHubRateLimit,
  GitHubServiceConfig,
  FetchedFile,
  FetchProgress,
} from '../types';
import {
  GitHubAPIErrorClass,
  RateLimitError,
  NetworkError,
} from '../types';

/**
 * GitHub Service for fetching VS Code releases and color files
 */
export class GitHubService {
  private config: GitHubServiceConfig;
  private rateLimit: GitHubRateLimit | null = null;

  constructor(config: GitHubServiceConfig = GITHUB_CONFIG) {
    this.config = config;
  }

  /**
   * Fetch list of VS Code releases
   * Uses: GET /repos/{owner}/{repo}/releases
   *
   * @returns Array of GitHub releases sorted by published date (newest first)
   */
  async fetchReleases(): Promise<GitHubRelease[]> {
    const url = `${GITHUB_API_BASE}/repos/${this.config.owner}/${this.config.repo}/releases`;

    const releases = await this.fetchWithRetry<GitHubRelease[]>(url);

    // Filter out drafts and pre-releases by default
    return releases.filter((release) => !release.draft && !release.prerelease);
  }

  /**
   * Fetch list of VS Code tags
   * Uses: GET /repos/{owner}/{repo}/tags
   * Handles pagination to get all tags
   *
   * @param maxTags Maximum number of tags to fetch (default: 100)
   * @returns Array of GitHub tags
   */
  async fetchTags(maxTags = 100): Promise<GitHubTag[]> {
    const perPage = Math.min(maxTags, 100); // GitHub API max per page is 100
    const url = `${GITHUB_API_BASE}/repos/${this.config.owner}/${this.config.repo}/tags?per_page=${perPage}`;

    return this.fetchWithRetry<GitHubTag[]>(url);
  }

  /**
   * Fetch raw file content from specific tag/commit
   * Uses: https://raw.githubusercontent.com/{owner}/{repo}/{ref}/{path}
   *
   * Note: raw.githubusercontent.com doesn't count against rate limits
   *
   * @param ref Git reference (tag, branch, or commit SHA)
   * @param path File path relative to repository root
   * @returns File content as string
   */
  async fetchFileContent(ref: string, path: string): Promise<string> {
    const url = `${GITHUB_RAW_BASE}/${this.config.owner}/${this.config.repo}/${ref}/${path}`;

    const response = await this.fetchWithTimeout(url);

    if (!response.ok) {
      if (response.status === 404) {
        throw new GitHubAPIErrorClass(
          `File not found: ${path} (ref: ${ref})`,
          404
        );
      }
      throw new GitHubAPIErrorClass(
        `Failed to fetch file: ${response.statusText}`,
        response.status
      );
    }

    return await response.text();
  }

  /**
   * Fetch multiple files with progress callback and batching
   *
   * @param ref Git reference (tag, branch, or commit SHA)
   * @param paths Array of file paths to fetch
   * @param onProgress Optional callback for progress updates
   * @returns Array of successfully fetched files
   */
  async fetchFiles(
    ref: string,
    paths: string[],
    onProgress?: (progress: FetchProgress) => void
  ): Promise<FetchedFile[]> {
    const results: FetchedFile[] = [];
    const errors: string[] = [];
    let completed = 0;

    // Process files in batches
    for (let i = 0; i < paths.length; i += FETCH_CONFIG.BATCH_SIZE) {
      const batch = paths.slice(i, i + FETCH_CONFIG.BATCH_SIZE);

      // Fetch batch concurrently
      const batchPromises = batch.map(async (path) => {
        try {
          onProgress?.({
            total: paths.length,
            completed,
            currentFile: path,
            errors,
          });

          const content = await this.fetchFileContent(ref, path);
          const fetchedFile: FetchedFile = {
            content,
            path,
            fetchedAt: Date.now(),
          };

          return { success: true, file: fetchedFile, error: null };
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : String(error);
          return { success: false, file: null, error: errorMessage };
        }
      });

      const batchResults = await Promise.all(batchPromises);

      // Process batch results
      batchResults.forEach((result) => {
        completed++;
        if (result.success && result.file) {
          results.push(result.file);
        } else if (result.error) {
          errors.push(result.error);
        }
      });

      // Emit progress after each batch
      onProgress?.({
        total: paths.length,
        completed,
        currentFile: '',
        errors,
      });

      // Add delay between batches (except for last batch)
      if (i + FETCH_CONFIG.BATCH_SIZE < paths.length) {
        await this.delay(FETCH_CONFIG.BATCH_DELAY_MS);
      }
    }

    return results;
  }

  /**
   * Check current rate limit status
   * Uses: GET /rate_limit
   *
   * @returns Rate limit information
   */
  async checkRateLimit(): Promise<GitHubRateLimit> {
    const url = `${GITHUB_API_BASE}/rate_limit`;

    const response = await this.fetchWithTimeout(url);
    const data = await response.json();

    // Extract core API rate limit
    const rateLimit: GitHubRateLimit = {
      limit: data.resources.core.limit,
      remaining: data.resources.core.remaining,
      reset: data.resources.core.reset,
      used: data.resources.core.used,
    };

    this.rateLimit = rateLimit;
    return rateLimit;
  }

  /**
   * Get cached rate limit information (if available)
   */
  getRateLimit(): GitHubRateLimit | null {
    return this.rateLimit;
  }

  /**
   * Make API request with retry logic and exponential backoff
   *
   * @param url URL to fetch
   * @returns Parsed JSON response
   */
  private async fetchWithRetry<T>(url: string): Promise<T> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < this.config.maxRetries; attempt++) {
      try {
        const response = await this.fetchWithTimeout(url);

        // Parse rate limit headers
        this.parseRateLimitHeaders(response.headers);

        if (!response.ok) {
          if (response.status === 429) {
            throw new RateLimitError(this.rateLimit?.reset || 0);
          }
          throw new GitHubAPIErrorClass(
            `GitHub API error: ${response.statusText}`,
            response.status
          );
        }

        return (await response.json()) as T;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        // Don't retry on rate limit errors or 4xx errors (except 429)
        if (error instanceof RateLimitError) {
          throw error;
        }
        if (
          error instanceof GitHubAPIErrorClass &&
          error.status >= 400 &&
          error.status < 500 &&
          error.status !== 429
        ) {
          throw error;
        }

        // Exponential backoff: 1s, 2s, 4s, etc.
        if (attempt < this.config.maxRetries - 1) {
          const delayMs = this.config.retryDelayMs * Math.pow(2, attempt);
          await this.delay(delayMs);
        }
      }
    }

    throw new NetworkError(
      `Failed after ${this.config.maxRetries} attempts`,
      lastError
    );
  }

  /**
   * Fetch with timeout
   */
  private async fetchWithTimeout(url: string): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      this.config.timeoutMs
    );

    try {
      const headers: HeadersInit = {
        Accept: 'application/vnd.github.v3+json',
      };

      // Add Personal Access Token if provided
      if (this.config.personalAccessToken) {
        headers.Authorization = `token ${this.config.personalAccessToken}`;
      }

      const response = await fetch(url, {
        headers,
        signal: controller.signal,
      });

      return response;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new NetworkError('Request timeout');
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Parse rate limit headers from GitHub API response
   */
  private parseRateLimitHeaders(headers: Headers): void {
    const limit = headers.get('x-ratelimit-limit');
    const remaining = headers.get('x-ratelimit-remaining');
    const reset = headers.get('x-ratelimit-reset');
    const used = headers.get('x-ratelimit-used');

    if (limit && remaining && reset) {
      this.rateLimit = {
        limit: parseInt(limit, 10),
        remaining: parseInt(remaining, 10),
        reset: parseInt(reset, 10),
        used: used ? parseInt(used, 10) : 0,
      };
    }
  }

  /**
   * Delay helper for exponential backoff
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
