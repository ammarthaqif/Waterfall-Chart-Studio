import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ClipboardPaste,
  Copy,
  FileDown,
  FileUp,
  PanelLeft,
  RotateCcw,
  Settings,
} from 'lucide-react';
import {
  CategoryDefinition,
  ChartConfig,
  ChartTemplate,
  WaterfallRow,
} from './types/chart';
import {
  BUILTIN_TEMPLATES,
  DEFAULT_CATEGORIES,
  DEFAULT_CONFIG,
  SAMPLE_DATASETS,
} from './data/presets';
import { computeWaterfallBars, formatChartNumber } from './utils/waterfallMath';
import { copySvgAsPngToClipboard, downloadSvgAsPng } from './utils/exportPng';
import { downloadCompleteBackup, parseCompleteBackup } from './utils/backupUtils';
import { TopBar } from './components/TopBar';
import { RowsDrawer } from './components/RowsDrawer';
import { WaterfallChart } from './components/WaterfallChart';
import { ClipboardModal } from './components/ClipboardModal';
import { SettingsModal } from './components/SettingsModal';
import { EditableChartLabelField, LabelEditModal } from './components/LabelEditModal';
import { UserGuideModal } from './components/UserGuideModal';

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Hidden by default so the waterfall chart is the primary display
  const [isRowsDrawerOpen, setIsRowsDrawerOpen] = useState(false);

  const [rows, setRows] = useState<WaterfallRow[]>(() => SAMPLE_DATASETS[0].rows);
  const [categories, setCategories] = useState<CategoryDefinition[]>(() => DEFAULT_CATEGORIES);
  const [config, setConfig] = useState<ChartConfig>(() => DEFAULT_CONFIG);
  const [customTemplates, setCustomTemplates] = useState<ChartTemplate[]>([]);

  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [exportScale, setExportScale] = useState<1 | 2 | 3>(2);
  const [isExporting, setIsExporting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [clipboardModalOpen, setClipboardModalOpen] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [userGuideOpen, setUserGuideOpen] = useState(false);
  const [labelModalState, setLabelModalState] = useState<{
    isOpen: boolean;
    focusField: EditableChartLabelField;
  }>({ isOpen: false, focusField: 'title' });

  const svgRef = useRef<SVGSVGElement | null>(null);
  const backupFileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Sync Tailwind dark mode class on <html> without writing to browser storage
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [darkMode]);

  // Global paste listener so Ctrl+V anywhere outside inputs opens Column Mapping Modal
  useEffect(() => {
    const handleGlobalPaste = (event: ClipboardEvent) => {
      if (clipboardModalOpen || settingsModalOpen || labelModalState.isOpen || userGuideOpen) return;
      const target = event.target as HTMLElement | null;
      const isEditingField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isEditingField) return;

      const text = event.clipboardData?.getData('text/plain');
      if (text && text.trim()) {
        event.preventDefault();
        setPastedText(text);
        setClipboardModalOpen(true);
      }
    };

    window.addEventListener('paste', handleGlobalPaste);
    return () => window.removeEventListener('paste', handleGlobalPaste);
  }, [clipboardModalOpen, settingsModalOpen, labelModalState.isOpen, userGuideOpen]);

  const allTemplates = useMemo(
    () => [...customTemplates, ...BUILTIN_TEMPLATES],
    [customTemplates]
  );

  const { bars, summary } = useMemo(
    () => computeWaterfallBars(rows, categories, config),
    [rows, categories, config]
  );

  const handleOpenPasteModal = async () => {
    let initial = '';
    try {
      if (navigator.clipboard?.readText) {
        initial = await navigator.clipboard.readText();
      }
    } catch {
      // Clipboard read permission may be denied in iframe; open modal ready for Ctrl+V
    }
    setPastedText(initial);
    setClipboardModalOpen(true);
  };

  const handleApplyClipboardData = (result: {
    rows: WaterfallRow[];
    newCategories: CategoryDefinition[];
    replaceExisting: boolean;
    xAxisLabelSuggestion?: string;
    yAxisLabelSuggestion?: string;
  }) => {
    if (result.newCategories.length > 0) {
      setCategories((prev) => [...prev, ...result.newCategories]);
    }
    setRows((prev) =>
      result.replaceExisting ? result.rows : [...prev, ...result.rows]
    );
    if (result.xAxisLabelSuggestion || result.yAxisLabelSuggestion) {
      setConfig((prev) => ({
        ...prev,
        xAxisLabel: result.xAxisLabelSuggestion || prev.xAxisLabel,
        yAxisLabel: result.yAxisLabelSuggestion || prev.yAxisLabel,
      }));
    }
    setClipboardModalOpen(false);
    setSelectedRowId(null);
    showToast(`Generated waterfall chart with ${result.rows.length} rows`);
  };

  const handleLoadSampleDataset = (datasetId: string) => {
    const dataset = SAMPLE_DATASETS.find((d) => d.id === datasetId);
    if (!dataset) return;
    setRows(dataset.rows);
    setConfig((prev) => ({
      ...prev,
      title: dataset.title,
      subtitle: dataset.subtitle,
      xAxisLabel: dataset.xAxisLabel,
      yAxisLabel: dataset.yAxisLabel,
      valuePrefix: dataset.valuePrefix,
      valueSuffix: dataset.valueSuffix,
    }));
    setSelectedRowId(null);
    showToast(`Loaded "${dataset.name}"`);
  };

  const handleUpdateRow = (id: string, patch: Partial<WaterfallRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const handleAddRow = () => {
    const newRow: WaterfallRow = {
      id: `row-${Date.now()}`,
      label: `Driver ${rows.length + 1}`,
      value: 45,
      categoryId: 'auto',
      isTotal: false,
    };
    setRows((prev) => [...prev, newRow]);
    setSelectedRowId(newRow.id);
  };

  const handleAppendComputedTotal = () => {
    const totalRow: WaterfallRow = {
      id: `row-total-${Date.now()}`,
      label: 'Net Total',
      value: 0,
      categoryId: config.totalCategoryId || 'auto',
      isTotal: true,
      isAutoComputed: true,
    };
    setRows((prev) => [...prev, totalRow]);
    setSelectedRowId(totalRow.id);
  };

  const handleMoveRow = (id: string, direction: 'up' | 'down') => {
    setRows((prev) => {
      const idx = prev.findIndex((r) => r.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, item);
      return copy;
    });
  };

  const handleDeleteRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
    if (selectedRowId === id) setSelectedRowId(null);
  };

  const handleAddCategory = (cat: Omit<CategoryDefinition, 'id'>) => {
    const created: CategoryDefinition = {
      ...cat,
      id: `cat-${Date.now()}`,
    };
    setCategories((prev) => [...prev, created]);
    showToast(`Added category "${created.name}"`);
  };

  const handleUpdateCategory = (id: string, patch: Partial<CategoryDefinition>) => {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const handleDeleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setRows((prev) =>
      prev.map((r) => (r.categoryId === id ? { ...r, categoryId: 'auto' } : r))
    );
  };

  const handleUpdateConfig = (patch: Partial<ChartConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleSaveTemplate = (name: string, description: string) => {
    const newTemplate: ChartTemplate = {
      id: `tpl-user-${Date.now()}`,
      name,
      description,
      createdAt: new Date().toISOString(),
      isBuiltIn: false,
      categories: categories.map((c) => ({ ...c })),
      config: { ...config },
    };
    setCustomTemplates((prev) => [newTemplate, ...prev]);
    showToast(`Saved template "${name}"`);
  };

  const handleApplyTemplate = (template: ChartTemplate) => {
    setCategories(template.categories.map((c) => ({ ...c })));
    setConfig((prev) => ({
      ...template.config,
      title: prev.title || template.config.title,
      subtitle: prev.subtitle || template.config.subtitle,
      xAxisLabel: prev.xAxisLabel || template.config.xAxisLabel,
      yAxisLabel: prev.yAxisLabel || template.config.yAxisLabel,
    }));
    showToast(`Applied template "${template.name}"`);
  };

  const handleDeleteTemplate = (id: string) => {
    setCustomTemplates((prev) => prev.filter((t) => t.id !== id));
    showToast('Template deleted');
  };

  const handleExportBackup = () => {
    downloadCompleteBackup({ rows, categories, config, customTemplates });
    showToast('Exported complete backup (.json)');
  };

  const handleImportBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const restored = parseCompleteBackup(text);
      setRows(restored.rows);
      setCategories(restored.categories);
      setConfig(restored.config);
      setCustomTemplates(restored.customTemplates);
      setSelectedRowId(null);
      showToast(`Restored backup with ${restored.rows.length} rows`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to import backup file');
    } finally {
      e.target.value = '';
    }
  };

  const getExportBackgroundColor = (): string | null => {
    if (config.surfaceTheme === 'transparent') return null;
    const isDark =
      config.surfaceTheme === 'dark' || (config.surfaceTheme === 'sync' && darkMode);
    return isDark ? '#0F172A' : '#FFFFFF';
  };

  const handleExportPng = async () => {
    if (!svgRef.current) return;
    setIsExporting(true);
    try {
      await downloadSvgAsPng(svgRef.current, {
        scale: exportScale,
        filename: config.title || 'waterfall-chart',
        backgroundColor: getExportBackgroundColor(),
      });
      showToast(`Exported ${exportScale}x PNG image`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'PNG export failed');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyPng = async () => {
    if (!svgRef.current) return;
    setIsExporting(true);
    try {
      await copySvgAsPngToClipboard(svgRef.current, {
        scale: exportScale,
        backgroundColor: getExportBackgroundColor(),
      });
      showToast('Copied PNG chart to clipboard');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not copy PNG to clipboard');
    } finally {
      setIsExporting(false);
    }
  };

  const handleResetWorkspace = () => {
    setRows(SAMPLE_DATASETS[0].rows);
    setCategories(DEFAULT_CATEGORIES);
    setConfig(DEFAULT_CONFIG);
    setSelectedRowId(null);
    showToast('Reset to default sample');
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <TopBar
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onExportPng={handleExportPng}
        isExporting={isExporting}
      />

      <div className="flex flex-1 flex-col lg:flex-row lg:overflow-hidden">
        {/* Hidden / Collapsible Data Rows Ribbon next to the chart */}
        <RowsDrawer
          isOpen={isRowsDrawerOpen}
          onToggle={() => setIsRowsDrawerOpen((o) => !o)}
          rows={rows}
          categories={categories}
          selectedRowId={selectedRowId}
          onSelectRow={setSelectedRowId}
          onOpenPasteModal={handleOpenPasteModal}
          onLoadSampleDataset={handleLoadSampleDataset}
          onUpdateRow={handleUpdateRow}
          onMoveRow={handleMoveRow}
          onAddRow={handleAddRow}
          onAppendComputedTotal={handleAppendComputedTotal}
          onDeleteRow={handleDeleteRow}
        />

        {/* Primary Display: Waterfall Chart Canvas */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="mx-auto max-w-[1260px] space-y-4">
            {/* Compact Studio Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleOpenPasteModal}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700 whitespace-nowrap cursor-pointer"
                >
                  <ClipboardPaste className="h-3.5 w-3.5" />
                  <span>Data Input (Paste)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsRowsDrawerOpen((o) => !o)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isRowsDrawerOpen
                      ? 'border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <PanelLeft className="h-3.5 w-3.5" />
                  <span>Data Rows ({rows.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSettingsModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                >
                  <Settings className="h-3.5 w-3.5" />
                  <span>Settings</span>
                </button>

                <button
                  type="button"
                  onClick={() => setUserGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>User Guide</span>
                </button>

                <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />

                <input
                  ref={backupFileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleImportBackupFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                >
                  <FileDown className="h-3.5 w-3.5" />
                  <span>Export Backup</span>
                </button>
                <button
                  type="button"
                  onClick={() => backupFileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                >
                  <FileUp className="h-3.5 w-3.5" />
                  <span>Import Backup</span>
                </button>
              </div>

              {/* Right Utilities: Resolution, Copy PNG, Reset */}
              <div className="flex flex-wrap items-center gap-2">
                <div
                  className="flex items-center rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-800 dark:bg-slate-900"
                  role="group"
                  aria-label="PNG export resolution"
                >
                  {([1, 2, 3] as const).map((scale) => (
                    <button
                      key={scale}
                      type="button"
                      onClick={() => setExportScale(scale)}
                      className={`rounded-md px-2 py-1 text-[11px] font-mono font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        exportScale === scale
                          ? 'bg-slate-900 text-white dark:bg-blue-600'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      {scale}x
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleCopyPng}
                  disabled={isExporting || rows.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy PNG</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetWorkspace}
                  title="Reset to sample data"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* 4-Column Tabular KPI Summary Strip */}
            <div className="grid grid-cols-2 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              <div className="px-4 py-2.5">
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Starting Base
                </div>
                <div className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                  {formatChartNumber(summary.startingValue, {
                    ...config,
                    showPlusSign: false,
                  })}
                </div>
              </div>
              <div className="px-4 py-2.5">
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Total Additions
                </div>
                <div className="mt-0.5 font-mono text-base font-semibold text-teal-600 tabular-nums dark:text-teal-400">
                  {formatChartNumber(summary.totalAdditions, {
                    ...config,
                    showPlusSign: true,
                  })}
                </div>
              </div>
              <div className="px-4 py-2.5">
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Total Reductions
                </div>
                <div className="mt-0.5 font-mono text-base font-semibold text-rose-600 tabular-nums dark:text-rose-400">
                  {formatChartNumber(-summary.totalReductions, {
                    ...config,
                    showPlusSign: false,
                  })}
                </div>
              </div>
              <div className="px-4 py-2.5">
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Ending Net Total
                </div>
                <div className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                  {formatChartNumber(summary.endingValue, {
                    ...config,
                    showPlusSign: false,
                  })}
                </div>
              </div>
            </div>

            {/* Dominant Main Waterfall Chart Display */}
            <div
              className={`overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 ${
                config.surfaceTheme === 'transparent'
                  ? 'bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px] bg-white dark:bg-[radial-gradient(#334155_1px,transparent_1px)] dark:bg-slate-900'
                  : config.surfaceTheme === 'dark' ||
                    (config.surfaceTheme === 'sync' && darkMode)
                  ? 'bg-[#0F172A]'
                  : 'bg-white'
              }`}
            >
              {rows.length === 0 ? (
                <div className="flex min-h-[460px] flex-col items-center justify-center p-8 text-center">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    Paste clipboard data or import a backup to generate your waterfall chart
                  </p>
                  <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                    Press Ctrl+V / Cmd+V anywhere or use Data Input above to paste cells from Excel or Google Sheets.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={handleOpenPasteModal}
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                    >
                      <ClipboardPaste className="h-4 w-4" />
                      Data Input (Paste)
                    </button>
                    <button
                      type="button"
                      onClick={() => backupFileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                    >
                      <FileUp className="h-4 w-4" />
                      Import Backup
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-2 sm:p-5">
                  <WaterfallChart
                    svgRef={svgRef}
                    bars={bars}
                    categories={categories}
                    config={config}
                    appDarkMode={darkMode}
                    selectedRowId={selectedRowId}
                    onSelectRow={(id) => {
                      setSelectedRowId(id);
                      setIsRowsDrawerOpen(true);
                    }}
                    onEditLabel={(field) =>
                      setLabelModalState({ isOpen: true, focusField: field })
                    }
                  />
                </div>
              )}
            </div>

            {/* Concise Studio Footer */}
            <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
              <span>
                Waterfall Chart Studio · Developed by Ammar Thaqif
              </span>
              <span className="tabular-nums">
                Click labels on chart to edit · Ctrl+V to paste · {bars.length} bars · {exportScale}x PNG ({1080 * exportScale} × {640 * exportScale} px)
              </span>
            </footer>
          </div>
        </main>
      </div>

      {/* Clipboard Column Mapping Modal */}
      <ClipboardModal
        isOpen={clipboardModalOpen}
        initialText={pastedText}
        categories={categories}
        onClose={() => setClipboardModalOpen(false)}
        onApply={handleApplyClipboardData}
      />

      {/* Combined Settings Modal (Categories, Style & Typography, Templates) */}
      <SettingsModal
        isOpen={settingsModalOpen}
        categories={categories}
        config={config}
        templates={allTemplates}
        onClose={() => setSettingsModalOpen(false)}
        onAddCategory={handleAddCategory}
        onUpdateCategory={handleUpdateCategory}
        onDeleteCategory={handleDeleteCategory}
        onUpdateConfig={handleUpdateConfig}
        onSaveTemplate={handleSaveTemplate}
        onApplyTemplate={handleApplyTemplate}
        onDeleteTemplate={handleDeleteTemplate}
      />

      {/* Click-on-Chart Label Editor Modal */}
      <LabelEditModal
        isOpen={labelModalState.isOpen}
        focusField={labelModalState.focusField}
        config={config}
        onClose={() => setLabelModalState((prev) => ({ ...prev, isOpen: false }))}
        onSave={(patch) => {
          handleUpdateConfig(patch);
          showToast('Updated chart labels');
        }}
      />

      {/* In-App User Guide Modal */}
      <UserGuideModal
        isOpen={userGuideOpen}
        onClose={() => setUserGuideOpen(false)}
      />

      {/* Non-blocking feedback toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg dark:border-slate-700 dark:bg-slate-800"
        >
          <Check className="h-3.5 w-3.5 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
