import {
  CategoryDefinition,
  ChartConfig,
  ComputedWaterfallBar,
  WaterfallRow,
  WaterfallSummary,
} from '../types/chart';

export function formatChartNumber(
  val: number,
  config: Pick<ChartConfig, 'valuePrefix' | 'valueSuffix' | 'decimalPlaces' | 'compactNumbers' | 'showPlusSign'>,
  options?: { forceSign?: boolean }
): string {
  const absVal = Math.abs(val);
  const sign = val < 0 ? '-' : options?.forceSign && val > 0 ? '+' : '';

  let formattedCore: string;
  if (config.compactNumbers && absVal >= 1000) {
    formattedCore = new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: Math.max(1, config.decimalPlaces),
    }).format(absVal);
  } else {
    formattedCore = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: config.decimalPlaces,
      maximumFractionDigits: config.decimalPlaces,
    }).format(absVal);
  }

  return `${sign}${config.valuePrefix}${formattedCore}${config.valueSuffix}`;
}

export function resolveCategoryForRow(
  row: WaterfallRow,
  categories: CategoryDefinition[],
  config: ChartConfig
): CategoryDefinition {
  const fallbackCategory: CategoryDefinition = {
    id: 'fallback',
    name: 'Delta',
    color: '#2563EB',
    behavior: 'delta',
    showInLegend: true,
  };

  if (row.categoryId !== 'auto') {
    const explicit = categories.find((c) => c.id === row.categoryId);
    if (explicit) return explicit;
  }

  if (row.isTotal) {
    return (
      categories.find((c) => c.id === config.totalCategoryId) ||
      categories.find((c) => c.behavior === 'total') ||
      fallbackCategory
    );
  }

  if (row.value >= 0) {
    return (
      categories.find((c) => c.id === config.positiveCategoryId) ||
      categories[0] ||
      fallbackCategory
    );
  }

  return (
    categories.find((c) => c.id === config.negativeCategoryId) ||
    categories[1] ||
    fallbackCategory
  );
}

export function computeWaterfallBars(
  rows: WaterfallRow[],
  categories: CategoryDefinition[],
  config: ChartConfig
): { bars: ComputedWaterfallBar[]; summary: WaterfallSummary } {
  let runningTotal = 0;
  let startingValue = 0;
  let totalAdditions = 0;
  let totalReductions = 0;

  const bars: ComputedWaterfallBar[] = [];

  rows.forEach((row, index) => {
    const category = resolveCategoryForRow(row, categories, config);
    const isTotalBar = row.isTotal || category.behavior === 'total';

    let startValue: number;
    let endValue: number;
    let displayValue: number;

    if (isTotalBar) {
      if (row.isAutoComputed) {
        displayValue = runningTotal;
        startValue = 0;
        endValue = runningTotal;
      } else {
        displayValue = row.value;
        startValue = 0;
        endValue = row.value;
        runningTotal = row.value;
      }

      if (index === 0) {
        startingValue = displayValue;
      }
    } else {
      displayValue = row.value;
      startValue = runningTotal;
      endValue = runningTotal + row.value;
      runningTotal = endValue;

      if (row.value >= 0) {
        totalAdditions += row.value;
      } else {
        totalReductions += Math.abs(row.value);
      }
    }

    const percentOfStart =
      startingValue !== 0 ? (displayValue / Math.abs(startingValue)) * 100 : null;

    bars.push({
      id: row.id,
      index,
      label: row.label || `Item ${index + 1}`,
      rawValue: row.value,
      displayValue,
      startValue,
      endValue,
      runningTotalAfter: runningTotal,
      isTotal: isTotalBar,
      isAutoComputed: Boolean(row.isAutoComputed),
      category,
      formattedValue: formatChartNumber(displayValue, config, {
        forceSign: !isTotalBar && config.showPlusSign,
      }),
      formattedRunningTotal: formatChartNumber(runningTotal, config),
      percentOfStart,
    });
  });

  const endingValue = bars.length > 0 ? bars[bars.length - 1].runningTotalAfter : 0;
  if (bars.length > 0 && !bars[0].isTotal) {
    startingValue = 0;
  }

  return {
    bars,
    summary: {
      startingValue,
      totalAdditions,
      totalReductions,
      endingValue,
      netChange: endingValue - startingValue,
      barCount: bars.length,
    },
  };
}

export function computeNiceAxisScale(
  bars: ComputedWaterfallBar[],
  desiredTicks = 6
): { min: number; max: number; ticks: number[] } {
  if (bars.length === 0) {
    return { min: 0, max: 100, ticks: [0, 25, 50, 75, 100] };
  }

  let dataMin = 0;
  let dataMax = 0;

  for (const b of bars) {
    dataMin = Math.min(dataMin, b.startValue, b.endValue);
    dataMax = Math.max(dataMax, b.startValue, b.endValue);
  }

  if (dataMin === dataMax) {
    dataMax = dataMin === 0 ? 100 : dataMin + Math.abs(dataMin) * 0.2;
  }

  const range = dataMax - dataMin;
  // Add gentle headroom so data labels fit cleanly above/below bars
  const paddedMin = dataMin < 0 ? dataMin - range * 0.14 : 0;
  const paddedMax = dataMax > 0 ? dataMax + range * 0.14 : 0;

  const roughSpan = paddedMax - paddedMin || 100;
  const rawStep = roughSpan / Math.max(2, desiredTicks - 1);
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const normalized = rawStep / magnitude;

  let niceFraction: number;
  if (normalized <= 1) niceFraction = 1;
  else if (normalized <= 2) niceFraction = 2;
  else if (normalized <= 2.5) niceFraction = 2.5;
  else if (normalized <= 5) niceFraction = 5;
  else niceFraction = 10;

  const step = niceFraction * magnitude;
  const niceMin = Math.floor(paddedMin / step) * step;
  const niceMax = Math.ceil(paddedMax / step) * step;

  const ticks: number[] = [];
  // Guard against floating point drift
  const count = Math.round((niceMax - niceMin) / step);
  for (let i = 0; i <= count; i++) {
    const val = Number((niceMin + i * step).toFixed(10));
    ticks.push(val);
  }

  return { min: niceMin, max: niceMax, ticks };
}
