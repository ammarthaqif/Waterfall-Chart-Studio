# Waterfall Chart Studio

An interactive, privacy-first waterfall chart builder designed for financial bridges, ARR movements, variance walks, and executive presentations. Paste tabular data directly from Excel or Google Sheets, map columns interactively, customize categories with HEX/RGB/CMYK colors, edit chart labels directly on the canvas, and export crisp high-DPI PNGs or full JSON backups.

> **Zero Browser Storage**: Waterfall Chart Studio runs entirely in memory. Nothing is saved to `localStorage`, `sessionStorage`, `IndexedDB`, or cookies. Use **Export Backup** and **Import Backup** (`.json`) whenever you want to save or resume your work.

---

## Key Features

- **Clipboard Import & Column Mapping**
  - Press `Ctrl+V` / `Cmd+V` anywhere on the canvas or click **Data Input (Paste)**.
  - Automatically detects Tab (TSV), Comma (CSV), Semicolon (`;`), and Pipe (`|`) Markdown tables.
  - Interactive column mapper lets you explicitly assign **Bar Label (X-Axis)**, **Numeric Value**, **Category / Color Group**, **Row Type (Total / Delta)**, or **Ignore Column**.
  - Parses currency symbols (`$`, `€`, `£`), thousands separators, percentages, and accounting negatives like `($1,250.00)`.
- **Chart-First Workspace & Collapsible Data Rows Ribbon**
  - The waterfall chart occupies the main display by default.
  - Expand the **Data Rows** edge ribbon (or click **Data Rows** in the toolbar / click any bar) to add, edit, delete, reorder rows **Up / Down**, or toggle **Total** and **Auto** running totals.
- **Custom Categories & HEX / RGB / CMYK Color Coding**
  - Define unlimited custom categories in **Settings → Categories & Colors**.
  - Enter color codes in **HEX** (`#0D9488`), **RGB** (`13, 148, 136`), or **CMYK** (`91%, 0%, 8%, 42%`), or pick from swatches and native color pickers.
  - Set each category as a **Floating Delta** or **Anchored Total** and control legend visibility.
- **Click-to-Edit Chart Labels & Typography**
  - Click directly on the chart **Title**, **Subtitle**, **X-Axis Label**, or **Y-Axis Label** to update their text and font sizes in a popup modal.
  - Customize font family (`Plus Jakarta Sans`, `DM Sans`, `JetBrains Mono`, `Source Serif 4`), individual font sizes, number prefixes/suffixes, decimal precision, compact notation, label rotation (`0°`, `-30°`, `-45°`), gridlines, connector bridges, and legend placement in **Settings → Style & Typography**.
- **Reusable Templates & Complete JSON Backup**
  - Save and apply styling templates in **Settings → Templates** during your session.
  - Export and import a complete `.json` workspace backup (data rows, custom categories, styling configuration, and templates) for future editing.
- **High-DPI PNG Export & Dark Mode**
  - Switch seamlessly between **Light** and **Dark** app themes, and choose **Sync with App**, **Light Paper**, **Dark Slate**, or **Transparent PNG** for chart exports.
  - Export or copy `1x`, `2x` (`2160 × 1280`), or `3x` (`3240 × 1920`) PNG images.

---

## User Guide

1. **Import Data**: Copy a table from Excel or Google Sheets and press `Ctrl+V` / `Cmd+V` (or click **Data Input (Paste)**). Map each column to its role and click **Apply & Generate Chart**.
2. **Adjust Sequence & Totals**: Open the **Data Rows** ribbon on the left edge of the chart to move rows up/down, adjust values, or add an **Auto Total** bar.
3. **Edit Labels on the Chart**: Click the chart title, subtitle, or X/Y axis labels directly on the chart to change wording and font sizes.
4. **Customize Categories & Style**: Click **Settings** to define categories (using HEX, RGB, or CMYK), adjust typography/formatting, or save/apply a template.
5. **Export PNG or Save Backup**: Click **Export PNG** (or **Copy PNG**) for presentation-ready graphics, and click **Export Backup** to download a `.json` file you can reload later via **Import Backup**.
6. **In-App Help**: Click **User Guide** in the workspace toolbar anytime for a quick reference inside the app.

