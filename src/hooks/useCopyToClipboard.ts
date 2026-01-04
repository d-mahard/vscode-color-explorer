/**
 * Copy to Clipboard Hook
 *
 * Provides copy functionality with feedback state
 */

import { useState, useCallback } from 'react';

interface UseCopyToClipboardResult {
  /** Function to copy text to clipboard */
  copy: (text: string) => Promise<void>;
  /** Whether text was recently copied (auto-resets after 2s) */
  copied: boolean;
  /** Error if copy failed */
  error: Error | null;
}

/**
 * Hook for copying text to clipboard with feedback
 *
 * @returns Object with copy function, copied state, and error
 *
 * @example
 * const { copy, copied } = useCopyToClipboard();
 *
 * <button onClick={() => copy('Hello')}>
 *   {copied ? 'Copied!' : 'Copy'}
 * </button>
 */
export function useCopyToClipboard(): UseCopyToClipboardResult {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setError(null);

      // Reset copied state after 2 seconds
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (err) {
      setError(err as Error);
      setCopied(false);
    }
  }, []);

  return { copy, copied, error };
}
