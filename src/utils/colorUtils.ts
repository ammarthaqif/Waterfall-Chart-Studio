export type ColorInputMode = 'hex' | 'rgb' | 'cmyk';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface CmykColor {
  c: number;
  m: number;
  y: number;
  k: number;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function normalizeHex(hex: string): string | null {
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((ch) => ch + ch)
      .join('')
      .toUpperCase();
    return `#${expanded}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return null;
}

export function hexToRgb(hex: string): RgbColor {
  const norm = normalizeHex(hex) || '#000000';
  const num = parseInt(norm.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const rr = clamp(Math.round(r), 0, 255).toString(16).padStart(2, '0');
  const gg = clamp(Math.round(g), 0, 255).toString(16).padStart(2, '0');
  const bb = clamp(Math.round(b), 0, 255).toString(16).padStart(2, '0');
  return `#${rr}${gg}${bb}`.toUpperCase();
}

export function rgbToCmyk(r: number, g: number, b: number): CmykColor {
  const rn = clamp(r, 0, 255) / 255;
  const gn = clamp(g, 0, 255) / 255;
  const bn = clamp(b, 0, 255) / 255;

  const k = 1 - Math.max(rn, gn, bn);
  if (k >= 1 - 1e-6) {
    return { c: 0, m: 0, y: 0, k: 100 };
  }

  const c = (1 - rn - k) / (1 - k);
  const m = (1 - gn - k) / (1 - k);
  const y = (1 - bn - k) / (1 - k);

  return {
    c: Math.round(c * 100),
    m: Math.round(m * 100),
    y: Math.round(y * 100),
    k: Math.round(k * 100),
  };
}

export function cmykToRgb(c: number, m: number, y: number, k: number): RgbColor {
  const cn = clamp(c, 0, 100) / 100;
  const mn = clamp(m, 0, 100) / 100;
  const yn = clamp(y, 0, 100) / 100;
  const kn = clamp(k, 0, 100) / 100;

  return {
    r: Math.round(255 * (1 - cn) * (1 - kn)),
    g: Math.round(255 * (1 - mn) * (1 - kn)),
    b: Math.round(255 * (1 - yn) * (1 - kn)),
  };
}

export function formatColorByMode(hex: string, mode: ColorInputMode): string {
  const norm = normalizeHex(hex) || '#000000';
  if (mode === 'hex') return norm;

  const { r, g, b } = hexToRgb(norm);
  if (mode === 'rgb') {
    return `${r}, ${g}, ${b}`;
  }

  const { c, m, y, k } = rgbToCmyk(r, g, b);
  return `${c}%, ${m}%, ${y}%, ${k}%`;
}

export function parseColorInput(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // 1. Check HEX (#RGB, #RRGGBB, or 6-char hex without #)
  if (trimmed.startsWith('#') || /^[0-9a-fA-F]{6}$/.test(trimmed)) {
    return normalizeHex(trimmed);
  }

  // 2. Check RGB: rgb(r, g, b) or 3 numeric tokens
  const rgbFuncMatch = trimmed.match(
    /^rgba?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})(?:\s*[,/]\s*[\d.]+%?)?\s*\)$/i
  );
  if (rgbFuncMatch) {
    const r = Number(rgbFuncMatch[1]);
    const g = Number(rgbFuncMatch[2]);
    const b = Number(rgbFuncMatch[3]);
    if (r <= 255 && g <= 255 && b <= 255) {
      return rgbToHex(r, g, b);
    }
    return null;
  }

  // 3. Check CMYK: cmyk(c, m, y, k) or 4 numeric tokens
  const cmykFuncMatch = trimmed.match(
    /^cmyk\(\s*([\d.]+)%?\s*[,\s]\s*([\d.]+)%?\s*[,\s]\s*([\d.]+)%?\s*[,\s]\s*([\d.]+)%?\s*\)$/i
  );
  if (cmykFuncMatch) {
    const vals = [
      Number(cmykFuncMatch[1]),
      Number(cmykFuncMatch[2]),
      Number(cmykFuncMatch[3]),
      Number(cmykFuncMatch[4]),
    ];
    const hasDecimalRatio = vals.every((v) => v <= 1) && cmykFuncMatch.slice(1).some((s) => s.includes('.'));
    const scaled = hasDecimalRatio ? vals.map((v) => v * 100) : vals;
    if (scaled.every((v) => Number.isFinite(v) && v >= 0 && v <= 100)) {
      const { r, g, b } = cmykToRgb(scaled[0], scaled[1], scaled[2], scaled[3]);
      return rgbToHex(r, g, b);
    }
    return null;
  }

  // 4. Bare comma/space separated numbers (3 -> RGB, 4 -> CMYK)
  const parts = trimmed
    .split(/[\s,]+/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length === 3 && parts.every((p) => /^\d{1,3}$/.test(p))) {
    const [r, g, b] = parts.map(Number);
    if (r <= 255 && g <= 255 && b <= 255) {
      return rgbToHex(r, g, b);
    }
  }

  if (parts.length === 4 && parts.every((p) => /^[\d.]+%?$/.test(p))) {
    const rawStrings = parts.map((p) => p.replace(/%$/, ''));
    const vals = rawStrings.map(Number);
    const hasPercent = parts.some((p) => p.endsWith('%'));
    const hasDecimalRatio = !hasPercent && vals.every((v) => v <= 1) && rawStrings.some((s) => s.includes('.'));
    const scaled = hasDecimalRatio ? vals.map((v) => v * 100) : vals;

    if (scaled.every((v) => Number.isFinite(v) && v >= 0 && v <= 100)) {
      const { r, g, b } = cmykToRgb(scaled[0], scaled[1], scaled[2], scaled[3]);
      return rgbToHex(r, g, b);
    }
  }

  return null;
}
