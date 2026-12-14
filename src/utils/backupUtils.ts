import {
  CategoryDefinition,
  ChartConfig,
  ChartTemplate,
  WaterfallRow,
} from '../types/chart';
import { DEFAULT_CATEGORIES, DEFAULT_CONFIG } from '../data/presets';

export interface CompleteWorkspaceBackup {
  app: 'waterfall-chart-studio' | 'cascade-studio';
  version: 1;
  exportedAt: string;
  rows: WaterfallRow[];
  categories: CategoryDefinition[];
  config: ChartConfig;
  customTemplates: ChartTemplate[];
}

export function downloadCompleteBackup(payload: {
  rows: WaterfallRow[];
  categories: CategoryDefinition[];
  config: ChartConfig;
  customTemplates: ChartTemplate[];
}): void {
  const backup: CompleteWorkspaceBackup = {
    app: 'waterfall-chart-studio',
    version: 1,
    exportedAt: new Date().toISOString(),
    rows: payload.rows,
    categories: payload.categories,
    config: payload.config,
    customTemplates: payload.customTemplates,
  };

  const json = JSON.stringify(backup, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const safeTitle = (payload.config.title || 'waterfall')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${safeTitle || 'waterfall-chart-studio'}-backup-${dateStamp}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function parseCompleteBackup(rawJson: string): {
  rows: WaterfallRow[];
  categories: CategoryDefinition[];
  config: ChartConfig;
  customTemplates: ChartTemplate[];
} {
  const parsed = JSON.parse(rawJson) as Partial<CompleteWorkspaceBackup>;

  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.rows)) {
    throw new Error('Invalid backup file: missing waterfall rows data.');
  }

  const sanitizedRows: WaterfallRow[] = parsed.rows.map((r, idx) => ({
    id: typeof r.id === 'string' && r.id ? r.id : `row-restored-${Date.now()}-${idx}`,
    label: typeof r.label === 'string' ? r.label : `Item ${idx + 1}`,
    value: typeof r.value === 'number' && Number.isFinite(r.value) ? r.value : 0,
    categoryId: typeof r.categoryId === 'string' ? r.categoryId : 'auto',
    isTotal: Boolean(r.isTotal),
    isAutoComputed: Boolean(r.isAutoComputed),
  }));

  const sanitizedCategories: CategoryDefinition[] =
    Array.isArray(parsed.categories) && parsed.categories.length > 0
      ? parsed.categories.map((c, idx) => ({
          id: typeof c.id === 'string' && c.id ? c.id : `cat-restored-${idx}`,
          name: typeof c.name === 'string' ? c.name : `Category ${idx + 1}`,
          color: typeof c.color === 'string' ? c.color : '#2563EB',
          behavior: c.behavior === 'total' ? 'total' : 'delta',
          showInLegend: c.showInLegend !== false,
        }))
      : DEFAULT_CATEGORIES;

  const sanitizedConfig: ChartConfig = {
    ...DEFAULT_CONFIG,
    ...(parsed.config && typeof parsed.config === 'object' ? parsed.config : {}),
  };

  const sanitizedTemplates: ChartTemplate[] = Array.isArray(parsed.customTemplates)
    ? parsed.customTemplates.filter(
        (t) => t && typeof t.name === 'string' && t.config && Array.isArray(t.categories)
      )
    : [];

  return {
    rows: sanitizedRows,
    categories: sanitizedCategories,
    config: sanitizedConfig,
    customTemplates: sanitizedTemplates,
  };
}
