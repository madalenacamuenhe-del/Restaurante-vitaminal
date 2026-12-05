export interface BrandTheme {
  primary: string;
  accent: string;
  highlight: string;
}

export const DEFAULT_BRAND_THEME: BrandTheme = {
  primary: '#542C39',
  accent: '#B45E38',
  highlight: '#D98A2B',
};

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [clampByte(r), clampByte(g), clampByte(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [r, g, b];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }

  return [h, s, l];
}

function relativeLuminance(r: number, g: number, b: number): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function mixWithColor(
  hex: string,
  targetRgb: [number, number, number],
  weight: number
): string {
  const [r, g, b] = hexToRgb(hex);
  const w = Math.max(0, Math.min(1, weight));
  return rgbToHex(
    r * (1 - w) + targetRgb[0] * w,
    g * (1 - w) + targetRgb[1] * w,
    b * (1 - w) + targetRgb[2] * w
  );
}

function ensureAccessibleButtonColor(hex: string): string {
  let [r, g, b] = hexToRgb(hex);
  // Darken slightly if too bright so white text stays >= 4.5:1 WCAG AA
  for (let i = 0; i < 12; i++) {
    const lum = relativeLuminance(r, g, b);
    const contrastWithWhite = (1.0 + 0.05) / (lum + 0.05);
    if (contrastWithWhite >= 4.2) {
      return rgbToHex(r, g, b);
    }
    r *= 0.88;
    g *= 0.88;
    b *= 0.88;
  }
  return rgbToHex(r, g, b);
}

export function applyBrandThemeToDocument(theme: BrandTheme): void {
  const root = document.documentElement;
  const primary = ensureAccessibleButtonColor(theme.primary);
  const accent = ensureAccessibleButtonColor(theme.accent);
  const primaryDark = mixWithColor(primary, [6, 18, 12], 0.42);
  const accentHover = mixWithColor(accent, [20, 8, 2], 0.24);
  const tintPrimary = mixWithColor(primary, [255, 255, 255], 0.91);
  const tintAccent = mixWithColor(accent, [255, 253, 247], 0.91);

  root.style.setProperty('--brand-primary', primary);
  root.style.setProperty('--brand-primary-dark', primaryDark);
  root.style.setProperty('--brand-accent', accent);
  root.style.setProperty('--brand-accent-hover', accentHover);
  root.style.setProperty('--brand-highlight', theme.highlight);
  root.style.setProperty('--brand-tint-primary', tintPrimary);
  root.style.setProperty('--brand-tint-accent', tintAccent);
  root.style.setProperty('--brand-on-primary', '#FFFFFF');
  root.style.setProperty('--brand-on-accent', '#FFFFFF');
}

interface ColorBucket {
  rSum: number;
  gSum: number;
  bSum: number;
  count: number;
  score: number;
  hue: number;
}

export async function extractBrandColorsFromSource(
  source: File | string
): Promise<BrandTheme> {
  const imgUrl =
    typeof source === 'string' ? source : URL.createObjectURL(source);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Não foi possível ler as cores do logótipo.'));
      el.src = imgUrl;
    });

    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return DEFAULT_BRAND_THEME;

    ctx.drawImage(img, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);

    const buckets = new Map<string, ColorBucket>();

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];

      if (a < 140) continue;
      const [h, s, l] = rgbToHsl(r, g, b);
      // Skip pure white, pure black, and very desaturated grays
      if (l > 0.92 || l < 0.08 || s < 0.18) continue;

      const key = `${Math.round(r / 24)}-${Math.round(g / 24)}-${Math.round(b / 24)}`;
      const weight = 0.5 + s * 1.5;
      const existing = buckets.get(key);
      if (existing) {
        existing.rSum += r;
        existing.gSum += g;
        existing.bSum += b;
        existing.count += 1;
        existing.score += weight;
      } else {
        buckets.set(key, {
          rSum: r,
          gSum: g,
          bSum: b,
          count: 1,
          score: weight,
          hue: h,
        });
      }
    }

    const sorted = Array.from(buckets.values()).sort((a, b) => b.score - a.score);
    if (sorted.length === 0) {
      return DEFAULT_BRAND_THEME;
    }

    const first = sorted[0];
    const primaryHex = ensureAccessibleButtonColor(
      rgbToHex(
        first.rSum / first.count,
        first.gSum / first.count,
        first.bSum / first.count
      )
    );

    const hueDiff = (h1: number, h2: number) => {
      const d = Math.abs(h1 - h2);
      return Math.min(d, 360 - d);
    };

    const second =
      sorted.find((b) => hueDiff(b.hue, first.hue) >= 35) || sorted[1];

    const accentHex = second
      ? ensureAccessibleButtonColor(
          rgbToHex(
            second.rSum / second.count,
            second.gSum / second.count,
            second.bSum / second.count
          )
        )
      : mixWithColor(primaryHex, [249, 115, 22], 0.55);

    const third = sorted.find(
      (b) =>
        hueDiff(b.hue, first.hue) >= 25 &&
        (!second || hueDiff(b.hue, second.hue) >= 25)
    );
    const highlightHex = third
      ? rgbToHex(
          third.rSum / third.count,
          third.gSum / third.count,
          third.bSum / third.count
        )
      : mixWithColor(accentHex, [255, 220, 100], 0.35);

    return {
      primary: primaryHex,
      accent: accentHex,
      highlight: highlightHex,
    };
  } finally {
    if (typeof source !== 'string') {
      URL.revokeObjectURL(imgUrl);
    }
  }
}
