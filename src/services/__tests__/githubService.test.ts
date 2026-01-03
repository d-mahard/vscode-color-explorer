import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { GitHubService } from '../githubService';
import type { GitHubRelease, GitHubTag, GitHubRateLimit } from '../../types';
import { RateLimitError, GitHubAPIErrorClass } from '../../types';

describe('GitHubService', () => {
  let service: GitHubService;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    service = new GitHubService();
    fetchMock = vi.fn();
    global.fetch = fetchMock;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('fetchReleases', () => {
    it('should fetch releases and filter drafts/pre-releases', async () => {
      const mockReleases: GitHubRelease[] = [
        {
          id: 1,
          tag_name: '1.95.0',
          name: 'November 2024',
          published_at: '2024-11-01T00:00:00Z',
          prerelease: false,
          draft: false,
          html_url: 'https://github.com/microsoft/vscode/releases/tag/1.95.0',
          created_at: '2024-11-01T00:00:00Z',
        },
        {
          id: 2,
          tag_name: '1.96.0-insider',
          name: 'Insider Build',
          published_at: '2024-11-15T00:00:00Z',
          prerelease: true,
          draft: false,
          html_url: 'https://github.com/microsoft/vscode/releases/tag/1.96.0-insider',
          created_at: '2024-11-15T00:00:00Z',
        },
        {
          id: 3,
          tag_name: '1.94.0',
          name: 'October 2024',
          published_at: '2024-10-01T00:00:00Z',
          prerelease: false,
          draft: true,
          html_url: 'https://github.com/microsoft/vscode/releases/tag/1.94.0',
          created_at: '2024-10-01T00:00:00Z',
        },
      ];

      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: async () => mockReleases,
        headers: new Headers({
          'x-ratelimit-remaining': '59',
          'x-ratelimit-limit': '60',
          'x-ratelimit-reset': '1234567890',
          'x-ratelimit-used': '1',
        }),
      });

      const releases = await service.fetchReleases();

      expect(releases).toHaveLength(1);
      expect(releases[0].tag_name).toBe('1.95.0');
      expect(fetchMock).toHaveBeenCalledWith(
        'https://api.github.com/repos/microsoft/vscode/releases',
        expect.objectContaining({
          headers: expect.objectContaining({
            Accept: 'application/vnd.github.v3+json',
          }),
        })
      );
    });

    it('should parse rate limit headers', async () => {
      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: async () => [],
        headers: new Headers({
          'x-ratelimit-remaining': '45',
          'x-ratelimit-limit': '60',
          'x-ratelimit-reset': '1234567890',
          'x-ratelimit-used': '15',
        }),
      });

      await service.fetchReleases();

      const rateLimit = service.getRateLimit();
      expect(rateLimit).toEqual({
        limit: 60,
        remaining: 45,
        reset: 1234567890,
        used: 15,
      });
    });
  });

  describe('fetchTags', () => {
    it('should fetch tags with pagination', async () => {
      const mockTags: GitHubTag[] = [
        {
          name: '1.95.0',
          commit: {
            sha: 'abc123',
            url: 'https://api.github.com/repos/microsoft/vscode/commits/abc123',
          },
          zipball_url: 'https://github.com/microsoft/vscode/zipball/1.95.0',
          tarball_url: 'https://github.com/microsoft/vscode/tarball/1.95.0',
        },
      ];

      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTags,
        headers: new Headers({
          'x-ratelimit-remaining': '59',
          'x-ratelimit-limit': '60',
        }),
      });

      const tags = await service.fetchTags();

      expect(tags).toHaveLength(1);
      expect(tags[0].name).toBe('1.95.0');
      expect(fetchMock).toHaveBeenCalledWith(
        'https://api.github.com/repos/microsoft/vscode/tags?per_page=100',
        expect.any(Object)
      );
    });
  });

  describe('fetchFileContent', () => {
    it('should fetch raw file content', async () => {
      const mockContent = 'export const test = 123;';

      fetchMock.mockResolvedValueOnce({
        ok: true,
        text: async () => mockContent,
      });

      const content = await service.fetchFileContent(
        '1.95.0',
        'src/vs/platform/theme/common/colorRegistry.ts'
      );

      expect(content).toBe(mockContent);
      expect(fetchMock).toHaveBeenCalledWith(
        'https://raw.githubusercontent.com/microsoft/vscode/1.95.0/src/vs/platform/theme/common/colorRegistry.ts',
        expect.any(Object)
      );
    });

    it('should throw 404 error for missing files', async () => {
      fetchMock.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      } as Response);

      await expect(
        service.fetchFileContent('1.95.0', 'missing.ts')
      ).rejects.toThrow('File not found: missing.ts');
    });
  });

  describe('fetchFiles', () => {
    it('should fetch multiple files with progress', async () => {
      const paths = ['file1.ts', 'file2.ts', 'file3.ts'];
      const progressCalls: any[] = [];

      fetchMock.mockImplementation((url: string) => {
        return Promise.resolve({
          ok: true,
          text: async () => `content of ${url}`,
        });
      });

      const files = await service.fetchFiles('1.95.0', paths, (progress) => {
        progressCalls.push({ ...progress });
      });

      expect(files).toHaveLength(3);
      expect(files[0].path).toBe('file1.ts');
      expect(files[1].path).toBe('file2.ts');
      expect(files[2].path).toBe('file3.ts');
      expect(progressCalls.length).toBeGreaterThan(0);
      expect(progressCalls[progressCalls.length - 1].completed).toBe(3);
    });

    it('should handle partial failures gracefully', async () => {
      const paths = ['file1.ts', 'file2.ts', 'file3.ts'];

      fetchMock.mockImplementation((url: string) => {
        if (url.includes('file2.ts')) {
          return Promise.resolve({
            ok: false,
            status: 404,
            statusText: 'Not Found',
          });
        }
        return Promise.resolve({
          ok: true,
          text: async () => `content of ${url}`,
        });
      });

      const files = await service.fetchFiles('1.95.0', paths);

      expect(files).toHaveLength(2);
      expect(files.find((f) => f.path === 'file2.ts')).toBeUndefined();
    });

    it('should emit progress with errors', async () => {
      const paths = ['file1.ts', 'file2.ts'];
      const progressCalls: any[] = [];

      fetchMock.mockImplementation((url: string) => {
        if (url.includes('file2.ts')) {
          return Promise.resolve({
            ok: false,
            status: 404,
            statusText: 'Not Found',
          });
        }
        return Promise.resolve({
          ok: true,
          text: async () => 'content',
        });
      });

      await service.fetchFiles('1.95.0', paths, (progress) => {
        progressCalls.push({ ...progress });
      });

      const lastProgress = progressCalls[progressCalls.length - 1];
      expect(lastProgress.errors.length).toBeGreaterThan(0);
    });
  });

  describe('checkRateLimit', () => {
    it('should check and return rate limit', async () => {
      const mockRateLimitResponse = {
        resources: {
          core: {
            limit: 60,
            remaining: 45,
            reset: 1234567890,
            used: 15,
          },
        },
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: async () => mockRateLimitResponse,
      });

      const rateLimit = await service.checkRateLimit();

      expect(rateLimit).toEqual({
        limit: 60,
        remaining: 45,
        reset: 1234567890,
        used: 15,
      });
      expect(fetchMock).toHaveBeenCalledWith(
        'https://api.github.com/rate_limit',
        expect.any(Object)
      );
    });
  });

  describe('retry logic', () => {
    it('should retry on network errors with exponential backoff', async () => {
      let attemptCount = 0;

      fetchMock.mockImplementation(() => {
        attemptCount++;
        if (attemptCount < 3) {
          return Promise.reject(new Error('Network error'));
        }
        return Promise.resolve({
          ok: true,
          json: async () => [],
          headers: new Headers(),
        });
      });

      await service.fetchReleases();

      expect(attemptCount).toBe(3);
    });

    it('should not retry on 4xx errors (except 429)', async () => {
      fetchMock.mockResolvedValueOnce({
        ok: false,
        status: 403,
        statusText: 'Forbidden',
        headers: new Headers(),
      });

      await expect(service.fetchReleases()).rejects.toThrow(GitHubAPIErrorClass);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('should throw RateLimitError on 429', async () => {
      fetchMock.mockResolvedValueOnce({
        ok: false,
        status: 429,
        statusText: 'Rate Limit Exceeded',
        headers: new Headers({
          'x-ratelimit-reset': '1234567890',
        }),
      });

      await expect(service.fetchReleases()).rejects.toThrow(RateLimitError);
    });
  });

  describe('Personal Access Token', () => {
    it('should include PAT in Authorization header when provided', async () => {
      const serviceWithPAT = new GitHubService({
        owner: 'microsoft',
        repo: 'vscode',
        personalAccessToken: 'ghp_test123',
        maxRetries: 3,
        retryDelayMs: 1000,
        timeoutMs: 30000,
      });

      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: async () => [],
        headers: new Headers(),
      });

      await serviceWithPAT.fetchReleases();

      expect(fetchMock).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'token ghp_test123',
          }),
        })
      );
    });
  });
});
