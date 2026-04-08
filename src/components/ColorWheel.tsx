'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { hexToHsl, hslToHex, rgbToHsl, hexToRgb } from '@/lib/colorUtils';
import { cn } from '@/lib/utils';

interface ColorWheelProps {
  color1: string;
  color2: string;
  onColor1Change: (color: string) => void;
  onColor2Change: (color: string) => void;
  size?: number;
}

export function ColorWheel({
  color1,
  color2,
  onColor1Change,
  onColor2Change,
  size = 280,
}: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeHandle, setActiveHandle] = useState<1 | 2 | null>(null);
  const centerRef = useRef({ x: 0, y: 0 });
  const radiusRef = useRef(0);

  const getPositionFromColor = useCallback((hex: string) => {
    const hsl = hexToHsl(hex);
    const angle = (hsl.h - 90) * (Math.PI / 180);
    const saturation = hsl.s / 100;
    const radius = radiusRef.current * saturation;
    return {
      x: centerRef.current.x + radius * Math.cos(angle),
      y: centerRef.current.y + radius * Math.sin(angle),
      lightness: hsl.l,
    };
  }, []);

  const getColorFromPosition = useCallback((x: number, y: number, lightness: number) => {
    const dx = x - centerRef.current.x;
    const dy = y - centerRef.current.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const saturation = Math.min(100, (distance / radiusRef.current) * 100);
    let hue = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    if (hue < 0) hue += 360;
    return hslToHex({ h: hue, s: saturation, l: lightness });
  }, []);

  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 20;

    centerRef.current = { x: centerX, y: centerY };
    radiusRef.current = radius;

    for (let angle = 0; angle < 360; angle++) {
      const startAngle = (angle - 90) * (Math.PI / 180);
      const endAngle = (angle + 1 - 90) * (Math.PI / 180);

      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
      gradient.addColorStop(0, hslToHex({ h: angle, s: 0, l: 50 }));
      gradient.addColorStop(1, hslToHex({ h: angle, s: 100, l: 50 }));

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();
    }
  }, []);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);

    const pos1 = getPositionFromColor(color1);
    const pos2 = getPositionFromColor(color2);
    const dist1 = Math.sqrt((x - pos1.x) ** 2 + (y - pos1.y) ** 2);
    const dist2 = Math.sqrt((x - pos2.x) ** 2 + (y - pos2.y) ** 2);

    if (dist1 < 20 || dist2 < 20) {
      setActiveHandle(dist1 < dist2 ? 1 : 2);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (activeHandle === null) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);

    const dx = x - centerRef.current.x;
    const dy = y - centerRef.current.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const maxDistance = radiusRef.current;

    let clampedX = x;
    let clampedY = y;
    if (distance > maxDistance) {
      const ratio = maxDistance / distance;
      clampedX = centerRef.current.x + dx * ratio;
      clampedY = centerRef.current.y + dy * ratio;
    }

    const currentColor = activeHandle === 1 ? color1 : color2;
    const lightness = hexToHsl(currentColor).l;
    const newColor = getColorFromPosition(clampedX, clampedY, lightness);

    if (activeHandle === 1) {
      onColor1Change(newColor);
    } else {
      onColor2Change(newColor);
    }
  };

  const handleMouseUp = () => {
    setActiveHandle(null);
  };

  const handleMouseLeave = () => {
    setActiveHandle(null);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const x = (touch.clientX - rect.left) * (canvas.width / rect.width);
    const y = (touch.clientY - rect.top) * (canvas.height / rect.height);

    const pos1 = getPositionFromColor(color1);
    const pos2 = getPositionFromColor(color2);
    const dist1 = Math.sqrt((x - pos1.x) ** 2 + (y - pos1.y) ** 2);
    const dist2 = Math.sqrt((x - pos2.x) ** 2 + (y - pos2.y) ** 2);

    if (dist1 < 30 || dist2 < 30) {
      setActiveHandle(dist1 < dist2 ? 1 : 2);
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (activeHandle === null) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const x = (touch.clientX - rect.left) * (canvas.width / rect.width);
    const y = (touch.clientY - rect.top) * (canvas.height / rect.height);

    const dx = x - centerRef.current.x;
    const dy = y - centerRef.current.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const maxDistance = radiusRef.current;

    let clampedX = x;
    let clampedY = y;
    if (distance > maxDistance) {
      const ratio = maxDistance / distance;
      clampedX = centerRef.current.x + dx * ratio;
      clampedY = centerRef.current.y + dy * ratio;
    }

    const currentColor = activeHandle === 1 ? color1 : color2;
    const lightness = hexToHsl(currentColor).l;
    const newColor = getColorFromPosition(clampedX, clampedY, lightness);

    if (activeHandle === 1) {
      onColor1Change(newColor);
    } else {
      onColor2Change(newColor);
    }
  };

  const handleTouchEnd = () => {
    setActiveHandle(null);
  };

  useEffect(() => {
    drawWheel();
  }, [drawWheel]);

  const pos1 = getPositionFromColor(color1);
  const pos2 = getPositionFromColor(color2);

  return (
    <div className="relative flex flex-col items-center gap-4">
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={size}
          height={size}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="cursor-crosshair rounded-full shadow-lg"
        />
        <div
          className={cn(
            "absolute w-6 h-6 rounded-full border-4 border-white shadow-lg transform -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-110",
            activeHandle === 1 && "scale-125"
          )}
          style={{
            left: pos1.x * (size / (canvasRef.current?.width || size)),
            top: pos1.y * (size / (canvasRef.current?.height || size)),
            backgroundColor: color1,
          }}
        />
        <div
          className={cn(
            "absolute w-6 h-6 rounded-full border-4 border-white shadow-lg transform -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-110",
            activeHandle === 2 && "scale-125"
          )}
          style={{
            left: pos2.x * (size / (canvasRef.current?.width || size)),
            top: pos2.y * (size / (canvasRef.current?.height || size)),
            backgroundColor: color2,
          }}
        />
      </div>
      <div className="flex gap-4 w-full">
        <div className="flex-1 flex flex-col items-center gap-2">
          <div
            className="w-12 h-12 rounded-xl shadow-md border-2 border-border"
            style={{ backgroundColor: color1 }}
          />
          <span className="text-xs font-mono text-muted-foreground">{color1.toUpperCase()}</span>
        </div>
        <div className="flex-1 flex flex-col items-center gap-2">
          <div
            className="w-12 h-12 rounded-xl shadow-md border-2 border-border"
            style={{ backgroundColor: color2 }}
          />
          <span className="text-xs font-mono text-muted-foreground">{color2.toUpperCase()}</span>
        </div>
      </div>
    </div>
  );
}
