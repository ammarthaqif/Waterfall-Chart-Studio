# Waterfall Chart Studio

Interactive waterfall chart builder with spreadsheet clipboard column mapping, custom HEX/RGB/CMYK categories, click-to-edit chart labels, reusable style templates, light/dark themes, high-DPI PNG export, and full JSON backup export/import.

All processing runs entirely in memory in your browser with zero browser storage (`localStorage`/`cookies`) used.

## Local Development

```bash
npm ci
npm run dev
```

## Production Build

```bash
npm run lint
npm run build
```

## Deploying to Vercel & GitHub Actions

- **Vercel**: Import this repository in Vercel — `vercel.json`, `.npmrc`, and `package-lock.json` are preconfigured for zero-setup Vite builds and SPA routing.
- **GitHub Actions**: `.github/workflows/ci.yml` automatically runs `npm ci`, `npm run lint`, and `npm run build` on every push and pull request.

---

Developed by Ammar Thaqif
