import React, { useEffect, useMemo, useState } from 'react';
import { Check, ClipboardPaste, Table2, X } from 'lucide-react';
import {
  CategoryDefinition,
  ColumnRole,
  DelimiterType,
  WaterfallRow,
} from '../types/chart';
import {
  guessColumnMappings,
  isRowTypeTotal,
  parseClipboardText,
  parseNumericValue,
} from '../utils/clipboardParser';
import { COLOR_SWATCHES } from '../data/presets';

interface ClipboardModalProps {
  isOpen: boolean;
  initialText: string;
  categories: CategoryDefinition[];
  onClose: () => void;
  onApply: (result: {
    rows: WaterfallRow[];
    newCategories: CategoryDefinition[];
    replaceExisting: boolean;
    xAxisLabelSuggestion?: string;
    yAxisLabelSuggestion?: string;
  }) => void;
}

const ROLE_OPTIONS: Array<{ value: ColumnRole; label: string }> = [
  { value: 'label', label: 'Bar Label (X-Axis)' },
  { value: 'value', label: 'Numeric Value' },
  { value: 'category', label: 'Category / Color Group' },
  { value: 'rowType', label: 'Row Type (Total / Delta)' },
  { value: 'ignore', label: 'Ignore Column' },
];

export const ClipboardModal: React.FC<ClipboardModalProps> = ({
  isOpen,
  initialText,
  categories,
  onClose,
  onApply,
}) => {
  const [rawText, setRawText] = useState(initialText);
  const [delimiter, setDelimiter] = useState<DelimiterType>('auto');
  const [hasHeaderRow, setHasHeaderRow] = useState(true);
  const [columnRoles, setColumnRoles] = useState<ColumnRole[]>([]);
  const [autoAddEndingTotal, setAutoAddEndingTotal] = useState(false);
  const [replaceExisting, setReplaceExisting] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setRawText(initialText);
      setDelimiter('auto');
    }
  }, [isOpen, initialText]);

  const parsed = useMemo(() => {
    if (!rawText.trim()) return null;
    return parseClipboardText(rawText, delimiter);
  }, [rawText, delimiter]);

  useEffect(() => {
    if (parsed) {
      setHasHeaderRow(parsed.hasHeaderRow);
      setColumnRoles(guessColumnMappings(parsed.rows, parsed.hasHeaderRow));
    } else {
      setColumnRoles([]);
    }
  }, [parsed]);

  const handleToggleHeader = (nextHasHeader: boolean) => {
    setHasHeaderRow(nextHasHeader);
    if (parsed) {
      setColumnRoles(guessColumnMappings(parsed.rows, nextHasHeader));
    }
  };

  const handleRoleChange = (colIdx: number, nextRole: ColumnRole) => {
    setColumnRoles((prev) => {
      const updated = [...prev];
      // Ensure label and value are assigned uniquely if selected on another column
      if (nextRole === 'label' || nextRole === 'value') {
        for (let i = 0; i < updated.length; i++) {
          if (i !== colIdx && updated[i] === nextRole) {
            updated[i] = 'ignore';
          }
        }
      }
      updated[colIdx] = nextRole;
      return updated;
    });
  };

  const handleReadClipboardButton = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setRawText(text);
    } catch {
      // Clipboard API may be blocked in sandboxed iframe; textarea remains focused for Ctrl+V
    }
  };

  const loadQuickSampleTsv = () => {
    setRawText(
      [
        'Line Item\tAmount\tCategory\tType',
        'Opening Balance\t500\tBaseline\tTotal',
        'Product Subscriptions\t210\tRecurring\tDelta',
        'Services Revenue\t85\tServices\tDelta',
        'Infrastructure\t-72\tCost\tDelta',
        'Sales & Marketing\t-118\tCost\tDelta',
        'FX Impact\t-19\tOne-Time\tDelta',
      ].join('\n')
    );
  };

  if (!isOpen) return null;

  const dataRows = parsed ? (hasHeaderRow ? parsed.rows.slice(1) : parsed.rows) : [];
  const headerNames = parsed
    ? hasHeaderRow
      ? parsed.rows[0]
      : parsed.rows[0]?.map((_, i) => `Column ${i + 1}`) || []
    : [];

  const labelColIdx = columnRoles.indexOf('label');
  const valueColIdx = columnRoles.indexOf('value');
  const categoryColIdx = columnRoles.indexOf('category');
  const rowTypeColIdx = columnRoles.indexOf('rowType');

  const canApply = Boolean(parsed && dataRows.length > 0 && labelColIdx !== -1 && valueColIdx !== -1);

  const handleConfirm = () => {
    if (!parsed || !canApply) return;

    const workingCategories = [...categories];
    const generatedCategories: CategoryDefinition[] = [];

    const findOrCreateCategory = (rawName: string, isTotalRow: boolean): string => {
      const trimmed = rawName.trim();
      if (!trimmed) return 'auto';
      const existing = workingCategories.find(
        (c) => c.name.toLowerCase() === trimmed.toLowerCase()
      );
      if (existing) return existing.id;

      const colorIdx = (workingCategories.length + generatedCategories.length) % COLOR_SWATCHES.length;
      const created: CategoryDefinition = {
        id: `cat-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: trimmed,
        color: COLOR_SWATCHES[colorIdx],
        behavior: isTotalRow ? 'total' : 'delta',
        showInLegend: true,
      };
      workingCategories.push(created);
      generatedCategories.push(created);
      return created.id;
    };

    const mappedRows: WaterfallRow[] = [];

    dataRows.forEach((cells, idx) => {
      const label = (cells[labelColIdx] ?? '').trim();
      const numericVal = parseNumericValue(cells[valueColIdx] ?? '');
      if (!label && numericVal === null) return;

      const rowTypeRaw = rowTypeColIdx !== -1 ? cells[rowTypeColIdx] ?? '' : '';
      const categoryRaw = categoryColIdx !== -1 ? cells[categoryColIdx] ?? '' : '';

      const detectedTotal =
        (rowTypeColIdx !== -1 && isRowTypeTotal(rowTypeRaw)) ||
        (categoryRaw !== '' && isRowTypeTotal(categoryRaw));

      let categoryId = 'auto';
      if (categoryColIdx !== -1 && categoryRaw.trim()) {
        categoryId = findOrCreateCategory(categoryRaw, detectedTotal);
      }

      const isTotal =
        detectedTotal ||
        (categoryId !== 'auto' &&
          workingCategories.find((c) => c.id === categoryId)?.behavior === 'total');

      mappedRows.push({
        id: `row-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        label: label || `Item ${idx + 1}`,
        value: numericVal ?? 0,
        categoryId,
        isTotal,
        isAutoComputed: isTotal && numericVal === null,
      });
    });

    if (autoAddEndingTotal && mappedRows.length > 0) {
      mappedRows.push({
        id: `row-total-${Date.now()}`,
        label: 'Net Total',
        value: 0,
        categoryId: 'auto',
        isTotal: true,
        isAutoComputed: true,
      });
    }

    onApply({
      rows: mappedRows,
      newCategories: generatedCategories,
      replaceExisting,
      xAxisLabelSuggestion: hasHeaderRow && headerNames[labelColIdx] ? headerNames[labelColIdx] : undefined,
      yAxisLabelSuggestion: hasHeaderRow && headerNames[valueColIdx] ? headerNames[valueColIdx] : undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="clipboard-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Table2 className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="clipboard-modal-title"
                className="text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                Import & Map Clipboard Columns
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Paste spreadsheet cells (Excel, Google Sheets, CSV) and define which column is which.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Raw Input / Paste Area */}
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="clipboard-paste-input"
                className="text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Pasted Data (Ctrl+V / Cmd+V)
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReadClipboardButton}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
                >
                  <ClipboardPaste className="h-3.5 w-3.5" />
                  Read Clipboard
                </button>
                <button
                  type="button"
                  onClick={loadQuickSampleTsv}
                  className="rounded-md px-2.5 py-1 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/50 whitespace-nowrap"
                >
                  Insert Sample Table
                </button>
              </div>
            </div>
            <textarea
              id="clipboard-paste-input"
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              rows={4}
              placeholder="Paste rows copied from Excel, Google Sheets, or CSV here..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:bg-slate-900"
            />
          </div>

          {/* Parse Controls */}
          {parsed && parsed.rows.length > 0 && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <label className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
                    <span>Delimiter</span>
                    <select
                      value={delimiter}
                      onChange={(e) => setDelimiter(e.target.value as DelimiterType)}
                      className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <option value="auto">Auto ({parsed.detectedDelimiter})</option>
                      <option value="tab">Tab (TSV)</option>
                      <option value="comma">Comma (CSV)</option>
                      <option value="semicolon">Semicolon (;)</option>
                      <option value="pipe">Pipe (|)</option>
                    </select>
                  </label>

                  <label className="flex cursor-pointer items-center gap-2 text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={hasHeaderRow}
                      onChange={(e) => handleToggleHeader(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>First row contains headers</span>
                  </label>
                </div>

                <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {dataRows.length} data rows · {headerNames.length} columns
                </div>
              </div>

              {/* Column Mapping Table */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Define Which Column Is Which
                  </h3>
                  {(!canApply && (
                    <span className="text-xs font-medium text-rose-600 dark:text-rose-400">
                      Assign at least one Bar Label column and one Numeric Value column
                    </span>
                  )) || (
                    <span className="text-xs text-emerald-600 dark:text-emerald-400">
                      Ready to generate {dataRows.length} bars
                    </span>
                  )}
                </div>

                <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      {/* Role Selector Row */}
                      <tr className="border-b border-slate-200 bg-slate-100/80 dark:border-slate-800 dark:bg-slate-800/70">
                        {headerNames.map((_, colIdx) => {
                          const role = columnRoles[colIdx] || 'ignore';
                          const isPrimary = role === 'label' || role === 'value';
                          return (
                            <th key={`role-${colIdx}`} className="min-w-[160px] p-2.5">
                              <select
                                value={role}
                                onChange={(e) =>
                                  handleRoleChange(colIdx, e.target.value as ColumnRole)
                                }
                                className={`w-full rounded-md border px-2.5 py-1.5 text-xs font-medium focus:outline-none ${
                                  isPrimary
                                    ? 'border-blue-500 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-200'
                                    : role === 'ignore'
                                    ? 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
                                    : 'border-teal-500 bg-teal-50 text-teal-800 dark:border-teal-600 dark:bg-teal-950/50 dark:text-teal-200'
                                }`}
                              >
                                {ROLE_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </th>
                          );
                        })}
                      </tr>
                      {/* Detected Header Name Row */}
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                        {headerNames.map((name, colIdx) => (
                          <th key={`hdr-${colIdx}`} className="px-3 py-2 font-medium">
                            {name || `Column ${colIdx + 1}`}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {dataRows.slice(0, 8).map((row, rIdx) => (
                        <tr
                          key={`preview-${rIdx}`}
                          className="bg-white dark:bg-slate-900/60 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                        >
                          {headerNames.map((_, cIdx) => {
                            const role = columnRoles[cIdx] || 'ignore';
                            const rawCell = row[cIdx] ?? '';
                            const parsedNum = role === 'value' ? parseNumericValue(rawCell) : null;

                            return (
                              <td
                                key={`cell-${rIdx}-${cIdx}`}
                                className={`px-3 py-2 tabular-nums ${
                                  role === 'ignore'
                                    ? 'text-slate-400 dark:text-slate-600'
                                    : role === 'value'
                                    ? 'font-mono font-medium text-slate-900 dark:text-slate-100'
                                    : 'text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                {role === 'value' ? (
                                  <div className="flex items-center justify-between gap-2">
                                    <span>{rawCell || '—'}</span>
                                    {parsedNum !== null ? (
                                      <span className="text-[11px] text-slate-400">
                                        ({parsedNum})
                                      </span>
                                    ) : (
                                      <span className="text-[11px] text-amber-600 dark:text-amber-400">
                                        auto/0
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  rawCell || '—'
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {dataRows.length > 8 && (
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    Showing first 8 of {dataRows.length} rows.
                  </p>
                )}
              </div>

              {/* Import Options */}
              <div className="flex flex-wrap items-center gap-6 pt-1 text-xs text-slate-700 dark:text-slate-300">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={autoAddEndingTotal}
                    onChange={(e) => setAutoAddEndingTotal(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  <span>Automatically append a computed Ending Total bar</span>
                </label>

                <div className="flex items-center gap-2 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setReplaceExisting(true)}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      replaceExisting
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    Replace Data
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplaceExisting(false)}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      !replaceExisting
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    Append Rows
                  </button>
                </div>
              </div>
            </>
          )}

          {(!parsed || parsed.rows.length === 0) && (
            <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Paste tabular data above to map columns
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Supports tab-separated (Excel / Google Sheets), CSV, semicolon, and Markdown tables.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canApply}
            onClick={handleConfirm}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
          >
            <Check className="h-4 w-4" />
            Apply & Generate Chart
          </button>
        </div>
      </div>
    </div>
  );
};
