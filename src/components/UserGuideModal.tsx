import React from 'react';
import {
  BookOpen,
  ClipboardPaste,
  Download,
  FileDown,
  Palette,
  PanelLeft,
  SlidersHorizontal,
  Type,
  X,
} from 'lucide-react';

interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UserGuideModal: React.FC<UserGuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const sections = [
    {
      icon: <ClipboardPaste className="h-4 w-4 text-blue-600 dark:text-blue-400" />,
      title: '01. Paste Spreadsheet Data & Map Columns',
      steps: [
        'Copy cells from Excel, Google Sheets, CSV, or Markdown tables.',
        'Press Ctrl+V / Cmd+V anywhere on the canvas or click Data Input (Paste).',
        'Choose which column is Bar Label (X-Axis), Numeric Value, Category / Color Group, or Row Type (Total / Delta), then click Apply & Generate Chart.',
        'Accounting negatives like ($1,250) and currency prefixes are parsed automatically.',
      ],
    },
    {
      icon: <PanelLeft className="h-4 w-4 text-blue-600 dark:text-blue-400" />,
      title: '02. Edit & Reorder Data Rows',
      steps: [
        'Click Data Rows in the toolbar, the collapsed Data Rows edge ribbon on the left of the chart, or any bar on the chart to open the row editor.',
        'Use the Up and Down arrows beside each row to change the waterfall sequence.',
        'Mark starting balances, subtotals, or ending bars as Total, and enable Auto to compute running balances automatically.',
      ],
    },
    {
      icon: <Palette className="h-4 w-4 text-blue-600 dark:text-blue-400" />,
      title: '03. Custom Categories & Color Codes (HEX / RGB / CMYK)',
      steps: [
        'Open Settings → Categories & Colors to customize existing categories or create new ones.',
        'Use the color picker, quick swatches, or switch the color format selector between HEX (#0D9488), RGB (13, 148, 136), and CMYK (91%, 0%, 8%, 42%).',
        'Choose Floating Delta for variance steps or Anchored Total for baseline and summary bars.',
      ],
    },
    {
      icon: <Type className="h-4 w-4 text-blue-600 dark:text-blue-400" />,
      title: '04. Click-to-Edit Labels & Typography',
      steps: [
        'Click directly on the chart Title, Subtitle, X-Axis Label, or Y-Axis Label on the chart canvas to edit their text and font sizes in a popup modal.',
        'If a label is cleared, hover over the chart canvas and click + Title, + Subtitle, + X Label, + Y Label, or Edit Labels in the top-right corner.',
        'Use Settings → Style & Typography to adjust font family, tick/bar value sizes, number prefixes/suffixes, gridlines, bridges, and Light/Dark/Transparent canvas themes.',
      ],
    },
    {
      icon: <SlidersHorizontal className="h-4 w-4 text-blue-600 dark:text-blue-400" />,
      title: '05. Templates, Backups & PNG Export',
      steps: [
        'Save reusable category palettes and typography settings in Settings → Templates.',
        'Choose 1x, 2x, or 3x resolution and click Export PNG (or Copy PNG) to download or paste crisp high-DPI images into slides and reports.',
        'No data is stored in browser storage. Use Export Backup to download a complete .json file (rows, categories, styles, and templates) and Import Backup anytime to resume editing.',
      ],
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-guide-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="user-guide-modal-title"
                className="text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                Waterfall Chart Studio — User Guide
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Everything runs locally in memory with zero browser storage. Export backups anytime for future editing.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close user guide"
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 divide-y divide-slate-100 overflow-y-auto px-6 py-2 dark:divide-slate-800">
          {sections.map((section) => (
            <section key={section.title} className="py-4">
              <div className="flex items-center gap-2">
                {section.icon}
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {section.title}
                </h3>
              </div>
              <ul className="mt-2.5 space-y-1.5 pl-6 text-xs leading-relaxed text-slate-600 dark:text-slate-300 list-disc">
                {section.steps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ul>
            </section>
          ))}

          {/* Quick Reference Bar */}
          <section className="py-4">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Quick Actions Summary
            </h3>
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3 text-xs text-slate-600 dark:text-slate-400">
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <div className="flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100">
                  <ClipboardPaste className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                  <span>Ctrl+V / Cmd+V</span>
                </div>
                <p className="mt-1 text-[11px]">
                  Paste spreadsheet rows anywhere on the canvas to map columns.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <div className="flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100">
                  <FileDown className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                  <span>JSON Backup</span>
                </div>
                <p className="mt-1 text-[11px]">
                  Save and restore rows, categories, styles, and templates in one file.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <div className="flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100">
                  <Download className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                  <span>PNG Export</span>
                </div>
                <p className="mt-1 text-[11px]">
                  Download or copy 1x–3x high-DPI images in Light, Dark, or Transparent mode.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 px-6 py-3.5 dark:border-slate-800">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Waterfall Chart Studio · Developed by Ammar Thaqif
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700 cursor-pointer"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
