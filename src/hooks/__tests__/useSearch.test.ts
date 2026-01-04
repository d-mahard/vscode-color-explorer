import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useSearch } from '../useSearch';
import type { ColorDefinition } from '../../types/color.types';

const createMockColor = (id: string, description: string): ColorDefinition => ({
  colorId: id,
  description,
  defaultValue: '#000000',
  dependsOn: [],
  usedBy: [],
  transform: '',
  source: 'test.ts',
  rawDefaults: 'test',
});

describe('useSearch', () => {
  const mockColors = new Map<string, ColorDefinition>([
    ['editor.background', createMockColor('editor.background', 'Editor background color')],
    ['editor.foreground', createMockColor('editor.foreground', 'Editor foreground color')],
    ['activityBar.background', createMockColor('activityBar.background', 'Activity bar background')],
    ['panel.border', createMockColor('panel.border', 'Panel border color')],
  ]);

  it('should return all colors when query is empty', () => {
    const { result } = renderHook(() => useSearch(mockColors, ''));
    expect(result.current).toHaveLength(4);
  });

  it('should return all colors when query is whitespace', () => {
    const { result } = renderHook(() => useSearch(mockColors, '   '));
    expect(result.current).toHaveLength(4);
  });

  it('should filter by color ID (case insensitive)', () => {
    const { result } = renderHook(() => useSearch(mockColors, 'editor'));
    expect(result.current).toHaveLength(2);
    expect(result.current.map(c => c.colorId)).toEqual([
      'editor.background',
      'editor.foreground',
    ]);
  });

  it('should filter by description (case insensitive)', () => {
    const { result } = renderHook(() => useSearch(mockColors, 'background'));
    expect(result.current).toHaveLength(2);
    expect(result.current.map(c => c.colorId)).toEqual([
      'editor.background',
      'activityBar.background',
    ]);
  });

  it('should filter with partial matches', () => {
    const { result } = renderHook(() => useSearch(mockColors, 'pan'));
    expect(result.current).toHaveLength(1);
    expect(result.current[0].colorId).toBe('panel.border');
  });

  it('should handle uppercase queries', () => {
    const { result } = renderHook(() => useSearch(mockColors, 'EDITOR'));
    expect(result.current).toHaveLength(2);
  });

  it('should return empty array when no matches', () => {
    const { result } = renderHook(() => useSearch(mockColors, 'nonexistent'));
    expect(result.current).toHaveLength(0);
  });

  it('should update when query changes', () => {
    const { result, rerender } = renderHook(
      ({ query }) => useSearch(mockColors, query),
      { initialProps: { query: 'editor' } }
    );

    expect(result.current).toHaveLength(2);

    rerender({ query: 'panel' });
    expect(result.current).toHaveLength(1);

    rerender({ query: '' });
    expect(result.current).toHaveLength(4);
  });

  it('should update when colors Map changes', () => {
    const initialColors = new Map([
      ['test.color', createMockColor('test.color', 'Test color')],
    ]);

    const { result, rerender } = renderHook(
      ({ colors, query }) => useSearch(colors, query),
      { initialProps: { colors: initialColors, query: '' } }
    );

    expect(result.current).toHaveLength(1);

    rerender({ colors: mockColors, query: '' });
    expect(result.current).toHaveLength(4);
  });
});
