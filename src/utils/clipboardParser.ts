import { ColumnRole, DelimiterType, ParsedClipboardData } from '../types/chart';

export function detectDelimiter(text: string): Exclude<DelimiterType, 'auto'> {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 10);

  if (lines.length === 0) return 'tab';

  const candidates: Array<{ type: Exclude<DelimiterType, 'auto'>; char: string }> = [
    { type: 'tab', char: '\t' },
    { type: 'comma', char: ',' },
    { type: 'semicolon', char: ';' },
    { type: 'pipe', char: '|' },
  ];

  let bestType: Exclude<DelimiterType, 'auto'> = 'tab';
  let bestScore = -1;

  for (const candidate of candidates) {
    const counts = lines.map((line) => line.split(candidate.char).length - 1);
    const total = counts.reduce((acc, c) => acc + c, 0);
    if (total === 0) continue;

    // Reward consistent column counts across lines
    const first = counts[0];
    const consistent = counts.filter((c) => c === first && c > 0).length;
    const score = total + consistent * 5;

    if (score > bestScore) {
      bestScore = score;
      bestType = candidate.type;
    }
  }

  return bestType;
}

function splitCsvLine(line: string, delimiterChar: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiterChar && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function isMarkdownDividerRow(cells: string[]): boolean {
  return cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c.trim()));
}

export function parseClipboardText(
  rawText: string,
  delimiterPreference: DelimiterType = 'auto'
): ParsedClipboardData {
  const cleaned = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  const detectedDelimiter =
    delimiterPreference === 'auto' ? detectDelimiter(cleaned) : delimiterPreference;

  const delimiterMap: Record<Exclude<DelimiterType, 'auto'>, string> = {
    tab: '\t',
    comma: ',',
    semicolon: ';',
    pipe: '|',
  };
  const sepChar = delimiterMap[detectedDelimiter];

  const rawLines = cleaned
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);

  let parsedRows = rawLines.map((line) => {
    let cells = splitCsvLine(line, sepChar);
    if (detectedDelimiter === 'pipe') {
      if (cells[0] === '') cells = cells.slice(1);
      if (cells[cells.length - 1] === '') cells = cells.slice(0, -1);
    }
    return cells;
  });

  if (detectedDelimiter === 'pipe') {
    parsedRows = parsedRows.filter((cells) => !isMarkdownDividerRow(cells));
  }

  // Normalize column count across all rows
  const maxCols = parsedRows.reduce((max, row) => Math.max(max, row.length), 0);
  const normalizedRows = parsedRows.map((row) => {
    const copy = [...row];
    while (copy.length < maxCols) copy.push('');
    return copy;
  });

  const hasHeaderRow = guessHasHeaderRow(normalizedRows);

  return {
    rawText,
    detectedDelimiter,
    rows: normalizedRows,
    hasHeaderRow,
  };
}

export function parseNumericValue(raw: string): number | null {
  if (!raw) return null;
  let str = raw.trim();
  if (!str || str === '-' || str === '—' || str.toLowerCase() === 'n/a') return null;

  // Accounting negative format e.g. ($1,250.50)
  let isNegative = false;
  if (/^\(.*\)$/.test(str)) {
    isNegative = true;
    str = str.slice(1, -1).trim();
  }

  // Strip currency symbols, spaces, commas, percent sign
  str = str.replace(/[$€£¥₹,\s%]/g, '');

  // Handle explicit leading minus or plus
  if (str.startsWith('-')) {
    isNegative = !isNegative;
    str = str.slice(1);
  } else if (str.startsWith('+')) {
    str = str.slice(1);
  }

  if (!str) return null;

  const num = Number(str);
  if (!Number.isFinite(num)) return null;

  return isNegative ? -num : num;
}

function guessHasHeaderRow(rows: string[][]): boolean {
  if (rows.length < 2) return false;
  const firstRow = rows[0];
  const secondRow = rows[1];

  const firstRowNumericCount = firstRow.filter((cell) => parseNumericValue(cell) !== null).length;
  const secondRowNumericCount = secondRow.filter((cell) => parseNumericValue(cell) !== null).length;

  if (firstRowNumericCount === 0 && secondRowNumericCount > 0) {
    return true;
  }

  const headerKeywords = ['label', 'category', 'item', 'name', 'metric', 'value', 'amount', 'delta', 'type', 'total'];
  const matchesHeaderWord = firstRow.some((cell) =>
    headerKeywords.some((kw) => cell.toLowerCase().includes(kw))
  );
  return matchesHeaderWord && firstRowNumericCount <= secondRowNumericCount;
}

