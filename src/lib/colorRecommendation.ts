/**
 * 色彩推荐算法模块
 * 基于色彩和谐理论实现多种配色方案生成
 */

export type ColorHarmonyType = 
  | 'complementary'      // 互补色
  | 'analogous'          // 类似色
  | 'splitComplementary' // 分裂互补色
  | 'triadic'            // 三元色
  | 'tetradic'           // 四元色
  | 'monochromatic';     // 单色系

export interface ColorRecommendation {
  type: ColorHarmonyType;
  name: string;
  description: string;
  colors: string[];
}

/**
 * 将十六进制颜色转换为HSL对象
 */
export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  // 移除#前缀
  hex = hex.replace(/^#/, '');
  
  // 解析RGB值
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

/**
 * 将HSL对象转换为十六进制颜色
 */
export function hslToHex(h: number, s: number, l: number): string {
  h = h / 360;
  s = s / 100;
  l = l / 100;
  
  let r: number, g: number, b: number;
  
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
  
  const toHex = (c: number) => {
    const hex = Math.round(c * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

/**
 * 确保色相值在0-360范围内
 */
function normalizeHue(h: number): number {
  return ((h % 360) + 360) % 360;
}

/**
 * 生成互补色方案（色轮上180°相对）
 */
function generateComplementary(baseHsl: { h: number; s: number; l: number }): string[] {
  const { h, s, l } = baseHsl;
  return [
    hslToHex(h, s, l),
    hslToHex(normalizeHue(h + 180), s, l)
  ];
}

/**
 * 生成类似色方案（色轮上相邻±30°）
 */
function generateAnalogous(baseHsl: { h: number; s: number; l: number }): string[] {
  const { h, s, l } = baseHsl;
  return [
    hslToHex(normalizeHue(h - 30), s, l),
    hslToHex(h, s, l),
    hslToHex(normalizeHue(h + 30), s, l)
  ];
}

/**
 * 生成分裂互补色方案（互补色两侧±30°）
 */
function generateSplitComplementary(baseHsl: { h: number; s: number; l: number }): string[] {
  const { h, s, l } = baseHsl;
  const complement = normalizeHue(h + 180);
  return [
    hslToHex(h, s, l),
    hslToHex(normalizeHue(complement - 30), s, l),
    hslToHex(normalizeHue(complement + 30), s, l)
  ];
}

/**
 * 生成三元色方案（色轮上等边三角形，相隔120°）
 */
function generateTriadic(baseHsl: { h: number; s: number; l: number }): string[] {
  const { h, s, l } = baseHsl;
  return [
    hslToHex(h, s, l),
    hslToHex(normalizeHue(h + 120), s, l),
    hslToHex(normalizeHue(h + 240), s, l)
  ];
}

/**
 * 生成四元色方案（两组互补色构成矩形）
 */
function generateTetradic(baseHsl: { h: number; s: number; l: number }): string[] {
  const { h, s, l } = baseHsl;
  return [
    hslToHex(h, s, l),
    hslToHex(normalizeHue(h + 90), s, l),
    hslToHex(normalizeHue(h + 180), s, l),
    hslToHex(normalizeHue(h + 270), s, l)
  ];
}

/**
 * 生成单色系方案（同一色相的不同明度和饱和度）
 */
function generateMonochromatic(baseHsl: { h: number; s: number; l: number }): string[] {
  const { h, s, l } = baseHsl;
  return [
    hslToHex(h, s, Math.max(20, l - 30)),
    hslToHex(h, Math.max(30, s - 20), l),
    hslToHex(h, s, l),
    hslToHex(h, Math.min(100, s + 10), Math.min(90, l + 20))
  ];
}

/**
 * 根据基础颜色生成所有配色方案推荐
 */
export function generateColorRecommendations(baseColor: string): ColorRecommendation[] {
  const baseHsl = hexToHsl(baseColor);
  
  return [
    {
      type: 'complementary',
      name: '互补色',
      description: '色轮上相对的两种颜色，对比最强烈，极具视觉冲击力',
      colors: generateComplementary(baseHsl)
    },
    {
      type: 'analogous',
      name: '类似色',
      description: '色轮上相邻的颜色，色彩过渡自然、柔和，营造和谐氛围',
      colors: generateAnalogous(baseHsl)
    },
    {
      type: 'splitComplementary',
      name: '分裂互补色',
      description: '主色及其互补色两侧的邻近色，保留对比但更柔和丰富',
      colors: generateSplitComplementary(baseHsl)
    },
    {
      type: 'triadic',
      name: '三元色',
      description: '色轮上等边三角形的三个颜色，画面丰富且平衡，充满活力',
      colors: generateTriadic(baseHsl)
    },
    {
      type: 'tetradic',
      name: '四元色',
      description: '两组互补色构成的矩形，色彩变化最丰富，适合创意设计',
      colors: generateTetradic(baseHsl)
    },
    {
      type: 'monochromatic',
      name: '单色系',
      description: '同一色相的不同明度和饱和度变化，极简、干净、统一',
      colors: generateMonochromatic(baseHsl)
    }
  ];
}

/**
 * 根据基础颜色获取最佳推荐（默认推荐分裂互补色，平衡性好）
 */
export function getBestRecommendation(baseColor: string): ColorRecommendation {
  const recommendations = generateColorRecommendations(baseColor);
  // 默认推荐分裂互补色，因为它既有对比又不过于强烈
  return recommendations.find(r => r.type === 'splitComplementary') || recommendations[0];
}

/**
 * 计算两个颜色在色轮上的角度差
 */
export function getHueDistance(color1: string, color2: string): number {
  const hsl1 = hexToHsl(color1);
  const hsl2 = hexToHsl(color2);
  const diff = Math.abs(hsl1.h - hsl2.h);
  return Math.min(diff, 360 - diff);
}

/**
 * 判断配色方案是否和谐（基于色彩理论规则）
 */
export function isHarmonious(colors: string[]): boolean {
  if (colors.length < 2) return true;
  
  // 检查颜色之间的角度关系
  const hues = colors.map(hexToHsl).map(hsl => hsl.h);
  
  // 计算所有颜色对的角度差
  for (let i = 0; i < hues.length; i++) {
    for (let j = i + 1; j < hues.length; j++) {
      const distance = Math.min(
        Math.abs(hues[i] - hues[j]),
        360 - Math.abs(hues[i] - hues[j])
      );
      // 如果角度差太小（<15°）或太大（>165°且<195°的互补色除外）
      if (distance < 15) return false;
    }
  }
  
  return true;
}
