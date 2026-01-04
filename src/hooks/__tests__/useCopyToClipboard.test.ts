import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useCopyToClipboard } from '../useCopyToClipboard';

describe('useCopyToClipboard', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Mock clipboard API
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should initialize with copied=false and no error', () => {
    const { result } = renderHook(() => useCopyToClipboard());

    expect(result.current.copied).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('should copy text to clipboard', async () => {
    const { result } = renderHook(() => useCopyToClipboard());

    await act(async () => {
      await result.current.copy('Hello World');
    });

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('Hello World');
    expect(result.current.copied).toBe(true);
    expect(result.current.error).toBeNull();
  });

  it('should reset copied state after 2 seconds', async () => {
    const { result } = renderHook(() => useCopyToClipboard());

    await act(async () => {
      await result.current.copy('test');
    });

    expect(result.current.copied).toBe(true);

    // Fast-forward 2 seconds
    act(() => {
      vi.advanceTimersByTime(2000);
    });

    await waitFor(() => {
      expect(result.current.copied).toBe(false);
    });
  });

  it('should handle copy errors', async () => {
    const mockError = new Error('Clipboard access denied');
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(mockError);

    const { result } = renderHook(() => useCopyToClipboard());

    await act(async () => {
      await result.current.copy('test');
    });

    expect(result.current.copied).toBe(false);
    expect(result.current.error).toEqual(mockError);
  });

  it('should clear error on successful copy', async () => {
    const mockError = new Error('Clipboard error');
    const writeTextSpy = vi.spyOn(navigator.clipboard, 'writeText');

    // First call fails
    writeTextSpy.mockRejectedValueOnce(mockError);

    const { result } = renderHook(() => useCopyToClipboard());

    await act(async () => {
      await result.current.copy('fail');
    });

    expect(result.current.error).toEqual(mockError);

    // Second call succeeds
    writeTextSpy.mockResolvedValueOnce(undefined);

    await act(async () => {
      await result.current.copy('success');
    });

    expect(result.current.error).toBeNull();
    expect(result.current.copied).toBe(true);
  });

  it('should handle multiple copy calls', async () => {
    const { result } = renderHook(() => useCopyToClipboard());

    await act(async () => {
      await result.current.copy('first');
    });

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('first');

    await act(async () => {
      await result.current.copy('second');
    });

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('second');
    expect(navigator.clipboard.writeText).toHaveBeenCalledTimes(2);
  });
});
