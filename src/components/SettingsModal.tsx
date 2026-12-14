import React, { useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Palette,
  Plus,
  SlidersHorizontal,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import {
  CategoryBehavior,
  CategoryDefinition,
  ChartConfig,
  ChartFontFamily,
  ChartSurfaceTheme,
  ChartTemplate,
} from '../types/chart';
import { COLOR_SWATCHES } from '../data/presets';
import { CategoryColorInput } from './CategoryColorInput';

export type SettingsModalTab = 'categories' | 'style' | 'templates';

interface SettingsModalProps {
  isOpen: boolean;
  initialTab?: SettingsModalTab;
  categories: CategoryDefinition[];
  config: ChartConfig;
  templates: ChartTemplate[];
  onClose: () => void;
  onAddCategory: (category: Omit<CategoryDefinition, 'id'>) => void;
  onUpdateCategory: (id: string, patch: Partial<CategoryDefinition>) => void;
  onDeleteCategory: (id: string) => void;
  onUpdateConfig: (patch: Partial<ChartConfig>) => void;
  onSaveTemplate: (name: string, description: string) => void;
  onApplyTemplate: (template: ChartTemplate) => void;
  onDeleteTemplate: (id: string) => void;
}

const FONT_FAMILIES: ChartFontFamily[] = [
  'Plus Jakarta Sans',
  'DM Sans',
  'JetBrains Mono',
  'Source Serif 4',
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  initialTab = 'categories',
  categories,
  config,
  templates,
  onClose,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onUpdateConfig,
  onSaveTemplate,
  onApplyTemplate,
  onDeleteTemplate,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsModalTab>(initialTab);
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('#4F46E5');
  const [newCatBehavior, setNewCatBehavior] = useState<CategoryBehavior>('delta');

  const [tplName, setTplName] = useState('');
  const [tplDesc, setTplDesc] = useState('');
  const [appliedTplId, setAppliedTplId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    onAddCategory({
      name: newCatName.trim(),
      color: newCatColor,
      behavior: newCatBehavior,
      showInLegend: true,
    });
    setNewCatName('');
  };

  const handleCreateTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplName.trim()) return;
    onSaveTemplate(tplName.trim(), tplDesc.trim() || 'Custom waterfall style template');
    setTplName('');
    setTplDesc('');
  };

  const tabs: Array<{ id: SettingsModalTab; label: string; icon: React.ReactNode }> = [
    { id: 'categories', label: 'Categories & Colors', icon: <Palette className="h-3.5 w-3.5" /> },
    { id: 'style', label: 'Style & Typography', icon: <Type className="h-3.5 w-3.5" /> },
    { id: 'templates', label: 'Templates', icon: <SlidersHorizontal className="h-3.5 w-3.5" /> },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h2
              id="settings-modal-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Chart Settings
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Configure custom categories, RGB/CMYK/HEX colors, typography, formatting, and templates. Click labels directly on the chart to edit text.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Segmented Modal Tabs */}
        <div className="border-b border-slate-200 px-6 py-2.5 dark:border-slate-800">
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-950">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* TAB 1: CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/50"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={cat.color}
                        onChange={(e) => onUpdateCategory(cat.id, { color: e.target.value })}
                        aria-label={`${cat.name} color`}
                        className="h-7 w-7 shrink-0 cursor-pointer rounded border border-slate-200 bg-transparent p-0.5 dark:border-slate-700"
                      />
                      <input
                        type="text"
                        value={cat.name}
                        onChange={(e) => onUpdateCategory(cat.id, { name: e.target.value })}
                        aria-label="Category name"
                        className="min-w-0 flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                      {categories.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteCategory(cat.id)}
                          className="rounded p-1 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 cursor-pointer"
                          aria-label={`Delete ${cat.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="mt-2">
                      <CategoryColorInput
                        color={cat.color}
                        onChange={(hex) => onUpdateCategory(cat.id, { color: hex })}
                        ariaLabelPrefix={cat.name}
                      />
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {COLOR_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => onUpdateCategory(cat.id, { color: hex })}
                          aria-label={`Set color ${hex}`}
                          className={`h-4 w-4 rounded-sm transition-transform hover:scale-110 cursor-pointer ${
                            cat.color.toLowerCase() === hex.toLowerCase()
                              ? 'ring-2 ring-blue-500 ring-offset-1 dark:ring-offset-slate-900'
                              : ''
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
                      <select
                        value={cat.behavior}
                        onChange={(e) =>
                          onUpdateCategory(cat.id, { behavior: e.target.value as CategoryBehavior })
                        }
                        aria-label="Category bar behavior"
                        className="rounded border border-slate-200 bg-white px-2 py-1 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                      >
                        <option value="delta">Floating Delta</option>
                        <option value="total">Anchored Total</option>
                      </select>

                      <label className="flex cursor-pointer items-center gap-1.5 text-slate-600 dark:text-slate-400">
                        <input
                          type="checkbox"
                          checked={cat.showInLegend}
                          onChange={(e) =>
                            onUpdateCategory(cat.id, { showInLegend: e.target.checked })
                          }
                          className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                        />
                        <span>In Legend</span>
                      </label>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 border-t border-slate-200 pt-5 md:grid-cols-2 dark:border-slate-800">
                {/* Add Custom Category */}
                <form onSubmit={handleCreateCategory} className="space-y-2.5">
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Add Custom Category
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={newCatColor}
                      onChange={(e) => setNewCatColor(e.target.value)}
                      aria-label="New category color picker"
                      className="h-8 w-8 shrink-0 cursor-pointer rounded border border-slate-200 bg-transparent p-0.5 dark:border-slate-700"
                    />
                    <input
                      type="text"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="e.g. FX Impact, Tax, CapEx"
                      className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </div>
                  <CategoryColorInput
                    color={newCatColor}
                    onChange={setNewCatColor}
                    ariaLabelPrefix="New category"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={newCatBehavior}
                      onChange={(e) => setNewCatBehavior(e.target.value as CategoryBehavior)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                    >
                      <option value="delta">Floating Delta</option>
                      <option value="total">Anchored Total</option>
                    </select>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Category
                    </button>
                  </div>
                </form>

                {/* Auto-Sign Defaults */}
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Auto-Sign Default Mapping
                  </div>
                  <div className="space-y-2 text-xs">
                    <label className="flex items-center justify-between gap-2">
                      <span className="text-slate-600 dark:text-slate-400">Positive Gain</span>
                      <select
                        value={config.positiveCategoryId}
                        onChange={(e) => onUpdateConfig({ positiveCategoryId: e.target.value })}
                        className="w-44 rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex items-center justify-between gap-2">
                      <span className="text-slate-600 dark:text-slate-400">Negative Loss</span>
                      <select
                        value={config.negativeCategoryId}
                        onChange={(e) => onUpdateConfig({ negativeCategoryId: e.target.value })}
                        className="w-44 rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex items-center justify-between gap-2">
                      <span className="text-slate-600 dark:text-slate-400">Total / Subtotal</span>
                      <select
                        value={config.totalCategoryId}
                        onChange={(e) => onUpdateConfig({ totalCategoryId: e.target.value })}
                        className="w-44 rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: STYLE & TYPOGRAPHY */}
          {activeTab === 'style' && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Left Column: Value Formatting & Canvas Options */}
              <div className="space-y-5">
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Value Formatting
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-600 dark:text-slate-400">
                        Prefix
                      </label>
                      <input
                        type="text"
                        value={config.valuePrefix}
                        onChange={(e) => onUpdateConfig({ valuePrefix: e.target.value })}
                        placeholder="$"
                        className="w-full rounded border border-slate-200 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-600 dark:text-slate-400">
                        Suffix
                      </label>
                      <input
                        type="text"
                        value={config.valueSuffix}
                        onChange={(e) => onUpdateConfig({ valueSuffix: e.target.value })}
                        placeholder="k"
                        className="w-full rounded border border-slate-200 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-600 dark:text-slate-400">
                        Decimals
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={4}
                        value={config.decimalPlaces}
                        onChange={(e) =>
                          onUpdateConfig({
                            decimalPlaces: Math.max(0, Math.min(4, Number(e.target.value))),
                          })
                        }
                        className="w-full rounded border border-slate-200 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs text-slate-700 dark:text-slate-300">
                    <label className="flex cursor-pointer items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={config.showPlusSign}
                        onChange={(e) => onUpdateConfig({ showPlusSign: e.target.checked })}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                      />
                      <span>Show + sign</span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={config.compactNumbers}
                        onChange={(e) => onUpdateConfig({ compactNumbers: e.target.checked })}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                      />
                      <span>Compact (1.2K)</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Canvas & Display
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-600 dark:text-slate-400">
                        Chart Canvas
                      </label>
                      <select
                        value={config.surfaceTheme}
                        onChange={(e) =>
                          onUpdateConfig({ surfaceTheme: e.target.value as ChartSurfaceTheme })
                        }
                        className="w-full rounded border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                      >
                        <option value="sync">Sync with App</option>
                        <option value="light">Light Paper</option>
                        <option value="dark">Dark Slate</option>
                        <option value="transparent">Transparent PNG</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-600 dark:text-slate-400">
                        X-Label Angle
                      </label>
                      <select
                        value={config.xAxisLabelRotation}
                        onChange={(e) =>
                          onUpdateConfig({
                            xAxisLabelRotation: Number(e.target.value) as 0 | -30 | -45,
                          })
                        }
                        className="w-full rounded border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                      >
                        <option value={0}>Horizontal (0°)</option>
                        <option value={-30}>Angled (-30°)</option>
                        <option value={-45}>Diagonal (-45°)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 dark:text-slate-300">
                    <label className="flex cursor-pointer items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={config.showGridlines}
                        onChange={(e) => onUpdateConfig({ showGridlines: e.target.checked })}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                      />
                      <span>Gridlines</span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={config.showConnectorLines}
                        onChange={(e) => onUpdateConfig({ showConnectorLines: e.target.checked })}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                      />
                      <span>Bridges</span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={config.showDataLabels}
                        onChange={(e) => onUpdateConfig({ showDataLabels: e.target.checked })}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                      />
                      <span>Bar Labels</span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={config.showLegend}
                        onChange={(e) => onUpdateConfig({ showLegend: e.target.checked })}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                      />
                      <span>Legend</span>
                    </label>
                  </div>

                  {config.showLegend && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-400">Legend Position</span>
                      <div className="flex rounded-md bg-slate-100 p-0.5 dark:bg-slate-800">
                        {(['top', 'bottom'] as const).map((pos) => (
                          <button
                            key={pos}
                            type="button"
                            onClick={() => onUpdateConfig({ legendPosition: pos })}
                            className={`rounded px-2.5 py-0.5 text-[11px] font-medium capitalize cursor-pointer ${
                              config.legendPosition === pos
                                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                                : 'text-slate-500'
                            }`}
                          >
                            {pos}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Typography & Font Sizes */}
              <div className="space-y-4">
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Typography & Font Sizes
                </h3>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    Font Family
                  </label>
                  <select
                    value={config.fontFamily}
                    onChange={(e) =>
                      onUpdateConfig({ fontFamily: e.target.value as ChartFontFamily })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    {FONT_FAMILIES.map((font) => (
                      <option key={font} value={font}>
                        {font}
                      </option>
                    ))}
                  </select>
                </div>

                {(
                  [
                    { key: 'titleFontSize', label: 'Title Size', min: 14, max: 36 },
                    { key: 'subtitleFontSize', label: 'Subtitle Size', min: 10, max: 20 },
                    { key: 'axisLabelFontSize', label: 'Axis Labels Size', min: 10, max: 20 },
                    { key: 'tickFontSize', label: 'Tick Labels Size', min: 9, max: 18 },
                    { key: 'dataLabelFontSize', label: 'Bar Values Size', min: 9, max: 18 },
                    { key: 'legendFontSize', label: 'Legend Size', min: 10, max: 16 },
                  ] as const
                ).map((item) => (
                  <div key={item.key} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-600 dark:text-slate-400">{item.label}</span>
                      <span className="font-mono font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                        {config[item.key]}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={item.min}
                      max={item.max}
                      value={config[item.key]}
                      onChange={(e) => onUpdateConfig({ [item.key]: Number(e.target.value) })}
                      className="h-1.5 w-full cursor-pointer accent-blue-600"
                    />
                  </div>
                ))}

                <p className="pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  To change the chart title, subtitle, or X / Y axis label text, click directly on those labels on the chart.
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: TEMPLATES */}
          {activeTab === 'templates' && (
            <div className="space-y-5">
              <form
                onSubmit={handleCreateTemplate}
                className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 md:grid-cols-12 md:items-end dark:border-slate-800 dark:bg-slate-950/50"
              >
                <div className="md:col-span-4">
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Template Name
                  </label>
                  <input
                    type="text"
                    value={tplName}
                    onChange={(e) => setTplName(e.target.value)}
                    placeholder="e.g. Board Deck Q4"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="md:col-span-5">
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Description
                  </label>
                  <input
                    type="text"
                    value={tplDesc}
                    onChange={(e) => setTplDesc(e.target.value)}
                    placeholder="Notes about colors or typography..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="md:col-span-3">
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    <span>Save Template</span>
                  </button>
                </div>
              </form>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Templates are kept in memory for this session only (nothing is stored in the browser). Use <strong>Export Backup</strong> in the toolbar to save templates and data to a file.
              </p>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {templates.map((tpl) => {
                  const isApplied = appliedTplId === tpl.id;
                  return (
                    <div
                      key={tpl.id}
                      className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-950/40"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                              {tpl.name}
                            </div>
                            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                              {tpl.description}
                            </p>
                          </div>
                          {!tpl.isBuiltIn && (
                            <button
                              type="button"
                              onClick={() => onDeleteTemplate(tpl.id)}
                              className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 cursor-pointer"
                              aria-label={`Delete template ${tpl.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5 dark:border-slate-800">
                        <div className="flex items-center gap-1">
                          {tpl.categories.slice(0, 6).map((c) => (
                            <span
                              key={c.id}
                              title={c.name}
                              className="h-3.5 w-3.5 rounded-sm border border-black/10"
                              style={{ backgroundColor: c.color }}
                            />
                          ))}
                          <span className="ml-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                            {tpl.config.fontFamily}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            onApplyTemplate(tpl);
                            setAppliedTplId(tpl.id);
                            setTimeout(() => setAppliedTplId(null), 1400);
                          }}
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                            isApplied
                              ? 'bg-emerald-600 text-white'
                              : 'border border-slate-200 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
                          }`}
                        >
                          {isApplied ? (
                            <>
                              <Check className="h-3 w-3" />
                              <span>Applied</span>
                            </>
                          ) : (
                            <span>Apply</span>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-slate-200 px-6 py-3.5 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700 cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
