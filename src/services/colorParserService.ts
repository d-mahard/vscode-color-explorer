/**
 * Color Parser Service
 *
 * High-level API for parsing VS Code color definitions.
 * Provides easy-to-use functions with statistics and error handling.
 */

import type { VersionData, ThemeType } from '../types';
import { ColorParser } from '../parser';

export interface ParsedColorDatabase {
  /** Parsed version data with theme-separated colors */
  versionData: VersionData;

  /** Statistics about the parsing operation */
  stats: {
    /** Total number of unique colors */
    totalColors: number;

    /** Number of colors per theme */
    colorsPerTheme: Record<ThemeType, number>;

    /** Number of files processed */
    filesProcessed: number;
  };
}

/**
 * Parses VS Code color definition files and returns structured data.
 *
 * @param files - Array of file content and paths
 * @param version - VS Code version string (e.g., '1.85.0')
 * @returns Parsed color database with statistics
 *
 * @example
 * const files = [
 *   { content: baseColorsContent, path: 'baseColors.ts' },
 *   { content: editorColorsContent, path: 'editorColors.ts' },
 * ];
 * const result = await parseVSCodeColors(files, '1.85.0');
 * console.log(`Parsed ${result.stats.totalColors} colors from ${result.stats.filesProcessed} files`);
 */
export async function parseVSCodeColors(
  files: Array<{ content: string; path: string }>,
  version: string
): Promise<ParsedColorDatabase> {
  const parser = new ColorParser({ verbose: false });

  // Parse all files
  parser.parseFiles(files);

  // Convert to version data
  const versionData = parser.toVersionData(version);

  // Calculate statistics
  const stats = {
    totalColors: parser.getColorCount(),
    colorsPerTheme: {
      dark: versionData.themes.dark.colors.size,
      light: versionData.themes.light.colors.size,
      hcDark: versionData.themes.hcDark.colors.size,
      hcLight: versionData.themes.hcLight.colors.size,
    } as Record<ThemeType, number>,
    filesProcessed: files.length,
  };

  return {
    versionData,
    stats,
  };
}

/**
 * Example function for fetching VS Code color files from GitHub.
 * This will be expanded in the github-api feature branch.
 *
 * @param version - VS Code version tag
 * @param filePaths - Array of file paths to fetch
 * @returns Array of file content and paths
 */
export async function fetchVSCodeColorFiles(
  version: string,
  filePaths: string[]
): Promise<Array<{ content: string; path: string }>> {
  // TODO: Implement in feature/github-api branch
  // For now, this is a placeholder
  console.log(`TODO: Fetch files from VS Code ${version}:`, filePaths);
  return [];
}
