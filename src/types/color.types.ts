/**
 * VS Code Color Definition Types
 *
 * These types represent the parsed color definitions from VS Code's source code.
 * Colors are organized by theme type (dark, light, hcDark, hcLight).
 */

export type ThemeType = 'dark' | 'light' | 'hcDark' | 'hcLight';

/**
 * Represents a single color definition for a specific theme.
 * Each theme has its own ColorDefinition with theme-specific values.
 */
export interface ColorDefinition {
  /** The unique color identifier (e.g., 'editor.background') */
  colorId: string;

  /** Human-readable description of the color's purpose */
  description: string;

  /** The default value for this specific theme (hex, rgba, or color reference) */
  defaultValue: string;

  /** Array of color IDs this color depends on for THIS theme */
  dependsOn: string[];

  /** Array of color IDs that depend on this color (reverse dependencies) */
  usedBy: string[];

  /** Transform function applied to this color (e.g., 'transparent(0.5)', 'lighten(0.1)') */
  transform: string;

  /** Source file path where this color is defined */
  source: string;

  /** Raw defaults text from registerColor() second argument (for validation) */
  rawDefaults: string;
}

/**
 * Collection of all colors for a specific theme
 */
export interface ThemeData {
  /** The theme type */
  theme: ThemeType;

  /** Map of colorId to ColorDefinition */
  colors: Map<string, ColorDefinition>;
}

/**
 * Complete color data for a specific VS Code version
 */
export interface VersionData {
  /** VS Code version tag (e.g., '1.85.0') */
  version: string;

  /** Color definitions for each theme type */
  themes: Record<ThemeType, ThemeData>;

  /** Timestamp when this data was fetched/parsed */
  fetchedAt: number;
}

/**
 * Internal parser type - intermediate representation before theme separation
 * This matches the structure used by the original Node.js parser.
 */
export interface ParsedColorData {
  /** Variable name in source code (e.g., 'editorBackground') */
  varName: string;

  /** Human-readable description */
  description: string;

  /** Default values for all themes */
  defaults: Record<ThemeType, string>;

  /** Array of transform functions used */
  transforms: string[];

  /** Additional notes about the color (e.g., 'Theme-specific transforms') */
  notes: string[];

  /** Raw dependencies (variable names or color IDs) */
  dependencies: string[];

  /** Colors that use this color (populated after dependency resolution) */
  usedBy: string[];

  /** Source file path */
  source: string;

  /** Raw defaults text from registerColor() second argument */
  rawDefaults: string;
}

/**
 * Result of parsing registerColor() arguments
 */
export interface ParsedArgs {
  /** The color ID (first argument) */
  colorId: string;

  /** Raw defaults object/value (second argument) */
  defaultsRaw: string;

  /** Description string (third argument) */
  description: string;
}

/**
 * Result of parsing defaults (theme values and transforms)
 */
export interface ParsedDefaults {
  /** Default values for each theme */
  defaults: Record<ThemeType, string>;

  /** Array of transform functions found */
  transforms: string[];

  /** Additional notes about theme-specific variations */
  notes: string[];
}
