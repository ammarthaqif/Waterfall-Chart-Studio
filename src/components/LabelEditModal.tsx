import React, { useEffect, useRef, useState } from 'react';
import { Check, Type, X } from 'lucide-react';
import { ChartConfig } from '../types/chart';

export type EditableChartLabelField = 'title' | 'subtitle' | 'xAxisLabel' | 'yAxisLabel';

interface LabelEditModalProps {
  isOpen: boolean;
  focusField: EditableChartLabelField;
  config: ChartConfig;
  onClose: () => void;
  onSave: (patch: Partial<ChartConfig>) => void;
}

export const LabelEditModal: React.FC<LabelEditModalProps> = ({
  isOpen,
  focusField,
  config,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState(config.title);
  const [subtitle, setSubtitle] = useState(config.subtitle);
  const [xAxisLabel, setXAxisLabel] = useState(config.xAxisLabel);
  const [yAxisLabel, setYAxisLabel] = useState(config.yAxisLabel);
  const [titleFontSize, setTitleFontSize] = useState(config.titleFontSize);
  const [subtitleFontSize, setSubtitleFontSize] = useState(config.subtitleFontSize);
  const [axisLabelFontSize, setAxisLabelFontSize] = useState(config.axisLabelFontSize);

  const titleRef = useRef<HTMLInputElement | null>(null);
  const subtitleRef = useRef<HTMLInputElement | null>(null);
  const xAxisRef = useRef<HTMLInputElement | null>(null);
  const yAxisRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTitle(config.title);
    setSubtitle(config.subtitle);
    setXAxisLabel(config.xAxisLabel);
    setYAxisLabel(config.yAxisLabel);
    setTitleFontSize(config.titleFontSize);
    setSubtitleFontSize(config.subtitleFontSize);
    setAxisLabelFontSize(config.axisLabelFontSize);

    const refMap: Record<EditableChartLabelField, React.RefObject<HTMLInputElement | null>> = {
      title: titleRef,
      subtitle: subtitleRef,
      xAxisLabel: xAxisRef,
      yAxisLabel: yAxisRef,
    };

    const timer = setTimeout(() => {
      const target = refMap[focusField]?.current;
      if (target) {
        target.focus();
        target.select();
      }
    }, 30);

    return () => clearTimeout(timer);
  }, [isOpen, focusField, config]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      title,
      subtitle,
      xAxisLabel,
      yAxisLabel,
      titleFontSize,
      subtitleFontSize,
      axisLabelFontSize,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="label-edit-modal-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Type className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="label-edit-modal-title"
                className="text-sm font-semibold text-slate-900 dark:text-slate-100"
              >
                Edit Chart Labels
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Update chart title, subtitle, and X / Y axis labels.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close label editor"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Fields */}
        <div className="space-y-4 p-5">
          {/* Chart Title */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="modal-chart-title"
                className="text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Chart Title
              </label>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                {titleFontSize}px
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={titleRef}
                id="modal-chart-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter chart title..."
                className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <input
                type="number"
                min={14}
                max={36}
                value={titleFontSize}
                onChange={(e) =>
                  setTitleFontSize(Math.max(14, Math.min(36, Number(e.target.value) || 14)))
                }
                aria-label="Title font size"
                className="w-16 rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-center font-mono text-xs text-slate-800 tabular-nums focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              />
            </div>
          </div>

          {/* Subtitle */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="modal-chart-subtitle"
                className="text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Subtitle
              </label>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                {subtitleFontSize}px
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={subtitleRef}
                id="modal-chart-subtitle"
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Optional subtitle..."
                className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <input
                type="number"
                min={10}
                max={20}
                value={subtitleFontSize}
                onChange={(e) =>
                  setSubtitleFontSize(Math.max(10, Math.min(20, Number(e.target.value) || 10)))
                }
                aria-label="Subtitle font size"
                className="w-16 rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-center font-mono text-xs text-slate-800 tabular-nums focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              />
            </div>
          </div>

          {/* X & Y Axis Labels */}
          <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2 dark:border-slate-800">
            <div>
              <label
                htmlFor="modal-x-axis-label"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                X-Axis Label
              </label>
              <input
                ref={xAxisRef}
                id="modal-x-axis-label"
                type="text"
                value={xAxisLabel}
                onChange={(e) => setXAxisLabel(e.target.value)}
                placeholder="e.g. Category / Driver"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label
                htmlFor="modal-y-axis-label"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Y-Axis Label
              </label>
              <input
                ref={yAxisRef}
                id="modal-y-axis-label"
                type="text"
                value={yAxisLabel}
                onChange={(e) => setYAxisLabel(e.target.value)}
                placeholder="e.g. Amount ($)"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-600 dark:text-slate-400">Axis Labels Font Size</span>
              <span className="font-mono font-medium text-slate-800 tabular-nums dark:text-slate-200">
                {axisLabelFontSize}px
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={20}
              value={axisLabelFontSize}
              onChange={(e) => setAxisLabelFontSize(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-blue-600"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 cursor-pointer"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Update Labels</span>
          </button>
        </div>
      </form>
    </div>
  );
};
