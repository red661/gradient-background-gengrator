'use client';

import React, { useState, useEffect } from 'react';
import { ColorWheel } from './ColorWheel';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { 
  generateColorRecommendations, 
  getBestRecommendation,
  ColorHarmonyType,
  ColorRecommendation 
} from '@/lib/colorRecommendation';
import { 
  Palette, 
  Sparkles, 
  Check, 
  RefreshCw,
  Info,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

type SelectionMode = 'free' | 'recommendation';

interface ColorSelectorProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  maxColors?: number;
}

const harmonyTypeLabels: Record<ColorHarmonyType, string> = {
  complementary: '互补色',
  analogous: '类似色',
  splitComplementary: '分裂互补色',
  triadic: '三元色',
  tetradic: '四元色',
  monochromatic: '单色系'
};

/**
 * 色彩选择器组件
 * 集成色轮、自由选择模式和推荐选择模式
 */
export function ColorSelector({ 
  colors, 
  onColorsChange, 
  maxColors = 4 
}: ColorSelectorProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [baseColor, setBaseColor] = useState<string>('#5135FF');
  const [recommendations, setRecommendations] = useState<ColorRecommendation[]>([]);
  const [selectedHarmonyType, setSelectedHarmonyType] = useState<ColorHarmonyType>('splitComplementary');
  const [showAllRecommendations, setShowAllRecommendations] = useState(false);

  // 当基础颜色变化时生成推荐
  useEffect(() => {
    const recs = generateColorRecommendations(baseColor);
    setRecommendations(recs);
    
    // 在推荐模式下自动应用选中的配色方案
    if (mode === 'recommendation') {
      const selectedRec = recs.find(r => r.type === selectedHarmonyType);
      if (selectedRec) {
        onColorsChange(selectedRec.colors.slice(0, maxColors));
      }
    }
  }, [baseColor, mode, selectedHarmonyType, maxColors, onColorsChange]);

  // 切换模式
  const handleModeChange = (newMode: SelectionMode) => {
    setMode(newMode);
    if (newMode === 'recommendation') {
      // 切换到推荐模式时，使用当前第一个颜色作为基础色
      if (colors.length > 0) {
        setBaseColor(colors[0]);
      }
      // 自动应用推荐
      const recs = generateColorRecommendations(colors[0] || baseColor);
      const selectedRec = recs.find(r => r.type === selectedHarmonyType);
      if (selectedRec) {
        onColorsChange(selectedRec.colors.slice(0, maxColors));
      }
    }
  };

  // 处理色轮颜色选择（自由模式）
  const handleWheelColorSelect = (newColors: string[]) => {
    if (mode === 'free') {
      onColorsChange(newColors);
    } else {
      // 推荐模式下，第一个颜色作为基础色
      if (newColors.length > 0) {
        setBaseColor(newColors[0]);
      }
    }
  };

  // 随机生成基础色
  const generateRandomBaseColor = () => {
    const randomColor = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0').toUpperCase();
    setBaseColor(randomColor);
  };

  // 获取当前推荐的颜色
  const getCurrentRecommendedColors = () => {
    const rec = recommendations.find(r => r.type === selectedHarmonyType);
    return rec ? rec.colors : [];
  };

  return (
    <div className="space-y-6">
      {/* 模式切换 */}
      <div className="flex gap-2 p-1 bg-muted rounded-lg">
        <button
          onClick={() => handleModeChange('free')}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md text-sm font-medium transition-all",
            mode === 'free' 
              ? "bg-background text-foreground shadow-sm" 
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Palette className="w-4 h-4" />
          自由选择
        </button>
        <button
          onClick={() => handleModeChange('recommendation')}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md text-sm font-medium transition-all",
            mode === 'recommendation' 
              ? "bg-background text-foreground shadow-sm" 
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Sparkles className="w-4 h-4" />
          智能推荐
        </button>
      </div>

      {/* 色轮区域 */}
      <Card className="p-6">
        <ColorWheel
          selectedColors={colors}
          onColorSelect={handleWheelColorSelect}
          maxColors={maxColors}
          mode={mode}
          recommendedColors={mode === 'recommendation' ? getCurrentRecommendedColors() : []}
        />
      </Card>

      {/* 推荐模式控制面板 */}
      {mode === 'recommendation' && (
        <Card className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">基础颜色</span>
              <div 
                className="w-6 h-6 rounded-full border border-border"
                style={{ backgroundColor: baseColor }}
              />
              <span className="text-xs font-mono text-muted-foreground">{baseColor}</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={generateRandomBaseColor}
              className="h-8 px-2"
            >
              <RefreshCw className="w-4 h-4 mr-1" />
              随机
            </Button>
          </div>

          {/* 配色方案类型选择 */}
          <div className="space-y-2">
            <span className="text-sm font-medium">配色方案</span>
            <div className="grid grid-cols-2 gap-2">
              {recommendations.slice(0, showAllRecommendations ? undefined : 4).map((rec) => (
                <button
                  key={rec.type}
                  onClick={() => setSelectedHarmonyType(rec.type)}
                  className={cn(
                    "flex items-center gap-2 p-2 rounded-lg border text-left transition-all",
                    selectedHarmonyType === rec.type
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  )}
                >
                  <div className="flex -space-x-1">
                    {rec.colors.slice(0, 3).map((color, idx) => (
                      <div
                        key={idx}
                        className="w-4 h-4 rounded-full border border-white"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium truncate">
                      {harmonyTypeLabels[rec.type]}
                    </div>
                    <div className="text-[10px] text-muted-foreground truncate">
                      {rec.colors.length}色
                    </div>
                  </div>
                  {selectedHarmonyType === rec.type && (
                    <Check className="w-3 h-3 text-primary flex-shrink-0" />
                  )}
                </button>
              ))}
            </div>
            
            {recommendations.length > 4 && (
              <button
                onClick={() => setShowAllRecommendations(!showAllRecommendations)}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {showAllRecommendations ? (
                  <>
                    <ChevronUp className="w-3 h-3" />
                    收起
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3 h-3" />
                    显示全部 ({recommendations.length})
                  </>
                )}
              </button>
            )}
          </div>

          {/* 当前选中方案的描述 */}
          {recommendations.find(r => r.type === selectedHarmonyType) && (
            <div className="flex items-start gap-2 p-3 bg-muted/50 rounded-lg">
              <Info className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground">
                {recommendations.find(r => r.type === selectedHarmonyType)?.description}
              </p>
            </div>
          )}
        </Card>
      )}

      {/* 颜色预览 */}
      {colors.length > 0 && (
        <Card className="p-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">当前配色预览</span>
              <span className="text-xs text-muted-foreground">{colors.length} 色</span>
            </div>
            <div 
              className="h-16 rounded-lg border border-border"
              style={{
                background: `linear-gradient(90deg, ${colors.join(', ')})`
              }}
            />
            <div className="flex gap-2 justify-center">
              {colors.map((color, index) => (
                <div key={index} className="text-center">
                  <div
                    className="w-8 h-8 rounded-lg border border-border mx-auto"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-[10px] font-mono text-muted-foreground mt-1 block">
                    {color}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
