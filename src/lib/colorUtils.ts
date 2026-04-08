export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface ColorRecommendation {
  complementary: string;
  splitComplementary: [string, string];
  triadic: [string, string];
  analogous: [string, string];
  tetradic: [string, string, string];
}

export function hexToRgb(hex: string): RGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) {
    throw new Error('Invalid hex color');
  }
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
}

export function rgbToHex(rgb: RGB): string {
  const toHex = (n: number) => {
    const hex = Math.round(Math.max(0, Math.min(255, n))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

export function rgbToHsl(rgb: RGB): HSL {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h = h / 6;
  }

  return {
    h: h * 360,
    s: s * 100,
    l: l * 100,
  };
}

export function hslToRgb(hsl: HSL): RGB {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  };
}

export function hexToHsl(hex: string): HSL {
  return rgbToHsl(hexToRgb(hex));
}

export function hslToHex(hsl: HSL): string {
  return rgbToHex(hslToRgb(hsl));
}

export function getComplementaryColor(hex: string): string {
  const hsl = hexToHsl(hex);
  const complementaryHsl = {
    h: (hsl.h + 180) % 360,
    s: hsl.s,
    l: hsl.l,
  };
  return hslToHex(complementaryHsl);
}

export function getSplitComplementaryColors(hex: string): [string, string] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex({ h: (hsl.h + 150) % 360, s: hsl.s, l: hsl.l }),
    hslToHex({ h: (hsl.h + 210) % 360, s: hsl.s, l: hsl.l }),
  ];
}

export function getTriadicColors(hex: string): [string, string] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex({ h: (hsl.h + 120) % 360, s: hsl.s, l: hsl.l }),
    hslToHex({ h: (hsl.h + 240) % 360, s: hsl.s, l: hsl.l }),
  ];
}

export function getAnalogousColors(hex: string): [string, string] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex({ h: (hsl.h + 30) % 360, s: hsl.s, l: hsl.l }),
    hslToHex({ h: (hsl.h + 330) % 360, s: hsl.s, l: hsl.l }),
  ];
}

export function getTetradicColors(hex: string): [string, string, string] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex({ h: (hsl.h + 60) % 360, s: hsl.s, l: hsl.l }),
    hslToHex({ h: (hsl.h + 180) % 360, s: hsl.s, l: hsl.l }),
    hslToHex({ h: (hsl.h + 240) % 360, s: hsl.s, l: hsl.l }),
  ];
}

export function getColorRecommendations(hex: string): ColorRecommendation {
  return {
    complementary: getComplementaryColor(hex),
    splitComplementary: getSplitComplementaryColors(hex),
    triadic: getTriadicColors(hex),
    analogous: getAnalogousColors(hex),
    tetradic: getTetradicColors(hex),
  };
}

export function getBestColorCombination(hex: string): string {
  return getComplementaryColor(hex);
}

export function lightenColor(hex: string, percent: number): string {
  const hsl = hexToHsl(hex);
  hsl.l = Math.min(100, hsl.l + percent);
  return hslToHex(hsl);
}

export function darkenColor(hex: string, percent: number): string {
  const hsl = hexToHsl(hex);
  hsl.l = Math.max(0, hsl.l - percent);
  return hslToHex(hsl);
}

export function saturateColor(hex: string, percent: number): string {
  const hsl = hexToHsl(hex);
  hsl.s = Math.min(100, hsl.s + percent);
  return hslToHex(hsl);
}

export function desaturateColor(hex: string, percent: number): string {
  const hsl = hexToHsl(hex);
  hsl.s = Math.max(0, hsl.s - percent);
  return hslToHex(hsl);
}
