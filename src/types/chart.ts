export type CategoryBehavior = 'delta' | 'total';

export interface CategoryDefinition {
  id: string;
  name: string;
  color: string;
  behavior: CategoryBehavior;
  showInLegend: boolean;
}

export interface WaterfallRow {
  id: string;
  label: string;
  value: number;
  categoryId: string; // 'auto' resolves to positive/negative default categories, or explicit category id
  isTotal: boolean;
  isAutoComputed?: boolean; // when true and isTotal is true, value is computed from running total
}

export type ChartFontFamily = 'Plus Jakarta Sans' | 'DM Sans' | 'JetBrains Mono' | 'Source Serif 4';

export type ChartSurfaceTheme = 'sync' | 'light' | 'dark' | 'transparent';

export interface ChartConfig {
  title: string;
  subtitle: string;
  xAxisLabel: string;
  yAxisLabel: string;
  // Individual font size controls (px)
  titleFontSize: number;
  subtitleFontSize: number;
  axisLabelFontSize: number;
  tickFontSize: number;
  dataLabelFontSize: number;
  legendFontSize: number;
  fontFamily: ChartFontFamily;
  // Number formatting
  valuePrefix: string;
  valueSuffix: string;
  decimalPlaces: number;
  compactNumbers: boolean;
  showPlusSign: boolean;
  // Visual toggles
  showGridlines: boolean;
  showConnectorLines: boolean;
  showDataLabels: boolean;
  showZeroLine: boolean;
  showLegend: boolean;
  legendPosition: 'top' | 'bottom';
  barRadius: number;
  barWidthRatio: number; // 0.35 to 0.85
  xAxisLabelRotation: 0 | -30 | -45;
  surfaceTheme: ChartSurfaceTheme;
  // Default auto-sign category IDs
  positiveCategoryId: string;
  negativeCategoryId: string;
  totalCategoryId: string;
}

export interface ChartTemplate {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  isBuiltIn?: boolean;
  categories: CategoryDefinition[];
  config: ChartConfig;
}

export type ColumnRole = 'label' | 'value' | 'category' | 'rowType' | 'ignore';

export type DelimiterType = 'auto' | 'tab' | 'comma' | 'semicolon' | 'pipe';

export interface ParsedClipboardData {
  rawText: string;
  detectedDelimiter: Exclude<DelimiterType, 'auto'>;
  rows: string[][];
  hasHeaderRow: boolean;
}

export interface ComputedWaterfallBar {
  id: string;
  index: number;
  label: string;
  rawValue: number;
  displayValue: number;
  startValue: number;
  endValue: number;
  runningTotalAfter: number;
  isTotal: boolean;
  isAutoComputed: boolean;
  category: CategoryDefinition;
  formattedValue: string;
  formattedRunningTotal: string;
  percentOfStart: number | null;
}

export interface WaterfallSummary {
  startingValue: number;
  totalAdditions: number;
  totalReductions: number;
  endingValue: number;
  netChange: number;
  barCount: number;
}
