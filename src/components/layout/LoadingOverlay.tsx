/**
 * Loading Overlay Component
 *
 * Full-page loading state with progress tracking
 */

import type { LoadingOverlayProps } from '../../types/ui.types';

export function LoadingOverlay({
  stage,
  filesTotal,
  filesCompleted,
  currentFile,
}: LoadingOverlayProps) {
  const getStageLabel = (stage: string): string => {
    const labels: Record<string, string> = {
      'checking-cache': 'Checking cache...',
      'fetching-files': 'Fetching color files...',
      parsing: 'Parsing color definitions...',
      storing: 'Storing in cache...',
      complete: 'Complete!',
    };
    return labels[stage] || stage;
  };

  const progress =
    filesTotal && filesCompleted
      ? Math.round((filesCompleted / filesTotal) * 100)
      : 0;

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-95 flex items-center justify-center z-50">
      <div className="max-w-md w-full px-6">
        <div className="text-center mb-6">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-100 mb-2">
            {getStageLabel(stage)}
          </h2>
          {currentFile && (
            <p className="text-sm text-gray-400 truncate">{currentFile}</p>
          )}
        </div>

        {filesTotal && filesTotal > 0 && (
          <div className="space-y-2">
            <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex justify-between text-sm text-gray-400">
              <span>
                {filesCompleted} / {filesTotal} files
              </span>
              <span>{progress}%</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
