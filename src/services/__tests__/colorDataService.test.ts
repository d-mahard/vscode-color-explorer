import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ColorDataService } from '../colorDataService';
import { GitHubService } from '../githubService';
import { StorageService } from '../storageService';
import type { StoredVersionData, FetchedFile, GitHubRelease } from '../../types';

// Mock the services
vi.mock('../githubService');
vi.mock('../storageService');
vi.mock('../colorParserService', () => ({
  parseVSCodeColors: vi.fn().mockImplementation((files, version) => ({
    versionData: {
      version,
      themes: {
        dark: { theme: 'dark' as const, colors: new Map([['test.color', {
          colorId: 'test.color',
          description: 'Test color',
          defaultValue: '#000',
          dependsOn: [],
          usedBy: [],
          transform: '',
          source: 'test.ts',
        }]]) },
        light: { theme: 'light' as const, colors: new Map() },
        hcDark: { theme: 'hcDark' as const, colors: new Map() },
        hcLight: { theme: 'hcLight' as const, colors: new Map() },
      },
      fetchedAt: Date.now(),
    },
    stats: {
      totalColors: 1,
      colorsPerTheme: { dark: 1, light: 0, hcDark: 0, hcLight: 0 },
      filesProcessed: files.length,
    },
  })),
}));

describe('ColorDataService', () => {
  let service: ColorDataService;
  let mockGitHub: any;
  let mockStorage: any;

  beforeEach(() => {
    service = new ColorDataService();
    mockGitHub = vi.mocked(GitHubService).mock.instances[0];
    mockStorage = vi.mocked(StorageService).mock.instances[0];

    // Setup default mocks
    mockStorage.initialize = vi.fn().mockResolvedValue(undefined);
    mockStorage.getVersionData = vi.fn().mockResolvedValue(null);
    mockStorage.storeVersionData = vi.fn().mockResolvedValue(undefined);
    mockStorage.getMetadata = vi.fn().mockResolvedValue(null);
    mockStorage.storeMetadata = vi.fn().mockResolvedValue(undefined);
    mockStorage.getCacheStats = vi.fn().mockResolvedValue({
      totalVersionsCached: 0,
      totalSizeMB: 0,
      oldestCache: 0,
      newestCache: 0,
      cachedVersions: [],
    });
    mockStorage.deleteVersion = vi.fn().mockResolvedValue(undefined);
    mockStorage.clearCache = vi.fn().mockResolvedValue(undefined);
    mockStorage.close = vi.fn();

    mockGitHub.fetchFiles = vi.fn().mockResolvedValue([
      { content: 'test content', path: 'test.ts', fetchedAt: Date.now() },
    ] as FetchedFile[]);
    mockGitHub.fetchReleases = vi.fn().mockResolvedValue([
      { tag_name: '1.95.0' },
      { tag_name: '1.94.0' },
    ] as GitHubRelease[]);
    mockGitHub.checkRateLimit = vi.fn().mockResolvedValue({
      limit: 60,
      remaining: 50,
      reset: Date.now() + 3600000,
      used: 10,
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('initialization', () => {
    it('should initialize storage on first use', async () => {
      await service.initialize();

      expect(mockStorage.initialize).toHaveBeenCalledOnce();
    });

    it('should not reinitialize if already initialized', async () => {
      await service.initialize();
      await service.initialize();

      expect(mockStorage.initialize).toHaveBeenCalledOnce();
    });
  });

  describe('loadColorData', () => {
    it('should return cached data when available', async () => {
      const cachedData: StoredVersionData = {
        version: '1.95.0',
        versionData: {
          version: '1.95.0',
          themes: {
            dark: { theme: 'dark', colors: new Map([['cached.color', {
              colorId: 'cached.color',
              description: 'Cached',
              defaultValue: '#000',
              dependsOn: [],
              usedBy: [],
              transform: '',
              source: 'cached.ts',
            }]]) },
            light: { theme: 'light', colors: new Map() },
            hcDark: { theme: 'hcDark', colors: new Map() },
            hcLight: { theme: 'hcLight', colors: new Map() },
          },
          fetchedAt: Date.now(),
        },
        fetchedAt: Date.now(),
        fileCount: 5,
      };

      mockStorage.getVersionData.mockResolvedValueOnce(cachedData);

      const result = await service.loadColorData({ version: '1.95.0' });

      expect(result.versionData.version).toBe('1.95.0');
      expect(mockGitHub.fetchFiles).not.toHaveBeenCalled();
    });

    it('should fetch from GitHub when not cached', async () => {
      const result = await service.loadColorData({ version: '1.95.0' });

      expect(mockGitHub.fetchFiles).toHaveBeenCalled();
      expect(mockStorage.storeVersionData).toHaveBeenCalled();
      expect(result.versionData.version).toBe('1.95.0');
    });

    it('should bypass cache when forceRefresh is true', async () => {
      const cachedData: StoredVersionData = {
        version: '1.95.0',
        versionData: {
          version: '1.95.0',
          themes: {
            dark: { theme: 'dark', colors: new Map() },
            light: { theme: 'light', colors: new Map() },
            hcDark: { theme: 'hcDark', colors: new Map() },
            hcLight: { theme: 'hcLight', colors: new Map() },
          },
          fetchedAt: Date.now(),
        },
        fetchedAt: Date.now(),
        fileCount: 5,
      };

      mockStorage.getVersionData.mockResolvedValueOnce(cachedData);

      await service.loadColorData({
        version: '1.95.0',
        forceRefresh: true,
      });

      expect(mockGitHub.fetchFiles).toHaveBeenCalled();
    });

    it('should emit progress events', async () => {
      const progressEvents: any[] = [];

      await service.loadColorData({
        version: '1.95.0',
        onProgress: (progress) => {
          progressEvents.push({ ...progress });
        },
      });

      expect(progressEvents.length).toBeGreaterThan(0);
      expect(progressEvents[0].stage).toBe('checking-cache');
      expect(progressEvents[progressEvents.length - 1].stage).toBe('complete');
    });

    it('should throw error when no files can be fetched', async () => {
      mockGitHub.fetchFiles.mockResolvedValueOnce([]);

      await expect(
        service.loadColorData({ version: '1.95.0' })
      ).rejects.toThrow('No files could be fetched');
    });

    it('should use custom file paths if provided', async () => {
      const customPaths = ['custom1.ts', 'custom2.ts'];

      await service.loadColorData({
        version: '1.95.0',
        filePaths: customPaths,
      });

      expect(mockGitHub.fetchFiles).toHaveBeenCalledWith(
        '1.95.0',
        customPaths,
        expect.any(Function)
      );
    });
  });

  describe('getAvailableVersions', () => {
    it('should return cached versions when available', async () => {
      const cachedVersions = ['1.95.0', '1.94.0', '1.93.0'];
      mockStorage.getMetadata.mockResolvedValueOnce(cachedVersions);

      const versions = await service.getAvailableVersions();

      expect(versions).toEqual(cachedVersions);
      expect(mockGitHub.fetchReleases).not.toHaveBeenCalled();
    });

    it('should fetch from GitHub when not cached', async () => {
      const versions = await service.getAvailableVersions();

      expect(mockGitHub.fetchReleases).toHaveBeenCalled();
      expect(mockStorage.storeMetadata).toHaveBeenCalled();
      expect(versions).toEqual(['1.95.0', '1.94.0']);
    });

    it('should bypass cache when forceRefresh is true', async () => {
      mockStorage.getMetadata.mockResolvedValueOnce(['old1', 'old2']);

      const versions = await service.getAvailableVersions(true);

      expect(mockGitHub.fetchReleases).toHaveBeenCalled();
      expect(versions).toEqual(['1.95.0', '1.94.0']);
    });
  });

  describe('isCached', () => {
    it('should return true when version is cached', async () => {
      const cachedData: StoredVersionData = {
        version: '1.95.0',
        versionData: {
          version: '1.95.0',
          themes: {
            dark: { theme: 'dark', colors: new Map() },
            light: { theme: 'light', colors: new Map() },
            hcDark: { theme: 'hcDark', colors: new Map() },
            hcLight: { theme: 'hcLight', colors: new Map() },
          },
          fetchedAt: Date.now(),
        },
        fetchedAt: Date.now(),
        fileCount: 5,
      };

      mockStorage.getVersionData.mockResolvedValueOnce(cachedData);

      const isCached = await service.isCached('1.95.0');

      expect(isCached).toBe(true);
    });

    it('should return false when version is not cached', async () => {
      const isCached = await service.isCached('1.95.0');

      expect(isCached).toBe(false);
    });
  });

  describe('cache management', () => {
    it('should get cache statistics', async () => {
      const stats = await service.getCacheStats();

      expect(mockStorage.getCacheStats).toHaveBeenCalled();
      expect(stats).toBeDefined();
    });

    it('should clear specific version', async () => {
      await service.clearVersion('1.95.0');

      expect(mockStorage.deleteVersion).toHaveBeenCalledWith('1.95.0');
    });

    it('should clear all cache', async () => {
      await service.clearAllCache();

      expect(mockStorage.clearCache).toHaveBeenCalled();
    });
  });

  describe('rate limit', () => {
    it('should check rate limit and return status', async () => {
      const status = await service.checkRateLimit();

      expect(mockGitHub.checkRateLimit).toHaveBeenCalled();
      expect(status.remaining).toBe(50);
      expect(status.limit).toBe(60);
      expect(status.warning).toBe(false);
    });

    it('should return warning when remaining is low', async () => {
      mockGitHub.checkRateLimit.mockResolvedValueOnce({
        limit: 60,
        remaining: 5,
        reset: Date.now() + 3600000,
        used: 55,
      });

      const status = await service.checkRateLimit();

      expect(status.warning).toBe(true);
    });
  });

  describe('lifecycle', () => {
    it('should close services', () => {
      service.close();

      expect(mockStorage.close).toHaveBeenCalled();
    });

    it('should reinitialize after close', async () => {
      await service.initialize();
      service.close();

      await service.initialize();

      expect(mockStorage.initialize).toHaveBeenCalledTimes(2);
    });
  });
});
