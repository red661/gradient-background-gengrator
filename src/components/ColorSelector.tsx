'use client';

import { useState, useEffect } from 'react';
import { ColorWheel } from './ColorWheel';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  getComplementaryColor,
  getSplitComplementaryColors,
  getTriadicColors,
  getAnalogousColors,
  getColorRecommendations,
  hexToHsl,
  hslToHex,
} from '@/lib/colorUtils';
import { RefreshCw, Palette, Sparkles, Sliders } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ColorSelectorProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
}

type SelectionMode = 'free' | 'recommended';
type RecommendationType = 'complementary' | 'split' | 'triadic' | 'analogous';

export function ColorSelector({ colors, onColorsChange }: ColorSelectorProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [primaryColor, setPrimaryColor] = useState<string>(colors[0] || '#5135FF');
  const [secondaryColor, setSecondaryColor] = useState<string>(colors[1] || '#FF5828');
  const [recommendationType, setRecommendationType] = useState<RecommendationType>('complementary');
  const [lightness1, setLightness1] = useState<number>(50);
  const [lightness2, setLightness2] = useState<number>(50);

  useEffect(() => {
    if (colors.length >= 1) {
      setPrimaryColor(colors[0]);
      setLightness1(hexToHsl(colors[0]).l);
    }
    if (colors.length >= 2) {
      setSecondaryColor(colors[1]);
      setLightness2(hexToHsl(colors[1]).l);
    }
  }, [colors]);

  useEffect(() => {
    if (mode === 'recommended') {
      updateRecommendation();
    }
  }, [primaryColor, recommendationType]);

  const updateRecommendation = () => {
    let newSecondaryColor: string;
    switch (recommendationType) {
      case 'complementary':
        newSecondaryColor = getComplementaryColor(primaryColor);
        break;
      case 'split':
        newSecondaryColor = getSplitComplementaryColors(primaryColor)[0];
        break;
      case 'triadic':
        newSecondaryColor = getTriadicColors(primaryColor)[0];
        break;
      case 'analogous':
        newSecondaryColor = getAnalogousColors(primaryColor)[0];
        break;
    }
    setSecondaryColor(newSecondaryColor);
    setLightness2(hexToHsl(newSecondaryColor).l);
  };

  const handlePrimaryColorChange = (color: string) => {
    const hsl = hexToHsl(color);
    const adjustedHsl = { ...hsl, l: lightness1 };
    const adjustedColor = hslToHex(adjustedHsl);
    setPrimaryColor(adjustedColor);
    updateColors(adjustedColor, secondaryColor);
  };

  const handleSecondaryColorChange = (color: string) => {
    if (mode === 'free') {
      const hsl = hexToHsl(color);
      const adjustedHsl = { ...hsl, l: lightness2 };
      const adjustedColor = hslToHex(adjustedHsl);
      setSecondaryColor(adjustedColor);
      updateColors(primaryColor, adjustedColor);
    }
  };

  const handleLightness1Change = (value: number) => {
    setLightness1(value);
    const hsl = hexToHsl(primaryColor);
    const adjustedColor = hslToHex({ ...hsl, l: value });
    setPrimaryColor(adjustedColor);
    updateColors(adjustedColor, secondaryColor);
  };

  const handleLightness2Change = (value: number) => {
    setLightness2(value);
    const hsl = hexToHsl(secondaryColor);
    const adjustedColor = hslToHex({ ...hsl, l: value });
    setSecondaryColor(adjustedColor);
    updateColors(primaryColor, adjustedColor);
  };

  const updateColors = (color1: string, color2: string) => {
    const newColors = [...colors];
    newColors[0] = color1;
    newColors[1] = color2;
    onColorsChange(newColors);
  };

  const randomizeColors = () => {
    const randomColor1 = `#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}`;
    const randomColor2 = `#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}`;
    setPrimaryColor(randomColor1);
    setSecondaryColor(randomColor2);
    setLightness1(hexToHsl(randomColor1).l);
    setLightness2(hexToHsl(randomColor2).l);
    updateColors(randomColor1, randomColor2);
  };

  const recommendations = getColorRecommendations(primaryColor);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-border">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-primary" />
          <h2 className="font-display font-semibold text-lg">Color Selection</h2>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={randomizeColors}
          className="text-muted-foreground hover:text-foreground"
        >
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex gap-2">
        <Button
          variant={mode === 'free' ? 'default' : 'outline'}
          onClick={() => setMode('free')}
          className="flex-1"
        >
          <Sliders className="w-4 h-4 mr-2" />
          Free
        </Button>
        <Button
          variant={mode === 'recommended' ? 'default' : 'outline'}
          onClick={() => {
            setMode('recommended');
            updateRecommendation();
          }}
          className="flex-1"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          Recommended
        </Button>
      </div>

      {mode === 'recommended' && (
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant={recommendationType === 'complementary' ? 'secondary' : 'ghost'}
            onClick={() => {
              setRecommendationType('complementary');
              updateRecommendation();
            }}
            className="text-sm"
          >
            Complementary
          </Button>
          <Button
            variant={recommendationType === 'analogous' ? 'secondary' : 'ghost'}
            onClick={() => {
              setRecommendationType('analogous');
              updateRecommendation();
            }}
            className="text-sm"
          >
            Analogous
          </Button>
          <Button
            variant={recommendationType === 'triadic' ? 'secondary' : 'ghost'}
            onClick={() => {
              setRecommendationType('triadic');
              updateRecommendation();
            }}
            className="text-sm"
          >
            Triadic
          </Button>
          <Button
            variant={recommendationType === 'split' ? 'secondary' : 'ghost'}
            onClick={() => {
              setRecommendationType('split');
              updateRecommendation();
            }}
            className="text-sm"
          >
            Split Comp.
          </Button>
        </div>
      )}

      <div className="flex justify-center py-2">
        <ColorWheel
          color1={primaryColor}
          color2={secondaryColor}
          onColor1Change={handlePrimaryColorChange}
          onColor2Change={handleSecondaryColorChange}
          size={260}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg border-2 border-border"
              style={{ backgroundColor: primaryColor }}
            />
            <span className="text-sm font-medium">Color 1</span>
          </div>
          <Input
            type="color"
            value={primaryColor}
            onChange={(e) => handlePrimaryColorChange(e.target.value)}
            className="h-10 cursor-pointer"
          />
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Lightness</span>
              <span>{Math.round(lightness1)}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="90"
              value={lightness1}
              onChange={(e) => handleLightness1Change(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg border-2 border-border"
              style={{ backgroundColor: secondaryColor }}
            />
            <span className="text-sm font-medium">Color 2</span>
          </div>
          <Input
            type="color"
            value={secondaryColor}
            onChange={(e) => handleSecondaryColorChange(e.target.value)}
            className={cn("h-10 cursor-pointer", mode === 'recommended' && "opacity-50 cursor-not-allowed")}
            disabled={mode === 'recommended'}
          />
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Lightness</span>
              <span>{Math.round(lightness2)}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="90"
              value={lightness2}
              onChange={(e) => handleLightness2Change(Number(e.target.value))}
              className="w-full"
              disabled={mode === 'recommended'}
            />
          </div>
        </div>
      </div>

      {mode === 'recommended' && (
        <div className="space-y-3 pt-2 border-t border-border">
          <h3 className="text-sm font-medium text-muted-foreground">Other Recommendations</h3>
          <div className="grid grid-cols-4 gap-2">
            {[
              recommendations.complementary,
              ...recommendations.analogous,
              ...recommendations.triadic,
            ].slice(0, 4).map((color, index) => (
              <button
                key={index}
                onClick={() => {
                  setSecondaryColor(color);
                  setLightness2(hexToHsl(color).l);
                  updateColors(primaryColor, color);
                }}
                className="aspect-square rounded-lg border-2 border-border hover:border-primary transition-colors"
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-center">
        <div
          className="h-12 w-full rounded-xl shadow-sm border-2 border-border overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
          }}
        />
      </div>
    </div>
  );
}
