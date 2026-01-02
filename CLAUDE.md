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

## Active Work
- [ ] GitHub API integration (feature/github-api)
- [ ] Table view (feature/table-view)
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
- Rebase strategy: Feature branches rebase to main's latest before merging

## Key Implementation Details

### Edge Cases Handled
1. Escaped quotes in descriptions: `'Editor\'s background'`
2. Nested transforms: `transparent(lighten(base, 0.1), 0.5)` → extracts outer parameter `0.5`
3. Null defaults: `registerColor('id', null, 'desc')`
4. Theme-specific dependencies: Dark uses colorA, light uses colorB
5. Variable resolution: `editorBackground` → `editor.background`
6. Self-references filtered out
7. Partial IDs ignored when full IDs exist

### Bug Fixes
- formatValue: Added second `.trim()` after comma removal
- extractTransform: Fixed nested transform parameter extraction using `/,\s*([\d.]+)\s*\)$/` (anchored to end)

## Next Steps
Choose next feature to implement:
1. **GitHub API** (feature/github-api): Fetch VS Code releases and color files
2. **Table View** (feature/table-view): Searchable/sortable color table with theme tabs
3. **Comparison** (feature/comparison): Version diff view
