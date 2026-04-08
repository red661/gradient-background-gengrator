/**
 * 色彩推荐算法测试
 * 测试色彩转换和推荐算法的正确性
 */

import {
  hexToHsl,
  hslToHex,
  generateColorRecommendations,
  getBestRecommendation,
  getHueDistance,
  isHarmonious,
  ColorHarmonyType
} from '../colorRecommendation';

describe('Color Recommendation Algorithm Tests', () => {
  
  // 测试十六进制与HSL转换
  describe('Color Conversion', () => {
    test('hexToHsl should convert red correctly', () => {
      const result = hexToHsl('#FF0000');
      expect(result.h).toBe(0);
      expect(result.s).toBe(100);
      // 允许一定的误差
      expect(result.l).toBeGreaterThanOrEqual(49);
      expect(result.l).toBeLessThanOrEqual(51);
    });

    test('hexToHsl should convert green correctly', () => {
      const result = hexToHsl('#00FF00');
      expect(result.h).toBe(120);
      expect(result.s).toBe(100);
    });

    test('hexToHsl should convert blue correctly', () => {
      const result = hexToHsl('#0000FF');
      expect(result.h).toBe(240);
      expect(result.s).toBe(100);
    });

    test('hslToHex should convert back to hex correctly', () => {
      const hex = hslToHex(0, 100, 50);
      expect(hex).toBe('#FF0000');
    });

    test('hslToHex and hexToHsl should be inverse operations', () => {
      const originalHex = '#5135FF';
      const hsl = hexToHsl(originalHex);
      const convertedHex = hslToHex(hsl.h, hsl.s, hsl.l);
      expect(convertedHex).toBe(originalHex);
    });
  });

  // 测试配色方案生成
  describe('Color Harmony Generation', () => {
    const testColor = '#5135FF'; // 蓝紫色

    test('should generate all harmony types', () => {
      const recommendations = generateColorRecommendations(testColor);
      expect(recommendations).toHaveLength(6);
      
      const types: ColorHarmonyType[] = [
        'complementary',
        'analogous',
        'splitComplementary',
        'triadic',
        'tetradic',
        'monochromatic'
      ];
      
      types.forEach(type => {
        const rec = recommendations.find(r => r.type === type);
        expect(rec).toBeDefined();
        expect(rec!.colors.length).toBeGreaterThanOrEqual(2);
      });
    });

    test('complementary colors should be 180 degrees apart', () => {
      const recommendations = generateColorRecommendations(testColor);
      const complementary = recommendations.find(r => r.type === 'complementary');
      
      expect(complementary).toBeDefined();
      expect(complementary!.colors).toHaveLength(2);
      
      const hsl1 = hexToHsl(complementary!.colors[0]);
      const hsl2 = hexToHsl(complementary!.colors[1]);
      
      const hueDiff = Math.abs(hsl1.h - hsl2.h);
      const normalizedDiff = Math.min(hueDiff, 360 - hueDiff);
      
      // 允许5度的误差
      expect(normalizedDiff).toBeGreaterThanOrEqual(175);
      expect(normalizedDiff).toBeLessThanOrEqual(185);
    });

    test('triadic colors should be 120 degrees apart', () => {
      const recommendations = generateColorRecommendations(testColor);
      const triadic = recommendations.find(r => r.type === 'triadic');
      
      expect(triadic).toBeDefined();
      expect(triadic!.colors).toHaveLength(3);
      
      const hues = triadic!.colors.map(c => hexToHsl(c).h).sort((a, b) => a - b);
      
      // 检查相邻色相之间的差异
      for (let i = 0; i < hues.length; i++) {
        const nextIndex = (i + 1) % hues.length;
        let diff = Math.abs(hues[i] - hues[nextIndex]);
        if (diff > 180) diff = 360 - diff;
        
        // 允许10度的误差
        expect(diff).toBeGreaterThanOrEqual(110);
        expect(diff).toBeLessThanOrEqual(130);
      }
    });

    test('analogous colors should be within 60 degrees', () => {
      const recommendations = generateColorRecommendations(testColor);
      const analogous = recommendations.find(r => r.type === 'analogous');
      
      expect(analogous).toBeDefined();
      expect(analogous!.colors).toHaveLength(3);
      
      const hues = analogous!.colors.map(c => hexToHsl(c).h);
      const maxHue = Math.max(...hues);
      const minHue = Math.min(...hues);
      
      // 类似色应该在60度范围内
      expect(maxHue - minHue).toBeLessThanOrEqual(60);
    });

    test('monochromatic colors should have same hue', () => {
      const recommendations = generateColorRecommendations(testColor);
      const monochromatic = recommendations.find(r => r.type === 'monochromatic');
      
      expect(monochromatic).toBeDefined();
      
      const hues = monochromatic!.colors.map(c => hexToHsl(c).h);
      const firstHue = hues[0];
      
      // 所有颜色的色相应该相同
      hues.forEach(hue => {
        expect(hue).toBe(firstHue);
      });
    });
  });

  // 测试最佳推荐
  describe('Best Recommendation', () => {
    test('should return split complementary as default', () => {
      const best = getBestRecommendation('#5135FF');
      expect(best.type).toBe('splitComplementary');
    });

    test('best recommendation should have valid colors', () => {
      const best = getBestRecommendation('#FF6B6B');
      expect(best.colors.length).toBeGreaterThanOrEqual(2);
      
      // 检查所有颜色都是有效的十六进制
      best.colors.forEach(color => {
        expect(color).toMatch(/^#[0-9A-F]{6}$/);
      });
    });
  });

  // 测试色相距离计算
  describe('Hue Distance Calculation', () => {
    test('should calculate distance between red and green', () => {
      const distance = getHueDistance('#FF0000', '#00FF00');
      expect(distance).toBe(120);
    });

    test('should calculate distance between complementary colors', () => {
      const distance = getHueDistance('#FF0000', '#00FFFF');
      expect(distance).toBe(180);
    });

    test('should return 0 for same colors', () => {
      const distance = getHueDistance('#FF0000', '#FF0000');
      expect(distance).toBe(0);
    });
  });

  // 测试和谐性判断
  describe('Harmony Check', () => {
    test('should return true for single color', () => {
      expect(isHarmonious(['#FF0000'])).toBe(true);
    });

    test('should return true for empty array', () => {
      expect(isHarmonious([])).toBe(true);
    });

    test('should return true for complementary colors', () => {
      expect(isHarmonious(['#FF0000', '#00FFFF'])).toBe(true);
    });

    test('should return false for very similar colors', () => {
      // 两个非常接近的红色
      expect(isHarmonious(['#FF0000', '#FF0001'])).toBe(false);
    });
  });

  // 测试边界情况
  describe('Edge Cases', () => {
    test('should handle black color', () => {
      const hsl = hexToHsl('#000000');
      expect(hsl.l).toBe(0);
      
      const hex = hslToHex(0, 0, 0);
      expect(hex).toBe('#000000');
    });

    test('should handle white color', () => {
      const hsl = hexToHsl('#FFFFFF');
      expect(hsl.l).toBe(100);
      
      const hex = hslToHex(0, 0, 100);
      expect(hex).toBe('#FFFFFF');
    });

    test('should handle gray colors', () => {
      const hsl = hexToHsl('#808080');
      expect(hsl.s).toBe(0);
    });

    test('should normalize hue values correctly', () => {
      // 测试色相值归一化
      const hex1 = hslToHex(370, 100, 50); // 超过360
      const hex2 = hslToHex(10, 100, 50);
      expect(hex1).toBe(hex2);

      const hex3 = hslToHex(-10, 100, 50); // 负数
      const hex4 = hslToHex(350, 100, 50);
      expect(hex3).toBe(hex4);
    });
  });
});

// 运行测试的辅助函数
export function runTests() {
  console.log('Running Color Recommendation Tests...');
  
  // 测试1: 颜色转换
  console.log('\n=== Test 1: Color Conversion ===');
  const redHsl = hexToHsl('#FF0000');
  console.log('Red (#FF0000) in HSL:', redHsl);
  console.assert(redHsl.h === 0, 'Red hue should be 0');
  console.assert(redHsl.s === 100, 'Red saturation should be 100');
  
  const backToHex = hslToHex(redHsl.h, redHsl.s, redHsl.l);
  console.log('Converted back to hex:', backToHex);
  console.assert(backToHex === '#FF0000', 'Should convert back to #FF0000');
  
  // 测试2: 配色方案生成
  console.log('\n=== Test 2: Color Harmony Generation ===');
  const recommendations = generateColorRecommendations('#5135FF');
  console.log('Generated', recommendations.length, 'recommendations');
  recommendations.forEach(rec => {
    console.log(`- ${rec.name} (${rec.type}): ${rec.colors.join(', ')}`);
  });
  
  // 测试3: 互补色验证
  console.log('\n=== Test 3: Complementary Colors ===');
  const complementary = recommendations.find(r => r.type === 'complementary');
  if (complementary) {
    const hsl1 = hexToHsl(complementary.colors[0]);
    const hsl2 = hexToHsl(complementary.colors[1]);
    const diff = Math.abs(hsl1.h - hsl2.h);
    console.log(`Complementary hues: ${hsl1.h}° and ${hsl2.h}° (diff: ${diff}°)`);
    console.assert(diff === 180 || diff === 180, 'Complementary colors should be 180° apart');
  }
  
  // 测试4: 三元色验证
  console.log('\n=== Test 4: Triadic Colors ===');
  const triadic = recommendations.find(r => r.type === 'triadic');
  if (triadic) {
    console.log('Triadic colors:', triadic.colors.join(', '));
    console.assert(triadic.colors.length === 3, 'Triadic should have 3 colors');
  }
  
  console.log('\n=== All tests completed! ===');
}

// 如果直接运行此文件，执行测试
if (typeof window !== 'undefined') {
  runTests();
}
