import React, { useMemo, useState } from 'react';
import { Pencil } from 'lucide-react';
import { CategoryDefinition, ChartConfig, ComputedWaterfallBar } from '../types/chart';
import { computeNiceAxisScale, formatChartNumber } from '../utils/waterfallMath';
import { EditableChartLabelField } from './LabelEditModal';

interface WaterfallChartProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
  bars: ComputedWaterfallBar[];
  categories: CategoryDefinition[];
  config: ChartConfig;
  appDarkMode: boolean;
  selectedRowId: string | null;
  onSelectRow: (rowId: string) => void;
  onEditLabel?: (field: EditableChartLabelField) => void;
}

const CHART_WIDTH = 1080;
const CHART_HEIGHT = 640;

export const WaterfallChart: React.FC<WaterfallChartProps> = ({
  svgRef,
  bars,
  categories,
  config,
  appDarkMode,
  selectedRowId,
  onSelectRow,
  onEditLabel,
}) => {
  const [hoveredBar, setHoveredBar] = useState<{
    bar: ComputedWaterfallBar;
    xPct: number;
    yPct: number;
  } | null>(null);
  const [hoveredLabel, setHoveredLabel] = useState<EditableChartLabelField | null>(null);
  const [isChartHovered, setIsChartHovered] = useState(false);

  const isChartDark =
    config.surfaceTheme === 'dark' || (config.surfaceTheme === 'sync' && appDarkMode);
  const isTransparent = config.surfaceTheme === 'transparent';

  const palette = useMemo(() => {
    if (isTransparent) {
      return appDarkMode
        ? {
            bg: 'transparent',
            title: '#F8FAFC',
            subtitle: '#94A3B8',
            axisText: '#CBD5E1',
            tickText: '#94A3B8',
            grid: 'rgba(148, 163, 184, 0.16)',
            zeroLine: 'rgba(226, 232, 240, 0.45)',
            connector: 'rgba(148, 163, 184, 0.45)',
            dataLabel: '#E2E8F0',
            legendText: '#CBD5E1',
          }
        : {
            bg: 'transparent',
            title: '#0F172A',
            subtitle: '#64748B',
            axisText: '#334155',
            tickText: '#64748B',
            grid: 'rgba(15, 23, 42, 0.08)',
            zeroLine: 'rgba(15, 23, 42, 0.35)',
            connector: 'rgba(100, 116, 139, 0.5)',
            dataLabel: '#0F172A',
            legendText: '#334155',
          };
    }

    if (isChartDark) {
      return {
        bg: '#0F172A',
        title: '#F8FAFC',
        subtitle: '#94A3B8',
        axisText: '#CBD5E1',
        tickText: '#94A3B8',
        grid: '#1E293B',
        zeroLine: '#475569',
        connector: '#475569',
        dataLabel: '#F1F5F9',
        legendText: '#CBD5E1',
      };
    }

    return {
      bg: '#FFFFFF',
      title: '#0F172A',
      subtitle: '#64748B',
      axisText: '#334155',
      tickText: '#64748B',
      grid: '#E2E8F0',
      zeroLine: '#94A3B8',
      connector: '#94A3B8',
      dataLabel: '#0F172A',
      legendText: '#334155',
    };
  }, [isChartDark, isTransparent, appDarkMode]);

  const { min, max, ticks } = useMemo(() => computeNiceAxisScale(bars, 6), [bars]);

  const legendItems = useMemo(() => {
    const usedCategoryIds = new Set(bars.map((b) => b.category.id));
    return categories.filter((c) => c.showInLegend && (usedCategoryIds.has(c.id) || categories.length <= 6));
  }, [categories, bars]);

  // Dynamic layout geometry reacting to custom font sizes and legend placement
  const hasTitle = Boolean(config.title.trim());
  const hasSubtitle = Boolean(config.subtitle.trim());
  const hasXLabel = Boolean(config.xAxisLabel.trim());
  const hasYLabel = Boolean(config.yAxisLabel.trim());
  const showTopLegend = config.showLegend && config.legendPosition === 'top' && legendItems.length > 0;
  const showBottomLegend = config.showLegend && config.legendPosition === 'bottom' && legendItems.length > 0;

  const titleHeight = hasTitle ? config.titleFontSize + 10 : 0;
  const subtitleHeight = hasSubtitle ? config.subtitleFontSize + 12 : 0;
  const topLegendHeight = showTopLegend ? Math.max(26, config.legendFontSize + 16) : 0;
  const bottomLegendHeight = showBottomLegend ? Math.max(28, config.legendFontSize + 16) : 0;

  const marginTop = 30 + titleHeight + subtitleHeight + topLegendHeight + 14;
  const rotationExtraBottom =
    config.xAxisLabelRotation === -45 ? 42 : config.xAxisLabelRotation === -30 ? 28 : 8;
  const marginBottom =
    34 +
    config.tickFontSize +
    rotationExtraBottom +
    (hasXLabel ? config.axisLabelFontSize + 18 : 0) +
    bottomLegendHeight;

  const marginLeft = 56 + (hasYLabel ? config.axisLabelFontSize + 18 : 0) + config.tickFontSize * 2.2;
  const marginRight = 36;

  const plotWidth = Math.max(200, CHART_WIDTH - marginLeft - marginRight);
  const plotHeight = Math.max(160, CHART_HEIGHT - marginTop - marginBottom);

  const valueRange = max - min || 1;
  const yToPx = (val: number) => marginTop + ((max - val) / valueRange) * plotHeight;
  const zeroY = yToPx(0);

  const slotWidth = bars.length > 0 ? plotWidth / bars.length : plotWidth;
  const barWidth = Math.max(12, Math.min(96, slotWidth * config.barWidthRatio));

  const fontStack = `'${config.fontFamily}', 'DM Sans', system-ui, sans-serif`;
  const monoStack = `'JetBrains Mono', ui-monospace, monospace`;

  const renderLegend = (yCenter: number) => {
    const itemPadding = 22;
    const itemWidths = legendItems.map(
      (item) => 12 + 8 + item.name.length * (config.legendFontSize * 0.56) + itemPadding
    );
    const totalW = itemWidths.reduce((a, b) => a + b, 0) - itemPadding;
    let cursorX = Math.max(marginLeft, (CHART_WIDTH - totalW) / 2);

    return (
      <g>
        {legendItems.map((item, idx) => {
          const x = cursorX;
          cursorX += itemWidths[idx];
          return (
            <g key={item.id} transform={`translate(${x}, ${yCenter})`}>
              <rect x={0} y={-5} width={11} height={11} rx={2.5} fill={item.color} />
              <text
                x={17}
                y={4}
                fill={palette.legendText}
                fontFamily={fontStack}
                fontSize={config.legendFontSize}
                fontWeight={500}
              >
                {item.name}
              </text>
            </g>
          );
        })}
      </g>
    );
  };

  const titleStartY = 36 + (hasTitle ? config.titleFontSize * 0.8 : 0);
  const subtitleY = titleStartY + (hasTitle ? config.subtitleFontSize + 10 : 0);
  const topLegendY =
    (hasSubtitle ? subtitleY : hasTitle ? titleStartY : 24) + topLegendHeight * 0.72;
  const bottomLegendY = CHART_HEIGHT - 18;

  const hoverAccent = isChartDark && !isTransparent ? '#60A5FA' : '#2563EB';

  return (
    <div
      className="relative w-full select-none"
      onMouseEnter={() => setIsChartHovered(true)}
      onMouseLeave={() => {
        setIsChartHovered(false);
        setHoveredLabel(null);
      }}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        className="w-full h-auto block"
        role="img"
        aria-label={config.title || 'Waterfall Chart'}
      >
        {/* Canvas Background */}
        {!isTransparent && (
          <rect x={0} y={0} width={CHART_WIDTH} height={CHART_HEIGHT} fill={palette.bg} />
        )}

        {/* Title & Subtitle (click to edit) */}
        {hasTitle && (
          <text
            x={marginLeft}
            y={titleStartY}
            fill={hoveredLabel === 'title' ? hoverAccent : palette.title}
            fontFamily={fontStack}
            fontSize={config.titleFontSize}
            fontWeight={700}
            letterSpacing="-0.02em"
            style={{ cursor: onEditLabel ? 'pointer' : 'default' }}
            onClick={() => onEditLabel?.('title')}
            onMouseEnter={() => setHoveredLabel('title')}
            onMouseLeave={() => setHoveredLabel(null)}
          >
            {config.title}
          </text>
        )}
        {hasSubtitle && (
          <text
            x={marginLeft}
            y={subtitleY}
            fill={hoveredLabel === 'subtitle' ? hoverAccent : palette.subtitle}
            fontFamily={fontStack}
            fontSize={config.subtitleFontSize}
            fontWeight={400}
            style={{ cursor: onEditLabel ? 'pointer' : 'default' }}
            onClick={() => onEditLabel?.('subtitle')}
            onMouseEnter={() => setHoveredLabel('subtitle')}
            onMouseLeave={() => setHoveredLabel(null)}
          >
            {config.subtitle}
          </text>
        )}

        {/* Top Legend */}
        {showTopLegend && renderLegend(topLegendY)}

        {/* Horizontal Gridlines & Y-Axis Ticks */}
        {ticks.map((tickVal) => {
          const y = yToPx(tickVal);
          const isZero = Math.abs(tickVal) < 1e-9;
          const formattedTick = formatChartNumber(tickVal, {
            ...config,
            showPlusSign: false,
          });

          return (
            <g key={tickVal}>
              {config.showGridlines && (
                <line
                  x1={marginLeft}
                  y1={y}
                  x2={CHART_WIDTH - marginRight}
                  y2={y}
                  stroke={isZero && config.showZeroLine ? palette.zeroLine : palette.grid}
                  strokeWidth={isZero && config.showZeroLine ? 1.4 : 1}
                />
              )}
              <text
                x={marginLeft - 12}
                y={y + config.tickFontSize * 0.34}
                textAnchor="end"
                fill={palette.tickText}
                fontFamily={monoStack}
                fontSize={config.tickFontSize}
                fontWeight={500}
              >
                {formattedTick}
              </text>
            </g>
          );
        })}

        {/* Zero line if gridlines off */}
        {!config.showGridlines && config.showZeroLine && min <= 0 && max >= 0 && (
          <line
            x1={marginLeft}
            y1={zeroY}
            x2={CHART_WIDTH - marginRight}
            y2={zeroY}
            stroke={palette.zeroLine}
            strokeWidth={1.4}
          />
        )}

        {/* Y-Axis Label (click to edit) */}
        {hasYLabel && (
          <text
            x={22 + config.axisLabelFontSize * 0.5}
            y={marginTop + plotHeight / 2}
            textAnchor="middle"
            transform={`rotate(-90, ${22 + config.axisLabelFontSize * 0.5}, ${
              marginTop + plotHeight / 2
            })`}
            fill={hoveredLabel === 'yAxisLabel' ? hoverAccent : palette.axisText}
            fontFamily={fontStack}
            fontSize={config.axisLabelFontSize}
            fontWeight={600}
            style={{ cursor: onEditLabel ? 'pointer' : 'default' }}
            onClick={() => onEditLabel?.('yAxisLabel')}
            onMouseEnter={() => setHoveredLabel('yAxisLabel')}
            onMouseLeave={() => setHoveredLabel(null)}
          >
            {config.yAxisLabel}
          </text>
        )}

        {/* Connector Bridges */}
        {config.showConnectorLines &&
          bars.map((bar, idx) => {
            if (idx === bars.length - 1) return null;
            const nextBar = bars[idx + 1];
            const x1 = marginLeft + idx * slotWidth + (slotWidth + barWidth) / 2;
            const x2 = marginLeft + (idx + 1) * slotWidth + (slotWidth - barWidth) / 2;
            const bridgeVal = bar.endValue;
            const y = yToPx(bridgeVal);

            // Only draw if next bar isn't completely disconnected or even if total
            if (!nextBar) return null;

            return (
              <line
                key={`conn-${bar.id}`}
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                stroke={palette.connector}
                strokeWidth={1.25}
                strokeDasharray="4 3"
              />
            );
          })}

        {/* Waterfall Bars */}
        {bars.map((bar, idx) => {
          const x = marginLeft + idx * slotWidth + (slotWidth - barWidth) / 2;
          const yStart = yToPx(bar.startValue);
          const yEnd = yToPx(bar.endValue);
          const rectY = Math.min(yStart, yEnd);
          const rectH = Math.max(2, Math.abs(yEnd - yStart));
          const isPositiveDirection = bar.endValue >= bar.startValue;
          const isSelected = selectedRowId === bar.id;
          const isHovered = hoveredBar?.bar.id === bar.id;

          const centerX = x + barWidth / 2;
          const labelY = isPositiveDirection
            ? rectY - 8
            : rectY + rectH + config.dataLabelFontSize + 5;

          const xTickY = marginTop + plotHeight + config.tickFontSize + 10;

          return (
            <g
              key={bar.id}
              style={{ cursor: 'pointer' }}
              onClick={() => onSelectRow(bar.id)}
              onMouseEnter={() => {
                setHoveredBar({
                  bar,
                  xPct: (centerX / CHART_WIDTH) * 100,
                  yPct: (rectY / CHART_HEIGHT) * 100,
                });
              }}
              onMouseLeave={() => setHoveredBar(null)}
            >
              {/* Invisible generous hit zone for easy hovering on slim deltas */}
              <rect
                x={marginLeft + idx * slotWidth}
                y={marginTop}
                width={slotWidth}
                height={plotHeight}
                fill="transparent"
              />

              {/* Selection / Hover halo */}
              {(isSelected || isHovered) && (
                <rect
                  x={x - 3}
                  y={rectY - 3}
                  width={barWidth + 6}
                  height={rectH + 6}
                  rx={config.barRadius + 2}
                  fill="none"
                  stroke={isSelected ? '#2563EB' : bar.category.color}
                  strokeWidth={isSelected ? 2 : 1.5}
                  strokeOpacity={0.75}
                />
              )}

              {/* Primary Bar */}
              <rect
                x={x}
                y={rectY}
                width={barWidth}
                height={rectH}
                rx={config.barRadius}
                fill={bar.category.color}
                fillOpacity={isHovered ? 0.92 : 1}
              />

              {/* Data Label */}
              {config.showDataLabels && (
                <text
                  x={centerX}
                  y={labelY}
                  textAnchor="middle"
                  fill={palette.dataLabel}
                  fontFamily={monoStack}
                  fontSize={config.dataLabelFontSize}
                  fontWeight={600}
                >
                  {bar.formattedValue}
                </text>
              )}

              {/* X-Axis Category Label */}
              <text
                x={centerX}
                y={xTickY}
                textAnchor={config.xAxisLabelRotation === 0 ? 'middle' : 'end'}
                transform={
                  config.xAxisLabelRotation !== 0
                    ? `rotate(${config.xAxisLabelRotation}, ${centerX}, ${xTickY - 3})`
                    : undefined
                }
                fill={isSelected ? '#2563EB' : palette.tickText}
                fontFamily={fontStack}
                fontSize={config.tickFontSize}
                fontWeight={bar.isTotal || isSelected ? 700 : 500}
              >
                {bar.label.length > 18 && config.xAxisLabelRotation === 0
                  ? `${bar.label.slice(0, 16)}…`
                  : bar.label}
              </text>
            </g>
          );
        })}

        {/* X-Axis Title (click to edit) */}
        {hasXLabel && (
          <text
            x={marginLeft + plotWidth / 2}
            y={CHART_HEIGHT - (showBottomLegend ? bottomLegendHeight + 16 : 16)}
            textAnchor="middle"
            fill={hoveredLabel === 'xAxisLabel' ? hoverAccent : palette.axisText}
            fontFamily={fontStack}
            fontSize={config.axisLabelFontSize}
            fontWeight={600}
            style={{ cursor: onEditLabel ? 'pointer' : 'default' }}
            onClick={() => onEditLabel?.('xAxisLabel')}
            onMouseEnter={() => setHoveredLabel('xAxisLabel')}
            onMouseLeave={() => setHoveredLabel(null)}
          >
            {config.xAxisLabel}
          </text>
        )}

        {/* Bottom Legend */}
        {showBottomLegend && renderLegend(bottomLegendY)}
      </svg>

      {/* Hover-only HTML quick-edit affordance (excluded from PNG export) */}
      {onEditLabel && isChartHovered && (
        <div className="pointer-events-auto absolute top-2 right-2 z-10 flex items-center gap-1.5">
          {!hasTitle && (
            <button
              type="button"
              onClick={() => onEditLabel('title')}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white/90 px-2 py-1 text-[11px] font-medium text-slate-700 shadow-xs backdrop-blur-xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 cursor-pointer"
            >
              + Title
            </button>
          )}
          {!hasSubtitle && (
            <button
              type="button"
              onClick={() => onEditLabel('subtitle')}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white/90 px-2 py-1 text-[11px] font-medium text-slate-700 shadow-xs backdrop-blur-xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 cursor-pointer"
            >
              + Subtitle
            </button>
          )}
          {!hasXLabel && (
            <button
              type="button"
              onClick={() => onEditLabel('xAxisLabel')}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white/90 px-2 py-1 text-[11px] font-medium text-slate-700 shadow-xs backdrop-blur-xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 cursor-pointer"
            >
              + X Label
            </button>
          )}
          {!hasYLabel && (
            <button
              type="button"
              onClick={() => onEditLabel('yAxisLabel')}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white/90 px-2 py-1 text-[11px] font-medium text-slate-700 shadow-xs backdrop-blur-xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 cursor-pointer"
            >
              + Y Label
            </button>
          )}
          <button
            type="button"
            onClick={() => onEditLabel('title')}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white/90 px-2.5 py-1 text-[11px] font-medium text-slate-700 shadow-xs backdrop-blur-xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 cursor-pointer"
          >
            <Pencil className="h-3 w-3" />
            <span>Edit Labels</span>
          </button>
        </div>
      )}

      {/* Interactive Tooltip (HTML overlay, excluded from SVG PNG export) */}
      {hoveredBar && (
        <div
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full pb-2 transition-opacity duration-100"
          style={{
            left: `${Math.min(86, Math.max(14, hoveredBar.xPct))}%`,
            top: `${Math.max(14, hoveredBar.yPct)}%`,
          }}
        >
          <div className="rounded-lg border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/95">
            <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
              <span
                className="inline-block h-2.5 w-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: hoveredBar.bar.category.color }}
              />
              <span>{hoveredBar.bar.label}</span>
            </div>
            <div className="mt-1 space-y-0.5 text-slate-600 dark:text-slate-300 tabular-nums font-mono">
              <div className="flex justify-between gap-4">
                <span>Category</span>
                <span className="font-sans font-medium text-slate-800 dark:text-slate-200">
                  {hoveredBar.bar.category.name}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span>{hoveredBar.bar.isTotal ? 'Total Value' : 'Delta'}</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {hoveredBar.bar.formattedValue}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span>Running Balance</span>
                <span>{hoveredBar.bar.formattedRunningTotal}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
