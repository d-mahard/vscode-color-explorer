# VS Code Color Dependencies Web App

## Overview
A standalone React web app that fetches VS Code color definitions from Microsoft's GitHub repo, parses them, and provides a searchable table with version comparison capabilities.

## Tech Stack
- **Frontend**: React + TypeScript
- **Styling**: Tailwind CSS (fast to build, good for tables)
- **Data fetching**: GitHub REST API (raw content)
- **Caching**: localStorage/IndexedDB for parsed results
- **Deployment**: GitHub Pages or Vercel

## Architecture

### 1. GitHub Integration
```
src/services/github.ts
```
- Fetch list of VS Code releases/tags via GitHub API
- Fetch color definition files from specific tags using raw.githubusercontent.com
- Files to fetch: ~63 TypeScript files containing `registerColor()`
- Handle rate limiting (60 req/hr unauthenticated, cache aggressively)

### 2. Parser Module
```
src/parser/colorParser.ts
```
- Port the existing Node.js parser to browser-compatible TypeScript
- Same logic: extract `registerColor()` calls, parse defaults, extract dependencies
- Returns structured data matching our CSV schema

### 3. Data Model

**Theme-separated approach**: Each theme type (dark, light, hcDark, hcLight) is a separate dataset.

```typescript
type ThemeType = 'dark' | 'light' | 'hcDark' | 'hcLight';

interface ColorDefinition {
  colorId: string;
  description: string;
  defaultValue: string;      // Single value for this theme
  dependsOn: string[];       // Dependencies for this theme
  usedBy: string[];
  transform: string;         // Transform used for this theme (if any)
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

### 4. UI Components

**App Layout:**
```
┌─────────────────────────────────────────────────┐
│  VS Code Color Dependencies Explorer            │
├─────────────────────────────────────────────────┤
│  Version: [v1.95.0 ▼]  [+ Compare with v1.94.0] │
├─────────────────────────────────────────────────┤
│  [ Dark | Light | HC Dark | HC Light ]  <- Tabs │
├─────────────────────────────────────────────────┤
│  Search: [_______________]  Filter: [All ▼]     │
├─────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────┐    │
│  │ Color Table (for selected theme)        │    │
│  │ Columns: color_id, default, depends_on, │    │
│  │          used_by, transform, source     │    │
│  └─────────────────────────────────────────┘    │
└─────────────────────────────────────────────────┘
```

**Components:**
- `VersionSelector` - Dropdown to pick VS Code version
- `ColorTable` - Sortable/filterable table with columns
- `ColorCompare` - Side-by-side diff of two versions
- `ColorDetail` - Expandable row showing full details
- `DependencyChip` - Clickable chip to navigate to dependent color

### 5. Features

**Table View:**
- Columns: color_id, description, dark, light, depends_on, used_by_count
- Sort by any column
- Filter by: source file, has dependencies, transform type
- Search across color ID and description
- Click color ID to see full details + dependency tree

**Version Comparison:**
- Select two versions to compare
- Show: added colors, removed colors, changed defaults
- Highlight differences in a diff-style view

### 6. Caching Strategy
- Cache parsed `VersionData` in IndexedDB (keyed by version tag)
- Cache TTL: indefinite (versions are immutable)
- On app load, show cached versions instantly, fetch new releases in background

## Project Structure
```
vscode-color-explorer/
├── src/
│   ├── components/
│   │   ├── VersionSelector.tsx
│   │   ├── ColorTable.tsx
│   │   ├── ColorCompare.tsx
│   │   ├── ColorDetail.tsx
│   │   └── SearchFilter.tsx
│   ├── services/
│   │   ├── github.ts          # GitHub API calls
│   │   └── cache.ts           # IndexedDB caching
│   ├── parser/
│   │   └── colorParser.ts     # Ported parser logic
│   ├── types/
│   │   └── index.ts           # TypeScript interfaces
│   ├── hooks/
│   │   ├── useVersions.ts     # Fetch available versions
│   │   └── useColorData.ts    # Fetch & parse color data
│   ├── App.tsx
│   └── main.tsx
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

## Implementation Steps

### Step 0: Create New Repo (Manual + Claude)

**What Claude will do:**
- Create project folder at `C:\Users\Dipta Mahardhika\Projects\vscode-color-explorer`
- Scaffold Vite + React + TypeScript project
- Add Tailwind CSS config
- Initialize git with initial commit on `main`

**What you do after:**
1. Create empty repo on GitHub (e.g., `your-username/vscode-color-explorer`)
2. Push the local repo:
   ```bash
   cd C:\Users\Dipta Mahardhika\Projects\vscode-color-explorer
   git remote add origin https://github.com/YOUR_USERNAME/vscode-color-explorer.git
   git push -u origin main
   ```

## Branching Strategy

Development happens on feature branches, not `main`:

| Branch | Purpose |
|--------|---------|
| `main` | Stable releases only (initial scaffold + merged features) |
| `feature/parser` | Port parser to browser TypeScript |
| `feature/github-api` | GitHub integration + caching |
| `feature/table-view` | Color table UI with theme tabs |
| `feature/comparison` | Version comparison view |

Each feature branch will have incremental commits, then merge to `main` when complete.

### Step 1: Local Development

**No Docker needed!** Vite provides instant hot-reload dev server:

```bash
cd vscode-color-explorer
npm install          # First time only
npm run dev          # Starts http://localhost:5173
```

Changes to code auto-refresh in browser. Very fast feedback loop.

### Step 2: Port parser ✅ COMPLETED
- Convert Node.js parser to browser TypeScript
- Separate output by theme type (dark, light, hcDark, hcLight)
- Add tests to verify parity with original

### Step 3: GitHub integration
- Implement release/tag fetching
- Implement file content fetching
- Add IndexedDB caching layer

### Step 4: Build table view
- Theme tabs (Dark | Light | HC Dark | HC Light)
- ColorTable with sorting/filtering
- Search functionality
- ColorDetail expansion

### Step 5: Build comparison view
- Version selector for comparison
- Diff algorithm for changes (within same theme)
- Visual diff display

### Step 6: Polish & deploy
- Loading states, error handling
- Mobile responsive
- Deploy to GitHub Pages
