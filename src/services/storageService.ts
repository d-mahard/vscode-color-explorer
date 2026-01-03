/**
 * Storage Service
 *
 * Handles IndexedDB operations for caching VS Code color data.
 * Uses native IndexedDB API for maximum browser compatibility.
 */

import { STORAGE_CONFIG, OBJECT_STORES } from '../config/constants';
import type {
  StorageServiceConfig,
  StoredVersionData,
  StoredFileList,
  StoredMetadata,
  CacheStats,
} from '../types';
import { DatabaseError, QuotaExceededError } from '../types';

/**
 * Storage Service for managing IndexedDB cache
 */
export class StorageService {
  private db: IDBDatabase | null = null;
  private config: StorageServiceConfig;

  constructor(config: StorageServiceConfig = STORAGE_CONFIG) {
    this.config = config;
  }

  /**
   * Initialize IndexedDB database connection
   * Creates object stores if needed during version upgrade
   */
  async initialize(): Promise<void> {
    if (this.db) {
      return; // Already initialized
    }

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.config.dbName, this.config.version);

      request.onerror = () => {
        reject(
          new DatabaseError(
            'Failed to open IndexedDB',
            request.error
          )
        );
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create versionData object store
        if (!db.objectStoreNames.contains(OBJECT_STORES.VERSION_DATA)) {
          const versionStore = db.createObjectStore(OBJECT_STORES.VERSION_DATA, {
            keyPath: 'version',
          });
          versionStore.createIndex('fetchedAt', 'fetchedAt', { unique: false });
        }

        // Create fileLists object store
        if (!db.objectStoreNames.contains(OBJECT_STORES.FILE_LISTS)) {
          db.createObjectStore(OBJECT_STORES.FILE_LISTS, {
            keyPath: 'id',
          });
        }

        // Create metadata object store
        if (!db.objectStoreNames.contains(OBJECT_STORES.METADATA)) {
          db.createObjectStore(OBJECT_STORES.METADATA, {
            keyPath: 'key',
          });
        }
      };
    });
  }

  /**
   * Store parsed version data
   */
  async storeVersionData(data: StoredVersionData): Promise<void> {
    await this.ensureInitialized();

    try {
      await this.executeTransaction(
        OBJECT_STORES.VERSION_DATA,
        'readwrite',
        (store) => store.put(data)
      );
    } catch (error) {
      if (this.isQuotaExceededError(error)) {
        throw new QuotaExceededError();
      }
      throw new DatabaseError('Failed to store version data', error);
    }
  }

  /**
   * Retrieve cached version data
   */
  async getVersionData(version: string): Promise<StoredVersionData | null> {
    await this.ensureInitialized();

    try {
      const data = await this.executeTransaction<StoredVersionData | undefined>(
        OBJECT_STORES.VERSION_DATA,
        'readonly',
        (store) => store.get(version)
      );

      return data || null;
    } catch (error) {
      throw new DatabaseError('Failed to get version data', error);
    }
  }

  /**
   * Store list of color file paths
   */
  async storeFileList(fileList: StoredFileList): Promise<void> {
    await this.ensureInitialized();

    try {
      await this.executeTransaction(
        OBJECT_STORES.FILE_LISTS,
        'readwrite',
        (store) => store.put(fileList)
      );
    } catch (error) {
      if (this.isQuotaExceededError(error)) {
        throw new QuotaExceededError();
      }
      throw new DatabaseError('Failed to store file list', error);
    }
  }

  /**
   * Get stored file list
   */
  async getFileList(id: string): Promise<StoredFileList | null> {
    await this.ensureInitialized();

    try {
      const data = await this.executeTransaction<StoredFileList | undefined>(
        OBJECT_STORES.FILE_LISTS,
        'readonly',
        (store) => store.get(id)
      );

      return data || null;
    } catch (error) {
      throw new DatabaseError('Failed to get file list', error);
    }
  }

  /**
   * Store metadata
   */
  async storeMetadata(key: string, value: unknown): Promise<void> {
    await this.ensureInitialized();

    const metadata: StoredMetadata = {
      key,
      value,
      lastUpdated: Date.now(),
    };

    try {
      await this.executeTransaction(
        OBJECT_STORES.METADATA,
        'readwrite',
        (store) => store.put(metadata)
      );
    } catch (error) {
      if (this.isQuotaExceededError(error)) {
        throw new QuotaExceededError();
      }
      throw new DatabaseError('Failed to store metadata', error);
    }
  }

  /**
   * Get metadata
   */
  async getMetadata(key: string): Promise<unknown | null> {
    await this.ensureInitialized();

    try {
      const data = await this.executeTransaction<StoredMetadata | undefined>(
        OBJECT_STORES.METADATA,
        'readonly',
        (store) => store.get(key)
      );

      return data?.value || null;
    } catch (error) {
      throw new DatabaseError('Failed to get metadata', error);
    }
  }

  /**
   * Get all cached versions
   */
  async getAllVersions(): Promise<string[]> {
    await this.ensureInitialized();

    try {
      const data = await this.executeTransaction<StoredVersionData[]>(
        OBJECT_STORES.VERSION_DATA,
        'readonly',
        (store) => store.getAll()
      );

      return data.map((item) => item.version);
    } catch (error) {
      throw new DatabaseError('Failed to get all versions', error);
    }
  }

  /**
   * Delete specific version
   */
  async deleteVersion(version: string): Promise<void> {
    await this.ensureInitialized();

    try {
      await this.executeTransaction(
        OBJECT_STORES.VERSION_DATA,
        'readwrite',
        (store) => store.delete(version)
      );
    } catch (error) {
      throw new DatabaseError('Failed to delete version', error);
    }
  }

  /**
   * Clear all cached data
   */
  async clearCache(): Promise<void> {
    await this.ensureInitialized();

    try {
      await this.executeTransaction(
        OBJECT_STORES.VERSION_DATA,
        'readwrite',
        (store) => store.clear()
      );

      await this.executeTransaction(
        OBJECT_STORES.FILE_LISTS,
        'readwrite',
        (store) => store.clear()
      );

      await this.executeTransaction(
        OBJECT_STORES.METADATA,
        'readwrite',
        (store) => store.clear()
      );
    } catch (error) {
      throw new DatabaseError('Failed to clear cache', error);
    }
  }

  /**
   * Get cache statistics
   */
  async getCacheStats(): Promise<CacheStats> {
    await this.ensureInitialized();

    try {
      const versions = await this.executeTransaction<StoredVersionData[]>(
        OBJECT_STORES.VERSION_DATA,
        'readonly',
        (store) => store.getAll()
      );

      if (versions.length === 0) {
        return {
          totalVersionsCached: 0,
          totalSizeMB: 0,
          oldestCache: 0,
          newestCache: 0,
          cachedVersions: [],
        };
      }

      const fetchedTimes = versions.map((v) => v.fetchedAt);
      const oldestCache = Math.min(...fetchedTimes);
      const newestCache = Math.max(...fetchedTimes);

      // Estimate size (rough calculation)
      const totalSize = this.estimateSize(versions);
      const totalSizeMB = totalSize / (1024 * 1024);

      return {
        totalVersionsCached: versions.length,
        totalSizeMB: Math.round(totalSizeMB * 100) / 100,
        oldestCache,
        newestCache,
        cachedVersions: versions.map((v) => v.version),
      };
    } catch (error) {
      throw new DatabaseError('Failed to get cache stats', error);
    }
  }

  /**
   * Close database connection
   */
  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }

  /**
   * Ensure database is initialized
   */
  private async ensureInitialized(): Promise<void> {
    if (!this.db) {
      await this.initialize();
    }
  }

  /**
   * Execute IndexedDB transaction and promisify the result
   */
  private executeTransaction<T>(
    storeName: string,
    mode: IDBTransactionMode,
    operation: (store: IDBObjectStore) => IDBRequest<T>
  ): Promise<T> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new DatabaseError('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(storeName, mode);
      const store = transaction.objectStore(storeName);
      const request = operation(store);

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        reject(
          new DatabaseError(
            `Transaction failed for store: ${storeName}`,
            request.error
          )
        );
      };
    });
  }

  /**
   * Check if error is quota exceeded error
   */
  private isQuotaExceededError(error: unknown): boolean {
    if (error instanceof DOMException) {
      return (
        error.name === 'QuotaExceededError' ||
        error.name === 'NS_ERROR_DOM_QUOTA_REACHED'
      );
    }
    return false;
  }

  /**
   * Estimate size of stored data in bytes (rough approximation)
   */
  private estimateSize(data: unknown): number {
    try {
      // Custom replacer to handle Map objects
      const jsonString = JSON.stringify(data, (_key, value) => {
        if (value instanceof Map) {
          return Array.from(value.entries());
        }
        return value;
      });
      return jsonString.length * 2; // UTF-16 uses 2 bytes per character
    } catch {
      return 0;
    }
  }
}
