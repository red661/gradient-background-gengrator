'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { hexToHsl, hslToHex } from '@/lib/colorRecommendation';

interface ColorWheelProps {
  selectedColors: string[];
  onColorSelect: (colors: string[]) => void;
  maxColors?: number;
  mode: 'free' | 'recommendation';
  recommendedColors?: string[];
}

/**
 * 色轮组件
 * 支持自由选择和推荐模式
 */
export function ColorWheel({
  selectedColors,
  onColorSelect,
  maxColors = 4,
  mode,
  recommendedColors = []
}: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredHue, setHoveredHue] = useState<number | null>(null);
  const [wheelCenter, setWheelCenter] = useState({ x: 0, y: 0 });
  const [wheelRadius, setWheelRadius] = useState(0);

  const WHEEL_SIZE = 280;
  const INNER_RADIUS = 40;

  // 初始化画布
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = WHEEL_SIZE / 2;
    const centerY = WHEEL_SIZE / 2;
    const radius = (WHEEL_SIZE - 40) / 2;

    setWheelCenter({ x: centerX, y: centerY });
    setWheelRadius(radius);

    // 清空画布
    ctx.clearRect(0, 0, WHEEL_SIZE, WHEEL_SIZE);

    // 绘制色轮
    for (let angle = 0; angle < 360; angle++) {
      const startAngle = ((angle - 1) * Math.PI) / 180;
      const endAngle = (angle * Math.PI) / 180;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = `hsl(${angle}, 100%, 50%)`;
      ctx.fill();
    }

    // 绘制内圆（白色到透明的饱和度渐变）
    const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    gradient.addColorStop(0, 'white');
    gradient.addColorStop(INNER_RADIUS / radius, 'white');
    gradient.addColorStop(1, 'transparent');
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // 绘制边框
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 在推荐模式下绘制推荐区域高亮
    if (mode === 'recommendation' && recommendedColors.length > 0) {
      recommendedColors.forEach((color, index) => {
        const hsl = hexToHsl(color);
        const angle = (hsl.h * Math.PI) / 180;
        const x = centerX + Math.cos(angle) * (radius * 0.7);
        const y = centerY + Math.sin(angle) * (radius * 0.7);
        
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    }
  }, [mode, recommendedColors]);

  // 获取鼠标位置对应的颜色
  const getColorAtPosition = useCallback((clientX: number, clientY: number): string | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const dx = x - wheelCenter.x;
    const dy = y - wheelCenter.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // 检查是否在色轮范围内
    if (distance < INNER_RADIUS || distance > wheelRadius) {
      return null;
    }

    // 计算色相（角度）
    let angle = Math.atan2(dy, dx) * (180 / Math.PI);
    angle = (angle + 360) % 360;

    // 计算饱和度（基于距离中心的远近）
    const saturation = Math.min(100, Math.max(0, (distance - INNER_RADIUS) / (wheelRadius - INNER_RADIUS) * 100));
    
    // 固定亮度为50%以获得最鲜艳的颜色
    return hslToHex(Math.round(angle), Math.round(saturation), 50);
  }, [wheelCenter, wheelRadius]);

  // 处理鼠标/触摸事件
  const handleInteraction = useCallback((clientX: number, clientY: number) => {
    const color = getColorAtPosition(clientX, clientY);
    if (!color) return;

    const hsl = hexToHsl(color);
    setHoveredHue(hsl.h);

    if (isDragging && mode === 'free') {
      // 自由模式：添加或更新颜色
      if (selectedColors.length < maxColors) {
        if (!selectedColors.includes(color)) {
          onColorSelect([...selectedColors, color]);
        }
      }
    }
  }, [getColorAtPosition, isDragging, mode, selectedColors, maxColors, onColorSelect]);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    handleInteraction(e.clientX, e.clientY);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    handleInteraction(e.clientX, e.clientY);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
    setHoveredHue(null);
  };

  const handleClick = (e: React.MouseEvent) => {
    if (mode === 'free') {
      const color = getColorAtPosition(e.clientX, e.clientY);
      if (color && selectedColors.length < maxColors && !selectedColors.includes(color)) {
        onColorSelect([...selectedColors, color]);
      }
    }
  };

  // 移除已选颜色
  const removeColor = (index: number) => {
    const newColors = selectedColors.filter((_, i) => i !== index);
    onColorSelect(newColors);
  };

  // 清空所有颜色
  const clearColors = () => {
    onColorSelect([]);
  };

  // 应用推荐颜色
  const applyRecommendedColors = () => {
    if (recommendedColors.length > 0) {
      onColorSelect(recommendedColors.slice(0, maxColors));
    }
  };

  return (
    <div className="flex flex-col items-center gap-6">
      {/* 色轮画布 */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={WHEEL_SIZE}
          height={WHEEL_SIZE}
          className={cn(
            "cursor-crosshair rounded-full shadow-lg",
            mode === 'free' ? "cursor-crosshair" : "cursor-pointer"
          )}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          onClick={handleClick}
        />
        
        {/* 中心指示器 */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-md border-2 border-gray-200 flex items-center justify-center">
          <div 
            className="w-4 h-4 rounded-full"
            style={{ backgroundColor: hoveredHue !== null ? hslToHex(hoveredHue, 100, 50) : '#ccc' }}
          />
        </div>

        {/* 已选颜色指示点 */}
        {selectedColors.map((color, index) => {
          const hsl = hexToHsl(color);
          const angle = (hsl.h * Math.PI) / 180;
          const distance = INNER_RADIUS + (hsl.s / 100) * (wheelRadius - INNER_RADIUS);
          const x = wheelCenter.x + Math.cos(angle) * distance;
          const y = wheelCenter.y + Math.sin(angle) * distance;

          return (
            <div
              key={index}
              className="absolute w-6 h-6 rounded-full border-2 border-white shadow-md cursor-pointer hover:scale-110 transition-transform"
              style={{
                backgroundColor: color,
                left: x - 12,
                top: y - 12,
                zIndex: 10
              }}
              onClick={(e) => {
                e.stopPropagation();
                removeColor(index);
              }}
              title={`点击移除 ${color}`}
            />
          );
        })}
      </div>

      {/* 已选颜色展示 */}
      <div className="w-full space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">
            已选颜色 ({selectedColors.length}/{maxColors})
          </span>
          {selectedColors.length > 0 && (
            <button
              onClick={clearColors}
              className="text-xs text-destructive hover:text-destructive/80 transition-colors"
            >
              清空
            </button>
          )}
        </div>
        
        <div className="flex flex-wrap gap-2">
          {selectedColors.length === 0 ? (
            <span className="text-sm text-muted-foreground italic">
              {mode === 'free' ? '点击色轮选择颜色' : '选择主色后查看推荐'}
            </span>
          ) : (
            selectedColors.map((color, index) => (
              <div
                key={index}
                className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-full border border-border"
              >
                <div
                  className="w-4 h-4 rounded-full border border-border"
                  style={{ backgroundColor: color }}
                />
                <span className="text-xs font-mono">{color}</span>
                <button
                  onClick={() => removeColor(index)}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                >
                  ×
                </button>
              </div>
            ))
          )}
        </div>

        {/* 推荐模式下的应用按钮 */}
        {mode === 'recommendation' && recommendedColors.length > 0 && (
          <button
            onClick={applyRecommendedColors}
            className="w-full py-2 px-4 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            应用推荐配色 ({recommendedColors.length} 色)
          </button>
        )}
      </div>
    </div>
  );
}
