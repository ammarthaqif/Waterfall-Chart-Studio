import { CategoryDefinition, ChartConfig, ChartTemplate, WaterfallRow } from '../types/chart';

export const DEFAULT_CATEGORIES: CategoryDefinition[] = [
  {
    id: 'cat-total',
    name: 'Baseline / Total',
    color: '#1E293B',
    behavior: 'total',
    showInLegend: true,
  },
  {
    id: 'cat-positive',
    name: 'Increase',
    color: '#0D9488',
    behavior: 'delta',
    showInLegend: true,
  },
  {
    id: 'cat-negative',
    name: 'Decrease',
    color: '#E11D48',
    behavior: 'delta',
    showInLegend: true,
  },
  {
    id: 'cat-oneoff',
    name: 'One-Time / FX',
    color: '#D97706',
    behavior: 'delta',
    showInLegend: true,
  },
];

export const DEFAULT_CONFIG: ChartConfig = {
  title: 'FY26 Operating Profit Bridge',
  subtitle: 'Quarterly variance from Q3 baseline to Q4 net operating income',
  xAxisLabel: 'Variance Driver',
  yAxisLabel: 'Amount ($ Thousands)',
  titleFontSize: 22,
  subtitleFontSize: 13,
  axisLabelFontSize: 13,
  tickFontSize: 12,
  dataLabelFontSize: 12,
  legendFontSize: 12,
  fontFamily: 'Plus Jakarta Sans',
  valuePrefix: '$',
  valueSuffix: 'k',
  decimalPlaces: 0,
  compactNumbers: false,
  showPlusSign: true,
  showGridlines: true,
  showConnectorLines: true,
  showDataLabels: true,
  showZeroLine: true,
  showLegend: true,
  legendPosition: 'top',
  barRadius: 4,
  barWidthRatio: 0.62,
  xAxisLabelRotation: 0,
  surfaceTheme: 'sync',
  positiveCategoryId: 'cat-positive',
  negativeCategoryId: 'cat-negative',
  totalCategoryId: 'cat-total',
};

export const SAMPLE_DATASETS: Array<{
  id: string;
  name: string;
  description: string;
  rows: WaterfallRow[];
  title: string;
  subtitle: string;
  xAxisLabel: string;
  yAxisLabel: string;
  valuePrefix: string;
  valueSuffix: string;
}> = [
  {
    id: 'operating-bridge',
    name: 'Operating Profit Bridge',
    description: 'Corporate P&L bridge with revenue growth, COGS, OpEx, and FX adjustment',
    title: 'FY26 Operating Profit Bridge',
    subtitle: 'Quarterly variance from Q3 baseline to Q4 net operating income',
    xAxisLabel: 'Variance Driver',
    yAxisLabel: 'Amount ($ Thousands)',
    valuePrefix: '$',
    valueSuffix: 'k',
    rows: [
      { id: 'r1', label: 'Q3 Baseline', value: 420, categoryId: 'cat-total', isTotal: true },
      { id: 'r2', label: 'Enterprise Sales', value: 185, categoryId: 'auto', isTotal: false },
      { id: 'r3', label: 'Renewals', value: 92, categoryId: 'auto', isTotal: false },
      { id: 'r4', label: 'Cloud Infra', value: -64, categoryId: 'auto', isTotal: false },
      { id: 'r5', label: 'Marketing', value: -48, categoryId: 'auto', isTotal: false },
      { id: 'r6', label: 'FX Adjustment', value: -27, categoryId: 'cat-oneoff', isTotal: false },
      { id: 'r7', label: 'Q4 Net Profit', value: 0, categoryId: 'cat-total', isTotal: true, isAutoComputed: true },
    ],
  },
  {
    id: 'saas-arr',
    name: 'SaaS ARR Movement',
    description: 'Net recurring revenue bridge showing New ARR, Expansion, Contraction, and Churn',
    title: 'Q4 Net ARR Waterfall',
    subtitle: 'Annual recurring revenue movement across customer cohorts',
    xAxisLabel: 'Cohort Driver',
    yAxisLabel: 'ARR ($ Millions)',
    valuePrefix: '$',
    valueSuffix: 'M',
    rows: [
      { id: 's1', label: 'Beginning ARR', value: 24.5, categoryId: 'cat-total', isTotal: true },
      { id: 's2', label: 'New Logos', value: 4.8, categoryId: 'auto', isTotal: false },
      { id: 's3', label: 'Expansion', value: 3.1, categoryId: 'auto', isTotal: false },
      { id: 's4', label: 'Contraction', value: -1.4, categoryId: 'auto', isTotal: false },
      { id: 's5', label: 'Logo Churn', value: -1.9, categoryId: 'auto', isTotal: false },
      { id: 's6', label: 'Ending ARR', value: 0, categoryId: 'cat-total', isTotal: true, isAutoComputed: true },
    ],
  },
  {
    id: 'cash-flow',
    name: 'Monthly Cash Flow',
    description: 'Opening cash through operating inflows, payroll, capex, and closing balance',
    title: 'November Cash Balance Walk',
    subtitle: 'Treasury cash position bridge from opening to closing balance',
    xAxisLabel: 'Cash Line Item',
    yAxisLabel: 'Cash ($ Thousands)',
    valuePrefix: '$',
    valueSuffix: 'k',
    rows: [
      { id: 'c1', label: 'Opening Cash', value: 310, categoryId: 'cat-total', isTotal: true },
      { id: 'c2', label: 'Client Receipts', value: 245, categoryId: 'auto', isTotal: false },
      { id: 'c3', label: 'Payroll', value: -165, categoryId: 'auto', isTotal: false },
      { id: 'c4', label: 'Equipment', value: -82, categoryId: 'cat-oneoff', isTotal: false },
      { id: 'c5', label: 'Tax Refund', value: 34, categoryId: 'cat-oneoff', isTotal: false },
      { id: 'c6', label: 'Closing Cash', value: 0, categoryId: 'cat-total', isTotal: true, isAutoComputed: true },
    ],
  },
];

