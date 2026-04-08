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
} from './colorRecommendation';

// 简单的测试框架
interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
}

const results: TestResult[] = [];

function test(name: string, fn: () => void) {
  try {
    fn();
    results.push({ name, passed: true });
    console.log(`✓ ${name}`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    results.push({ name, passed: false, error: errorMessage });
    console.log(`✗ ${name}`);
    console.log(`  Error: ${errorMessage}`);
  }
}

function expect(actual: unknown) {
  return {
    toBe(expected: unknown) {
      if (actual !== expected) {
        throw new Error(`Expected ${expected} but got ${actual}`);
      }
    },
    toEqual(expected: unknown) {
      if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        throw new Error(`Expected ${JSON.stringify(expected)} but got ${JSON.stringify(actual)}`);
      }
    },
    toBeGreaterThanOrEqual(expected: number) {
      if ((actual as number) < expected) {
        throw new Error(`Expected ${actual} to be >= ${expected}`);
      }
    },
    toBeLessThanOrEqual(expected: number) {
      if ((actual as number) > expected) {
        throw new Error(`Expected ${actual} to be <= ${expected}`);
      }
    },
    toHaveLength(expected: number) {
      if ((actual as { length: number }).length !== expected) {
        throw new Error(`Expected length ${expected} but got ${(actual as { length: number }).length}`);
      }
    },
    toBeDefined() {
      if (actual === undefined) {
        throw new Error(`Expected value to be defined but got undefined`);
      }
    },
    toMatch(pattern: RegExp) {
      if (!pattern.test(actual as string)) {
        throw new Error(`Expected "${actual}" to match ${pattern}`);
      }
    }
  };
}

// 测试套件
console.log('\n========== Color Recommendation Algorithm Tests ==========\n');

console.log('--- Color Conversion Tests ---');

test('hexToHsl should convert red correctly', () => {
  const result = hexToHsl('#FF0000');
  expect(result.h).toBe(0);
  expect(result.s).toBe(100);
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

console.log('\n--- Color Harmony Generation Tests ---');

const testColor = '#5135FF';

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
  });
});

test('complementary colors should have 2 colors', () => {
  const recommendations = generateColorRecommendations(testColor);
  const complementary = recommendations.find(r => r.type === 'complementary');
  expect(complementary).toBeDefined();
  expect(complementary!.colors).toHaveLength(2);
});

test('triadic colors should have 3 colors', () => {
  const recommendations = generateColorRecommendations(testColor);
  const triadic = recommendations.find(r => r.type === 'triadic');
  expect(triadic).toBeDefined();
  expect(triadic!.colors).toHaveLength(3);
});

test('monochromatic colors should have same hue', () => {
  const recommendations = generateColorRecommendations(testColor);
  const monochromatic = recommendations.find(r => r.type === 'monochromatic');
  expect(monochromatic).toBeDefined();
  
  const hues = monochromatic!.colors.map(c => hexToHsl(c).h);
  const firstHue = hues[0];
  
  hues.forEach(hue => {
    expect(hue).toBe(firstHue);
  });
});

console.log('\n--- Best Recommendation Tests ---');

test('should return split complementary as default', () => {
  const best = getBestRecommendation('#5135FF');
  expect(best.type).toBe('splitComplementary');
});

test('best recommendation should have valid colors', () => {
  const best = getBestRecommendation('#FF6B6B');
  expect(best.colors.length).toBeGreaterThanOrEqual(2);
  
  best.colors.forEach(color => {
    expect(color).toMatch(/^#[0-9A-F]{6}$/);
  });
});

console.log('\n--- Hue Distance Tests ---');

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

console.log('\n--- Harmony Check Tests ---');

test('should return true for single color', () => {
  expect(isHarmonious(['#FF0000'])).toBe(true);
});

test('should return true for empty array', () => {
  expect(isHarmonious([])).toBe(true);
});

test('should return true for complementary colors', () => {
  expect(isHarmonious(['#FF0000', '#00FFFF'])).toBe(true);
});

console.log('\n--- Edge Cases Tests ---');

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

// 打印测试结果汇总
console.log('\n========== Test Summary ==========');
const passed = results.filter(r => r.passed).length;
const failed = results.filter(r => !r.passed).length;
console.log(`Total: ${results.length}`);
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);

if (failed > 0) {
  console.log('\nFailed tests:');
  results.filter(r => !r.passed).forEach(r => {
    console.log(`  - ${r.name}: ${r.error}`);
  });
}

console.log('\n===================================\n');

// 导出测试结果供其他模块使用
export { results };