export function guessColumnMappings(rows: string[][], hasHeaderRow: boolean): ColumnRole[] {
  if (rows.length === 0) return [];
  const colCount = rows[0].length;
  const sampleRows = hasHeaderRow ? rows.slice(1, 15) : rows.slice(0, 15);
  const headers = hasHeaderRow ? rows[0].map((h) => h.toLowerCase()) : [];

  const roles: ColumnRole[] = Array(colCount).fill('ignore');

  // Score each column for numeric values
  const numericRatios = Array.from({ length: colCount }, (_, colIdx) => {
    const nonEmpty = sampleRows.map((r) => r[colIdx] ?? '').filter((v) => v.trim() !== '');
    if (nonEmpty.length === 0) return 0;
    const numericCount = nonEmpty.filter((v) => parseNumericValue(v) !== null).length;
    return numericCount / nonEmpty.length;
  });

  // 1. Identify Value column
  let valueColIdx = -1;
  for (let i = 0; i < colCount; i++) {
    const h = headers[i] || '';
    if (
      numericRatios[i] >= 0.5 &&
      (h.includes('value') || h.includes('amount') || h.includes('delta') || h.includes('change') || h.includes('usd') || h.includes('impact'))
    ) {
      valueColIdx = i;
      break;
    }
  }
  if (valueColIdx === -1) {
    let bestRatio = 0;
    for (let i = 0; i < colCount; i++) {
      if (numericRatios[i] > bestRatio && numericRatios[i] >= 0.4) {
        bestRatio = numericRatios[i];
        valueColIdx = i;
      }
    }
  }
  if (valueColIdx !== -1) {
    roles[valueColIdx] = 'value';
  }

  // 2. Identify Label column
  let labelColIdx = -1;
  for (let i = 0; i < colCount; i++) {
    if (roles[i] !== 'ignore') continue;
    const h = headers[i] || '';
    if (
      h.includes('label') ||
      h.includes('item') ||
      h.includes('name') ||
      h.includes('step') ||
      h.includes('driver') ||
      h.includes('metric') ||
      h.includes('account')
    ) {
      labelColIdx = i;
      break;
    }
  }
  if (labelColIdx === -1) {
    for (let i = 0; i < colCount; i++) {
      if (roles[i] === 'ignore' && numericRatios[i] < 0.5) {
        labelColIdx = i;
        break;
      }
    }
  }
  if (labelColIdx === -1) {
    for (let i = 0; i < colCount; i++) {
      if (roles[i] === 'ignore') {
        labelColIdx = i;
        break;
      }
    }
  }
  if (labelColIdx !== -1) {
    roles[labelColIdx] = 'label';
  }

  // 3. Identify Category / Row Type columns if 3+ columns exist
  for (let i = 0; i < colCount; i++) {
    if (roles[i] !== 'ignore') continue;
    const h = headers[i] || '';
    const sampleVals = sampleRows.map((r) => (r[i] || '').toLowerCase());

    if (
      h.includes('type') ||
      h.includes('total') ||
      sampleVals.some((v) => v === 'total' || v === 'subtotal' || v === 'base')
    ) {
      roles[i] = 'rowType';
      continue;
    }

    if (
      h.includes('category') ||
      h.includes('group') ||
      h.includes('class') ||
      h.includes('tag') ||
      numericRatios[i] < 0.3
    ) {
      // Only auto-assign category once
      if (!roles.includes('category')) {
        roles[i] = 'category';
      }
    }
  }

  return roles;
}

export function isRowTypeTotal(raw: string): boolean {
  const val = raw.trim().toLowerCase();
  return (
    val === 'total' ||
    val === 'subtotal' ||
    val === 'sub-total' ||
    val === 'base' ||
    val === 'start' ||
    val === 'end' ||
    val === 'net' ||
    val === 'summary' ||
    val === 'yes' ||
    val === 'true' ||
    val === '1'
  );
}
