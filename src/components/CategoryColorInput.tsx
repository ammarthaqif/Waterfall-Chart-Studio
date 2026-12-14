import React, { useEffect, useState } from 'react';
import {
  ColorInputMode,
  formatColorByMode,
  parseColorInput,
} from '../utils/colorUtils';

interface CategoryColorInputProps {
  color: string;
  onChange: (hexColor: string) => void;
  ariaLabelPrefix?: string;
}

export const CategoryColorInput: React.FC<CategoryColorInputProps> = ({
  color,
  onChange,
  ariaLabelPrefix = 'Category',
}) => {
  const [mode, setMode] = useState<ColorInputMode>('hex');
  const [draft, setDraft] = useState(() => formatColorByMode(color, 'hex'));
  const [isEditing, setIsEditing] = useState(false);
  const [isInvalid, setIsInvalid] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      setDraft(formatColorByMode(color, mode));
      setIsInvalid(false);
    }
  }, [color, mode, isEditing]);

  const handleModeChange = (nextMode: ColorInputMode) => {
    setMode(nextMode);
    setIsEditing(false);
    setIsInvalid(false);
    setDraft(formatColorByMode(color, nextMode));
  };

  const handleDraftChange = (val: string) => {
    setDraft(val);
    const parsed = parseColorInput(val);
    if (parsed) {
      setIsInvalid(false);
      onChange(parsed);
    } else {
      setIsInvalid(true);
    }
  };

  const handleBlur = () => {
    setIsEditing(false);
    const parsed = parseColorInput(draft);
    if (parsed) {
      onChange(parsed);
      setDraft(formatColorByMode(parsed, mode));
      setIsInvalid(false);
    } else {
      setDraft(formatColorByMode(color, mode));
      setIsInvalid(false);
    }
  };

  const placeholderByMode: Record<ColorInputMode, string> = {
    hex: '#0D9488',
    rgb: '13, 148, 136',
    cmyk: '91%, 0%, 8%, 42%',
  };

  return (
    <div className="flex items-center gap-1.5">
      <select
        value={mode}
        onChange={(e) => handleModeChange(e.target.value as ColorInputMode)}
        aria-label={`${ariaLabelPrefix} color code format`}
        className="rounded border border-slate-200 bg-white px-1.5 py-1 font-mono text-[11px] font-medium text-slate-700 uppercase focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
      >
        <option value="hex">HEX</option>
        <option value="rgb">RGB</option>
        <option value="cmyk">CMYK</option>
      </select>

      <input
        type="text"
        value={draft}
        onFocus={() => setIsEditing(true)}
        onBlur={handleBlur}
        onChange={(e) => handleDraftChange(e.target.value)}
        placeholder={placeholderByMode[mode]}
        aria-label={`${ariaLabelPrefix} ${mode.toUpperCase()} color code`}
        title="Supports HEX (#0D9488), RGB (13, 148, 136), or CMYK (91%, 0%, 8%, 42%)"
        className={`min-w-0 flex-1 rounded border bg-white px-2 py-1 font-mono text-[11px] text-slate-800 focus:outline-none dark:bg-slate-900 dark:text-slate-200 ${
          isInvalid
            ? 'border-rose-500 focus:border-rose-500'
            : 'border-slate-200 focus:border-blue-500 dark:border-slate-700'
        }`}
      />
    </div>
  );
};