---

## Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons**: `lucide-react`
- **Charts & Export**: Custom SVG waterfall engine + offscreen HTML5 Canvas high-DPI PNG rasterizer

---

## Project Structure

```text
├── .github/
│   └── workflows/
│       └── ci.yml                  # GitHub Actions CI (npm ci, lint, build)
├── .npmrc                          # Ensures clean npm installs (legacy-peer-deps=true)
├── index.html                      # Entry HTML, SEO & OpenGraph metadata, Schema.org JSON-LD
├── package.json                    # Scripts & dependencies (waterfall-chart-studio)
├── package-lock.json               # Registry-resolved lockfile for deterministic CI/CD
├── vercel.json                     # Vercel Vite config & SPA routing rewrites
├── vite.config.ts                  # Vite configuration (base: '/')
└── src/
    ├── App.tsx                     # Main workspace state, keyboard shortcuts & modals
    ├── main.tsx                    # React root wrapped in ErrorBoundary
    ├── index.css                   # Tailwind v4 & dark custom-variant setup
    ├── types/
    │   └── chart.ts                # Core TypeScript models
    ├── data/
    │   └── presets.ts              # Sample datasets, default categories & starter templates
    ├── utils/
    │   ├── backupUtils.ts          # Complete JSON backup export & validation parser
    │   ├── clipboardParser.ts      # Delimiter detection, CSV/TSV parsing & column heuristics
    │   ├── colorUtils.ts           # HEX, RGB, and CMYK parsing & conversion
    │   ├── exportPng.ts            # High-DPI SVG-to-Canvas PNG export & clipboard copy
    │   └── waterfallMath.ts        # Floating bar coordinates, nice axis scale & KPI summary
    └── components/
        ├── CategoryColorInput.tsx  # HEX / RGB / CMYK category color input
        ├── ClipboardModal.tsx      # Clipboard paste & column mapping dialog
        ├── ErrorBoundary.tsx       # Production fallback error boundary
        ├── LabelEditModal.tsx      # Click-to-edit title, subtitle & axis label popup
        ├── RowsDrawer.tsx          # Collapsible Data Rows ribbon & sequence editor
        ├── SettingsModal.tsx       # Unified Categories, Style & Templates popup
        ├── TopBar.tsx              # Header with theme toggle & Export PNG
        ├── UserGuideModal.tsx      # In-app interactive user guide
        └── WaterfallChart.tsx      # Interactive SVG waterfall chart renderer
```

---

## Local Development

### Prerequisites

- Node.js `>= 20` (recommended `22.x`)
- npm `>= 10`

### Setup & Commands

```bash
# 1. Install dependencies using the committed lockfile
npm ci

# 2. Start the development server on http://localhost:3000
npm run dev

# 3. Run TypeScript typechecking
npm run lint

# 4. Build production bundle into dist/
npm run build

# 5. Preview the production build locally
npm run preview
```

---

## Deployment

### Vercel (Zero-Configuration)

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com).
3. Vercel automatically reads `vercel.json` (`installCommand: "npm install"`, `buildCommand: "npm run build"`, `outputDirectory: "dist"`, and SPA rewrites) plus `.npmrc` and `package-lock.json`.
4. No environment variables or secrets are required.

### GitHub Actions CI

`.github/workflows/ci.yml` runs automatically on every push and pull request to `main` / `master`:

1. Checks out the repository and sets up Node.js 22 with npm caching.
2. Runs `npm ci`.
3. Runs `npm run lint` (`tsc --noEmit`).
4. Runs `npm run build` (`vite build`) and uploads the `dist/` artifact.

---

## Complete Backup Format

Files exported via **Export Backup** use a versioned JSON format:

```json
{
  "app": "waterfall-chart-studio",
  "version": 1,
  "exportedAt": "2026-12-14T10:00:00.000Z",
  "rows": [],
  "categories": [],
  "config": {},
  "customTemplates": []
}
```

Use **Import Backup** to restore any exported `.json` file directly into memory.

---

## Author

**Developed by Ammar Thaqif**
