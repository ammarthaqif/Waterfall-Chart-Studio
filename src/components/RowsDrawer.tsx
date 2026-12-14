import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ClipboardPaste,
  Plus,
  Sigma,
  Trash2,
} from 'lucide-react';
import { CategoryDefinition, WaterfallRow } from '../types/chart';
import { SAMPLE_DATASETS } from '../data/presets';

interface RowsDrawerProps {
  isOpen: boolean;
  onToggle: () => void;
  rows: WaterfallRow[];
  categories: CategoryDefinition[];
  selectedRowId: string | null;
  onSelectRow: (id: string | null) => void;
  onOpenPasteModal: () => void;
  onLoadSampleDataset: (datasetId: string) => void;
  onUpdateRow: (id: string, patch: Partial<WaterfallRow>) => void;
  onMoveRow: (id: string, direction: 'up' | 'down') => void;
  onAddRow: () => void;
  onAppendComputedTotal: () => void;
  onDeleteRow: (id: string) => void;
}

export const RowsDrawer: React.FC<RowsDrawerProps> = ({
  isOpen,
  onToggle,
  rows,
  categories,
  selectedRowId,
  onSelectRow,
  onOpenPasteModal,
  onLoadSampleDataset,
  onUpdateRow,
  onMoveRow,
  onAddRow,
  onAppendComputedTotal,
  onDeleteRow,
}) => {
  if (!isOpen) {
    return (
      <div className="hidden lg:flex shrink-0 border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={onToggle}
          aria-label="Show chart rows data panel"
          title="Expand Chart Data Rows"
          className="flex h-full w-10 flex-col items-center justify-center gap-3 text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100 cursor-pointer"
        >
          <ChevronRight className="h-4 w-4 shrink-0" />
          <span
            className="text-[11px] font-semibold tracking-wide whitespace-nowrap"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            Data Rows ({rows.length})
          </span>
        </button>
      </div>
    );
  }

  return (
    <aside className="flex w-full flex-col border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:w-[350px] lg:shrink-0 lg:border-b-0 lg:border-r">
      {/* Drawer Header */}
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            Chart Data Rows ({rows.length})
          </h2>
        </div>
        <button
          type="button"
          onClick={onToggle}
          aria-label="Hide chart rows data panel"
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>Hide</span>
        </button>
      </div>

      {/* Quick Actions */}
      <div className="space-y-2.5 border-b border-slate-200 p-3.5 dark:border-slate-800">
        <button
          type="button"
          onClick={onOpenPasteModal}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:bg-blue-950/70 cursor-pointer"
        >
          <ClipboardPaste className="h-3.5 w-3.5" />
          <span>Paste Clipboard Data</span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onAddRow}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Row</span>
          </button>
          <button
            type="button"
            onClick={onAppendComputedTotal}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
          >
            <Sigma className="h-3.5 w-3.5" />
            <span>Auto Total</span>
          </button>
        </div>

        <select
          defaultValue=""
          onChange={(e) => {
            if (e.target.value) {
              onLoadSampleDataset(e.target.value);
              e.target.value = '';
            }
          }}
          aria-label="Load sample preset"
          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
        >
          <option value="" disabled>
            Load sample dataset...
          </option>
          {SAMPLE_DATASETS.map((ds) => (
            <option key={ds.id} value={ds.id}>
              {ds.name}
            </option>
          ))}
        </select>
      </div>

      {/* Scrollable Row Cards */}
      <div className="flex-1 space-y-2 overflow-y-auto p-3.5">
        {rows.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center dark:border-slate-700">
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
              No rows yet
            </p>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Paste clipboard data or add a row above.
            </p>
          </div>
        ) : (
          rows.map((row, rowIndex) => {
            const isSelected = selectedRowId === row.id;
            return (
              <div
                key={row.id}
                onClick={() => onSelectRow(row.id)}
                className={`rounded-lg border p-2.5 transition-colors ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50/40 dark:border-blue-500 dark:bg-blue-950/20'
                    : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950/40'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <div className="flex flex-col shrink-0">
                    <button
                      type="button"
                      disabled={rowIndex === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoveRow(row.id, 'up');
                      }}
                      aria-label={`Move ${row.label} up`}
                      title="Move row up"
                      className="rounded p-0.5 text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-700 disabled:opacity-25 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={rowIndex === rows.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoveRow(row.id, 'down');
                      }}
                      aria-label={`Move ${row.label} down`}
                      title="Move row down"
                      className="rounded p-0.5 text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-700 disabled:opacity-25 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                  </div>

                  <input
                    type="text"
                    value={row.label}
                    onChange={(e) => onUpdateRow(row.id, { label: e.target.value })}
                    placeholder="Label"
                    aria-label="Row label"
                    className="min-w-0 flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />

                  <input
                    type="number"
                    step="any"
                    disabled={Boolean(row.isAutoComputed)}
                    value={row.isAutoComputed ? '' : row.value}
                    placeholder={row.isAutoComputed ? 'Auto' : '0'}
                    onChange={(e) =>
                      onUpdateRow(row.id, {
                        value: e.target.value === '' ? 0 : Number(e.target.value),
                      })
                    }
                    aria-label="Row numeric value"
                    className="w-20 rounded border border-slate-200 bg-white px-2 py-1 text-right font-mono text-xs text-slate-900 tabular-nums focus:border-blue-500 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:disabled:bg-slate-800"
                  />

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteRow(row.id);
                    }}
                    className="rounded p-1 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 cursor-pointer"
                    aria-label={`Remove ${row.label}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-2 flex items-center justify-between gap-2">
                  <select
                    value={row.categoryId}
                    onChange={(e) => onUpdateRow(row.id, { categoryId: e.target.value })}
                    aria-label="Row category"
                    className="min-w-0 flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-700 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  >
                    <option value="auto">Auto by sign / total</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>

                  <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={row.isTotal}
                      onChange={(e) =>
                        onUpdateRow(row.id, {
                          isTotal: e.target.checked,
                          isAutoComputed: e.target.checked ? row.isAutoComputed : false,
                        })
                      }
                      className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                    />
                    <span>Total</span>
                  </label>

                  {row.isTotal && (
                    <label className="flex cursor-pointer items-center gap-1 text-[11px] text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={Boolean(row.isAutoComputed)}
                        onChange={(e) =>
                          onUpdateRow(row.id, { isAutoComputed: e.target.checked })
                        }
                        className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                      />
                      <span>Auto</span>
                    </label>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};
