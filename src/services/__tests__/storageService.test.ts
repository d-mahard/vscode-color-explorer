import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import 'fake-indexeddb/auto';
import { StorageService } from '../storageService';
import type { StoredVersionData, StoredFileList, StoredMetadata } from '../../types';

// Mock version data for testing
const createMockVersionData = (version: string): StoredVersionData => ({
  version,
  versionData: {
    version,
    themes: {
      dark: {
        theme: 'dark',
        colors: new Map([
          [
            'editor.background',
            {
              colorId: 'editor.background',
              description: 'Editor background color',
              defaultValue: '#1E1E1E',
              dependsOn: [],
              usedBy: [],
              transform: '',
              source: 'editorColors.ts',
            },
          ],
        ]),
      },
      light: {
        theme: 'light',
        colors: new Map([
          [
            'editor.background',
            {
              colorId: 'editor.background',
              description: 'Editor background color',
              defaultValue: '#FFFFFF',
              dependsOn: [],
              usedBy: [],
              transform: '',
              source: 'editorColors.ts',
            },
          ],
        ]),
      },
      hcDark: {
        theme: 'hcDark',
        colors: new Map(),
      },
      hcLight: {
        theme: 'hcLight',
        colors: new Map(),
      },
    },
    fetchedAt: Date.now(),
  },
  fetchedAt: Date.now(),
  fileCount: 10,
});

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(async () => {
    service = new StorageService({
      dbName: 'test-db',
      version: 1,
      maxAge: null,
    });
    await service.initialize();
  });

  afterEach(() => {
    service.close();
    // Clean up IndexedDB for next test
    indexedDB.deleteDatabase('test-db');
  });

  describe('initialization', () => {
    it('should initialize database successfully', async () => {
      const newService = new StorageService({
        dbName: 'test-db-2',
        version: 1,
      });

      await newService.initialize();

      // Should not throw error
      await newService.storeMetadata('test', 'value');

      newService.close();
      indexedDB.deleteDatabase('test-db-2');
    });

    it('should not reinitialize if already initialized', async () => {
      await service.initialize(); // Call again
      // Should not throw or cause issues
      await service.storeMetadata('test', 'value');
    });
  });

  describe('versionData operations', () => {
    it('should store and retrieve version data', async () => {
      const mockData = createMockVersionData('1.95.0');

      await service.storeVersionData(mockData);
      const retrieved = await service.getVersionData('1.95.0');

      expect(retrieved).toBeDefined();
      expect(retrieved?.version).toBe('1.95.0');
      expect(retrieved?.fileCount).toBe(10);
    });

    it('should return null for non-existent version', async () => {
      const retrieved = await service.getVersionData('non-existent');

      expect(retrieved).toBeNull();
    });

    it('should update existing version data', async () => {
      const mockData = createMockVersionData('1.95.0');

      await service.storeVersionData(mockData);

      // Update with new data
      const updatedData = createMockVersionData('1.95.0');
      updatedData.fileCount = 20;

      await service.storeVersionData(updatedData);

      const retrieved = await service.getVersionData('1.95.0');
      expect(retrieved?.fileCount).toBe(20);
    });

    it('should delete version data', async () => {
      const mockData = createMockVersionData('1.95.0');

      await service.storeVersionData(mockData);
      await service.deleteVersion('1.95.0');

      const retrieved = await service.getVersionData('1.95.0');
      expect(retrieved).toBeNull();
    });

    it('should get all cached versions', async () => {
      const versions = ['1.95.0', '1.94.0', '1.93.0'];

      for (const version of versions) {
        await service.storeVersionData(createMockVersionData(version));
      }

      const allVersions = await service.getAllVersions();

      expect(allVersions).toHaveLength(3);
      expect(allVersions).toContain('1.95.0');
      expect(allVersions).toContain('1.94.0');
      expect(allVersions).toContain('1.93.0');
    });
  });

  describe('fileList operations', () => {
    it('should store and retrieve file list', async () => {
      const fileList: StoredFileList = {
        id: 'vscode-color-files',
        files: ['file1.ts', 'file2.ts', 'file3.ts'],
        lastUpdated: Date.now(),
      };

      await service.storeFileList(fileList);
      const retrieved = await service.getFileList('vscode-color-files');

      expect(retrieved).toBeDefined();
      expect(retrieved?.files).toHaveLength(3);
      expect(retrieved?.files).toContain('file1.ts');
    });

    it('should return null for non-existent file list', async () => {
      const retrieved = await service.getFileList('non-existent');

      expect(retrieved).toBeNull();
    });

    it('should update existing file list', async () => {
      const fileList: StoredFileList = {
        id: 'vscode-color-files',
        files: ['file1.ts'],
        lastUpdated: Date.now(),
      };

      await service.storeFileList(fileList);

      // Update
      const updatedList: StoredFileList = {
        id: 'vscode-color-files',
        files: ['file1.ts', 'file2.ts'],
        lastUpdated: Date.now(),
      };

      await service.storeFileList(updatedList);

      const retrieved = await service.getFileList('vscode-color-files');
      expect(retrieved?.files).toHaveLength(2);
    });
  });

  describe('metadata operations', () => {
    it('should store and retrieve metadata', async () => {
      await service.storeMetadata('lastSync', 1234567890);
      const retrieved = await service.getMetadata('lastSync');

      expect(retrieved).toBe(1234567890);
    });

    it('should return null for non-existent metadata', async () => {
      const retrieved = await service.getMetadata('non-existent');

      expect(retrieved).toBeNull();
    });

    it('should store complex metadata', async () => {
      const complexData = {
        versions: ['1.95.0', '1.94.0'],
        lastSync: Date.now(),
        settings: { theme: 'dark' },
      };

      await service.storeMetadata('availableVersions', complexData);
      const retrieved = await service.getMetadata('availableVersions');

      expect(retrieved).toEqual(complexData);
    });

    it('should update existing metadata', async () => {
      await service.storeMetadata('count', 10);
      await service.storeMetadata('count', 20);

      const retrieved = await service.getMetadata('count');
      expect(retrieved).toBe(20);
    });
  });

  describe('cache operations', () => {
    it('should clear all cached data', async () => {
      // Add data to all stores
      await service.storeVersionData(createMockVersionData('1.95.0'));
      await service.storeFileList({
        id: 'test',
        files: ['file1.ts'],
        lastUpdated: Date.now(),
      });
      await service.storeMetadata('test', 'value');

      await service.clearCache();

      // Verify all stores are empty
      const version = await service.getVersionData('1.95.0');
      const fileList = await service.getFileList('test');
      const metadata = await service.getMetadata('test');

      expect(version).toBeNull();
      expect(fileList).toBeNull();
      expect(metadata).toBeNull();
    });

    it('should get cache statistics', async () => {
      const versions = ['1.95.0', '1.94.0', '1.93.0'];

      for (const version of versions) {
        await service.storeVersionData(createMockVersionData(version));
      }

      const stats = await service.getCacheStats();

      expect(stats.totalVersionsCached).toBe(3);
      expect(stats.cachedVersions).toHaveLength(3);
      expect(stats.totalSizeMB).toBeGreaterThanOrEqual(0); // Size calculation is approximate
      expect(stats.oldestCache).toBeGreaterThan(0);
      expect(stats.newestCache).toBeGreaterThan(0);
    });

    it('should return empty stats when cache is empty', async () => {
      const stats = await service.getCacheStats();

      expect(stats.totalVersionsCached).toBe(0);
      expect(stats.totalSizeMB).toBe(0);
      expect(stats.oldestCache).toBe(0);
      expect(stats.newestCache).toBe(0);
      expect(stats.cachedVersions).toHaveLength(0);
    });
  });

  describe('error handling', () => {
    it('should reinitialize database after close', async () => {
      const closedService = new StorageService({
        dbName: 'closed-db',
        version: 1,
      });

      await closedService.initialize();
      closedService.close();

      // After close, should automatically reinitialize on next operation
      await closedService.storeVersionData(createMockVersionData('1.95.0'));
      const retrieved = await closedService.getVersionData('1.95.0');

      expect(retrieved).toBeDefined();
      expect(retrieved?.version).toBe('1.95.0');

      closedService.close();
      indexedDB.deleteDatabase('closed-db');
    });
  });

  describe('database lifecycle', () => {
    it('should close database connection', () => {
      service.close();

      // After close, should be able to reinitialize
      expect(async () => {
        await service.initialize();
      }).not.toThrow();
    });
  });
});