export const BUILTIN_TEMPLATES: ChartTemplate[] = [
  {
    id: 'tpl-corporate-teal',
    name: 'Corporate Teal & Slate',
    description: 'Balanced executive palette with crisp teal gains, rose reductions, and slate totals.',
    createdAt: '2026-01-15T10:00:00.000Z',
    isBuiltIn: true,
    categories: DEFAULT_CATEGORIES,
    config: DEFAULT_CONFIG,
  },
  {
    id: 'tpl-boardroom-blue',
    name: 'Boardroom Cobalt',
    description: 'Classic consulting-grade deck styling with cobalt blues, amber deltas, and clean serif title.',
    createdAt: '2026-01-15T10:00:00.000Z',
    isBuiltIn: true,
    categories: [
      { id: 'cat-total', name: 'Baseline / Total', color: '#0F172A', behavior: 'total', showInLegend: true },
      { id: 'cat-positive', name: 'Positive Impact', color: '#2563EB', behavior: 'delta', showInLegend: true },
      { id: 'cat-negative', name: 'Negative Impact', color: '#DC2626', behavior: 'delta', showInLegend: true },
      { id: 'cat-oneoff', name: 'Strategic / One-Off', color: '#D97706', behavior: 'delta', showInLegend: true },
    ],
    config: {
      ...DEFAULT_CONFIG,
      fontFamily: 'Source Serif 4',
      titleFontSize: 24,
      barRadius: 2,
      barWidthRatio: 0.56,
      surfaceTheme: 'light',
    },
  },
  {
    id: 'tpl-midnight-telemetry',
    name: 'Midnight Presentation',
    description: 'High-contrast dark canvas export template with emerald, coral, and monospace numbers.',
    createdAt: '2026-01-15T10:00:00.000Z',
    isBuiltIn: true,
    categories: [
      { id: 'cat-total', name: 'Baseline / Total', color: '#64748B', behavior: 'total', showInLegend: true },
      { id: 'cat-positive', name: 'Expansion', color: '#10B981', behavior: 'delta', showInLegend: true },
      { id: 'cat-negative', name: 'Reduction', color: '#F43F5E', behavior: 'delta', showInLegend: true },
      { id: 'cat-oneoff', name: 'Adjustment', color: '#F59E0B', behavior: 'delta', showInLegend: true },
    ],
    config: {
      ...DEFAULT_CONFIG,
      fontFamily: 'JetBrains Mono',
      titleFontSize: 20,
      tickFontSize: 11,
      dataLabelFontSize: 11,
      surfaceTheme: 'dark',
      barRadius: 5,
    },
  },
];

export const COLOR_SWATCHES = [
  '#0F172A',
  '#334155',
  '#2563EB',
  '#0284C7',
  '#0D9488',
  '#16A34A',
  '#D97706',
  '#EA580C',
  '#E11D48',
  '#9333EA',
  '#4F46E5',
  '#64748B',
];
