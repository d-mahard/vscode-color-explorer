/**
 * Color Parser
 *
 * Main parser class for extracting and processing VS Code color definitions.
 * Converts browser-fetched file content into structured color data.
 */

import type {
  ParsedColorData,
  VersionData,
  ThemeType,
  ThemeData,
  ColorDefinition,
} from '../types';
import { extractBalancedParens } from './utils/parserUtils';
import { parseRegisterColorArgs } from './extractors/ArgumentExtractor';
import { parseDefaults } from './extractors/DefaultsExtractor';
import {
  extractDependencies,
  extractDependenciesFromValue,
  resolveVariableReferences,
} from './extractors/DependencyExtractor';
import { extractTransform } from './formatters/TransformExtractor';

export interface ColorParserOptions {
  /** Enable verbose logging */
  verbose?: boolean;
}

/**
 * Parser for VS Code color definitions.
 * Extracts registerColor() calls from TypeScript source files.
 */
export class ColorParser {
  private colors: Map<string, ParsedColorData> = new Map();
  private variableToColorId: Map<string, string> = new Map();
  private allColorIds: Set<string> = new Set();

  constructor(_options: ColorParserOptions = {}) {
    // Options reserved for future use (verbose logging, etc.)
  }

  /**
   * Parse a single file's content.
   * Extracts all registerColor() calls and stores the parsed data.
   *
   * @param content - Raw file content (TypeScript source code)
   * @param filePath - File path (for source attribution)
   */
  parseFileContent(content: string, filePath: string): void {
    // Find all registerColor calls in the content
    // Match: export const varName = registerColor(
    const registerColorStarts = [
      ...content.matchAll(/(?:export\s+)?(?:const|let)\s+(\w+)\s*=\s*registerColor\s*\(/g),
    ];

    for (const startMatch of registerColorStarts) {
      const varName = startMatch[1];
      const startIndex = (startMatch.index || 0) + startMatch[0].length;

      // Find the balanced closing parenthesis
      const argsContent = extractBalancedParens(content, startIndex);
      if (!argsContent) continue;

      // Capture the full registerColor() call for validation
      const fullRegisterColorCall = `registerColor(${argsContent})`;

      // Parse the arguments: 'colorId', defaults, description[, needsTransparency]
      const parsed = parseRegisterColorArgs(argsContent);
      if (!parsed) continue;

      const { colorId, defaultsRaw, description } = parsed;

      // Store mappings
      this.variableToColorId.set(varName, colorId);
      this.allColorIds.add(colorId);

      // Parse defaults and extract dependencies
      const { defaults, transforms, notes } = parseDefaults(defaultsRaw.trim());
      const dependencies = extractDependencies(defaultsRaw);

      // Store parsed color data
      this.colors.set(colorId, {
        varName,
        description: description.replace(/"/g, '""'), // Escape for CSV compatibility
        defaults,
        transforms,
        notes,
        dependencies,
        usedBy: [], // Will be populated by computeDependents()
        source: filePath,
        rawDefaults: fullRegisterColorCall,
      });
    }
  }

  /**
   * Parse multiple files at once.
   *
   * @param files - Array of file content and paths
   */
  parseFiles(files: Array<{ content: string; path: string }>): void {
    // First pass: parse all files
    for (const file of files) {
      this.parseFileContent(file.content, file.path);
    }

    // Second pass: resolve variable references
    this.resolveVariables();

    // Third pass: compute reverse dependencies
    this.computeDependents();
  }

  /**
   * Resolves variable names to color IDs.
   * Converts dependencies from variable names to color IDs.
   */
  private resolveVariables(): void {
    resolveVariableReferences(this.colors, this.variableToColorId);
  }

  /**
   * Computes reverse dependencies (usedBy).
   * For each color, finds which other colors depend on it.
   */
  private computeDependents(): void {
    // Initialize usedBy arrays
    for (const [, data] of this.colors) {
      data.usedBy = [];
    }

    // Build reverse dependency graph
    for (const [colorId, data] of this.colors) {
      for (const dep of data.dependencies) {
        const depData = this.colors.get(dep);
        if (depData) {
          depData.usedBy.push(colorId);
        }
      }
    }
  }

  /**
   * Converts parsed data to theme-separated VersionData format.
   * This is the key transformation from the original CSV format to the new structure.
   *
   * @param version - VS Code version string
   * @returns Structured version data with theme-separated colors
   */
  toVersionData(version: string): VersionData {
    const themes: Record<ThemeType, ThemeData> = {
      dark: { theme: 'dark', colors: new Map() },
      light: { theme: 'light', colors: new Map() },
      hcDark: { theme: 'hcDark', colors: new Map() },
      hcLight: { theme: 'hcLight', colors: new Map() },
    };

    for (const [colorId, data] of this.colors) {
      for (const themeType of ['dark', 'light', 'hcDark', 'hcLight'] as ThemeType[]) {
        // Extract theme-specific data
        const themeDefault = data.defaults[themeType];

        // Extract dependencies for this specific theme
        const themeDeps = extractDependenciesFromValue(themeDefault);

        // Resolve variable names to color IDs for theme dependencies
        const resolvedThemeDeps = themeDeps
          .map((dep) => this.variableToColorId.get(dep) || dep)
          .filter((dep) => dep !== colorId); // Remove self-references

        // Find theme-specific transform
        const themeTransform = extractTransform(themeDefault) || '';

        // Create theme-specific color definition
        const colorDef: ColorDefinition = {
          colorId,
          description: data.description,
          defaultValue: themeDefault,
          dependsOn: resolvedThemeDeps,
          usedBy: [...data.usedBy], // usedBy is same across all themes
          transform: themeTransform,
          source: data.source,
          rawDefaults: data.rawDefaults,
        };

        themes[themeType].colors.set(colorId, colorDef);
      }
    }

    return {
      version,
      themes,
      fetchedAt: Date.now(),
    };
  }

  /**
   * Get the number of colors parsed.
   */
  getColorCount(): number {
    return this.colors.size;
  }

  /**
   * Get all color IDs.
   */
  getColorIds(): string[] {
    return Array.from(this.allColorIds);
  }
}
