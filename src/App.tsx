/**
 * Main Application Component
 *
 * Orchestrates version selection, data loading, and theme management.
 */

import { useState } from 'react';
import { AppProvider } from './context/AppContext';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { Header } from './components/layout/Header';
import { LoadingOverlay } from './components/layout/LoadingOverlay';
import { VersionSelector } from './components/version/VersionSelector';
import { useColorData } from './hooks/useColorData';

function AppContent() {
  const [selectedVersion, setSelectedVersion] = useState<string | null>(null);
  const { data, loading, progress, error, retry } = useColorData(selectedVersion);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Version Selector */}
        <div className="mb-8">
          <VersionSelector value={selectedVersion} onChange={setSelectedVersion} />
        </div>

        {/* Loading State */}
        {loading && progress && (
          <LoadingOverlay
            stage={progress.stage}
            filesTotal={progress.filesTotal}
            filesCompleted={progress.filesCompleted}
            currentFile={progress.currentFile}
          />
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="max-w-md mx-auto bg-white border border-red-200 rounded-lg shadow-sm p-6">
            <div className="flex items-center mb-4">
              <svg
                className="h-8 w-8 text-red-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <h2 className="ml-3 text-lg font-semibold text-red-800">Error Loading Data</h2>
            </div>
            <p className="text-sm text-gray-700 mb-4">{error.message}</p>
            <button
              onClick={retry}
              className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Data Loaded - ColorExplorer will go here */}
        {data && !loading && !error && (
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Version {data.version} Loaded Successfully
            </h2>
            <div className="space-y-2 text-sm text-gray-600">
              <p>
                <strong>Dark theme:</strong> {data.themes.dark.colors.size} colors
              </p>
              <p>
                <strong>Light theme:</strong> {data.themes.light.colors.size} colors
              </p>
              <p>
                <strong>HC Dark theme:</strong> {data.themes.hcDark.colors.size} colors
              </p>
              <p>
                <strong>HC Light theme:</strong> {data.themes.hcLight.colors.size} colors
              </p>
            </div>
            <p className="mt-4 text-sm text-gray-500">
              ColorExplorer component will be added in Phase 2
            </p>
          </div>
        )}

        {/* No Version Selected */}
        {!selectedVersion && !loading && (
          <div className="text-center py-12">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No version selected</h3>
            <p className="mt-1 text-sm text-gray-500">
              Select a VS Code version above to explore its color definitions
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;
