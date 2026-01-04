# VS Code Color Explorer

## Project Overview
React web app to visualize VS Code theme color dependencies across versions. Fetches color definitions from Microsoft's GitHub repo, parses them, and provides searchable tables with version comparison.

## Implementation Plan
See `docs/implementation-plan.md` for detailed implementation plan.

## Completed Features
- ✅ **Parser** (feature/parser): Browser-compatible color parser with theme separation
  - 71 passing tests (parserUtils, validationUtils, formatters, extractors, integration)
  - Handles transforms, dependencies, nested parentheses
  - Theme-separated output (4 Maps: dark, light, hcDark, hcLight)
  - Files: 15 modules, 1,152 lines of code
  - Test comparison validated against original Node.js parser (829 colors from 63 files)

- ✅ **GitHub API Integration** (feature/github-api): Complete data fetching and caching system
  - 52 passing tests (githubService, storageService, colorDataService)
  - 123 total tests passing (71 parser + 52 services)
  - Three-layer architecture: GitHub API → Storage → Orchestration
  - Files: 7 service modules + 3 test files, ~2,600 lines of code
  - Features:
    - GitHubService: Fetch releases, tags, and files from Microsoft/vscode repo
    - StorageService: IndexedDB caching with quota management
    - ColorDataService: Cache-first orchestration with progress tracking
    - Rate limiting: Exponential backoff, header parsing, warning thresholds
    - Batch fetching: 10 files concurrently with 500ms delay between batches
    - Error handling: Network errors, rate limits, quota exceeded, partial failures
  - API: loadVersionColorData(), getAvailableVersions(), cache management
  - Minimal file list: 18 core VS Code color files (expandable to ~63)

- ✅ **Table View** (feature/table-view): Searchable, sortable color table with dark mode UI
  - 100 total tests passing (71 parser + 19 parser edge cases + 10 hooks)
  - Files: 30+ components, hooks, utilities, and test files
  - Features:
    - Dark mode UI with full-width responsive layout
    - Version selector with loading states
    - Theme tabs (Dark, Light, HC Dark, HC Light)
    - Debounced search filtering (300ms) by color ID and description
    - Sortable columns: Color ID, Description, Transform, Source, Used By Count
    - 8 data columns: ID, Description, Default Value, Dependencies, Used By, Count, Transform, Source, Raw Text
    - Enhanced table cells:
      - ColorIdCell: ID with copy-to-clipboard button
      - ColorSwatchCell: Visual color preview for hex/rgba values, placeholder for references
      - CopyButton: Reusable copy button with 2-second feedback
    - Sticky column headers with scrollable table container
    - Full dependency/usage display (no truncation)
    - Raw text validation column (600px) showing full registerColor() call
  - Parser improvements:
    - Fixed escaped quote handling in localize() descriptions
    - Fixed method-style transform detection (e.g., `.transparent(0.2)`)
    - Fixed transform parameter extraction for both function and method styles
    - Fixed Color method/literal filtering (fromHex, white, black, etc.)
  - Custom hooks: useColorData, useSearch, useSort, useDebounce, useCopyToClipboard
  - Test environment: Vitest with happy-dom, @testing-library/react

## Active Work
- [ ] Comparison view (feature/comparison)

## Tech Stack
- React 19.2.0 + TypeScript 5.9.3
- Vite 7.2.4 (build tool with HMR)
- Tailwind CSS v4 (requires @tailwindcss/postcss)
- Vitest 4.0.16 (unit testing)

## Architecture Notes

### Parser Design
- **Input**: Raw file content strings (not filesystem reads - browser compatible)
- **Output**: TypeScript objects with theme-separated data (not CSV)
- **No Node.js APIs**: Removed fs, path, process dependencies
- **Type Safety**: Full TypeScript with strict mode

### Data Structure
Theme-separated architecture where each theme (dark, light, hcDark, hcLight) has separate Maps:

```typescript
interface ColorDefinition {
  colorId: string;
  description: string;
  defaultValue: string;      // Single value for THIS theme
  dependsOn: string[];       // Dependencies for THIS theme (can differ per theme!)
  usedBy: string[];
  transform: string;
  source: string;
  rawDefaults: string;       // Full registerColor() call text for validation
}

interface ThemeData {
  theme: ThemeType;
  colors: Map<string, ColorDefinition>;
}

interface VersionData {
  version: string;
  themes: Record<ThemeType, ThemeData>;
  fetchedAt: number;
}
```

**Why separate by theme?** Each theme can have different dependencies and transforms:
- Dark theme: `transparent(editorBackground, 0.5)` → depends on `editorBackground`
- Light theme: `transparent(panelBackground, 0.5)` → depends on `panelBackground`

### Parser Modules
```
src/
├── types/color.types.ts           # Core type definitions
├── parser/
│   ├── ColorParser.ts             # Main parser class
│   ├── extractors/                # Parse registerColor arguments, defaults, dependencies
│   ├── formatters/                # Format values, extract transforms
│   └── utils/                     # Balanced parens, validation helpers
└── services/colorParserService.ts # High-level API
```

## Development

### Run Dev Server
```bash
npm run dev          # http://localhost:5173
```

### Run Tests
```bash
npm test             # Watch mode
npm run test:run     # Single run
npm run test:ui      # UI mode
```

### Git Workflow
- `main`: Stable releases only
- Feature branches: `feature/parser`, `feature/github-api`, `feature/table-view`, `feature/comparison`
- Merge strategy: merge to main after each feature is completed, no fast-forward
- Commit style: follow Conventional Commit, prepend with commit category such as feat or fix, followed by module in parentheses, double quote, then the commit message.

## Key Implementation Details

### Parser Edge Cases Handled
1. Escaped quotes in localize() descriptions: `localize('key', "text with \"quotes\"")`
2. Method-style transforms: `.transparent(0.2)` vs function-style `transparent(x, 0.2)`
3. Transform parameter extraction: Both `transparent(x, 0.5)` and `.transparent(0.5)` → extracts `0.5`
4. Color method/literal filtering: Filters out `fromHex`, `white`, `black`, etc. from dependencies
5. Nested transforms: `transparent(lighten(base, 0.1), 0.5)` → extracts outer parameter `0.5`
6. Null defaults: `registerColor('id', null, 'desc')`
7. Theme-specific dependencies: Dark uses colorA, light uses colorB
8. Variable resolution: `editorBackground` → `editor.background`
9. Self-references filtered out
10. Partial IDs ignored when full IDs exist

## Next Steps
**Comparison View** (feature/comparison): Version diff view to compare color definitions across VS Code versions
