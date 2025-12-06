
"use client";

import * as React from 'react';
import { cn } from '@/lib/utils';

// Super simple hashing function to get a number from a string
const simpleHash = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash &= hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
};

// Generate a color from a hash
const generateColor = (hash: number): [number, number, number] => {
  const h = (hash % 360 + 360) % 360; // Hue
  const s = 60 + (hash % 21) - 10; // Saturation (60-80)
  const l = 50 + (hash % 21) - 10; // Lightness (50-70)
  return [h, s, l];
};

const createColorPalette = (address: string): string[] => {
  const hash = simpleHash(address);
  const [h, s, l] = generateColor(hash);

  // Create a 5-color palette: main, analogous, triadic, and a grayscale
  return [
    `hsl(${h}, ${s}%, ${l}%)`, // Main color
    `hsl(${(h + 30) % 360}, ${s}%, ${l}%)`, // Analogous
    `hsl(${(h + 60) % 360}, ${s}%, ${l}%)`, // Analogous
    `hsl(${(h + 180) % 360}, ${s}%, ${l}%)`, // Complementary
    `hsl(${h}, 10%, 70%)` // Grayscale
  ];
};

interface IdenticonProps {
  address: string;
  size?: number;
  className?: string;
}

export const Identicon: React.FC<IdenticonProps> = ({ address, size = 40, className }) => {
  const SQUARES = 5; // 5x5 grid

  const palette = React.useMemo(() => createColorPalette(address), [address]);
  
  // Use a part of the address to create a unique but deterministic grid pattern
  const gridPattern = React.useMemo(() => {
    const pattern = parseInt(address.slice(2, 12), 16).toString(2).padStart(40, '0');
    const newGrid: number[] = [];
    for (let i = 0; i < SQUARES * SQUARES; i++) {
      const bit = parseInt(pattern[i % pattern.length] || '0', 10);
      newGrid.push(bit);
    }
    return newGrid;
  }, [address]);

  const squareSize = size / SQUARES;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      xmlns="http://www.w3.org/2000/svg"
      className={cn('rounded-full overflow-hidden', className)}
    >
      {/* Fallback solid background color derived from the address */}
      <rect width={size} height={size} fill={palette[0]} />

      {gridPattern.map((bit, i) => {
        const row = Math.floor(i / SQUARES);
        const col = i % SQUARES;
        
        // Use the bit to decide whether to show the square
        if (bit === 0) {
          return null;
        }

        // Use other bits to pick a color from the palette
        const colorIndex = (simpleHash(address.slice(i, i+5)) % 4) + 1;

        return (
          <rect
            key={i}
            x={col * squareSize}
            y={row * squareSize}
            width={squareSize}
            height={squareSize}
            fill={palette[colorIndex]}
          />
        );
      })}
    </svg>
  );
};
