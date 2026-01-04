/**
 * Copy Button Component
 *
 * Reusable button for copying text to clipboard with visual feedback
 */

import { useCopyToClipboard } from '../../../hooks/useCopyToClipboard';

export interface CopyButtonProps {
  /** Text to copy to clipboard */
  value: string;
  /** Optional label (defaults to 'Copy') */
  label?: string;
}

/**
 * Button that copies text to clipboard with visual feedback
 */
export function CopyButton({ value, label = 'Copy' }: CopyButtonProps) {
  const { copy, copied } = useCopyToClipboard();

  return (
    <button
      onClick={() => copy(value)}
      className="ml-2 px-2 py-0.5 text-xs rounded bg-gray-700 text-gray-300 hover:bg-gray-600 transition-colors"
      title={copied ? 'Copied!' : label}
    >
      {copied ? (
        <svg
          className="w-3 h-3 text-green-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 13l4 4L19 7"
          />
        </svg>
      ) : (
        <svg
          className="w-3 h-3"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
          />
        </svg>
      )}
    </button>
  );
}
