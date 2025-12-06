
"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function PhraseInput({ count = 12, value = [], onChange, errorIndex = null }: { count?: number, value?: string[], onChange?: (words: string[]) => void, errorIndex?: number | null }) {
  // Use passed-in value and onChange to control the state from the parent
  const handleChange = (index: number, v: string) => {
    const newValue = [...value];
    newValue[index] = v.trim().toLowerCase();
    onChange?.(newValue);
  };
  
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>, startIndex: number) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text');
    const pastedWords = pastedText.split(/\s+/).filter(Boolean);
    
    if (pastedWords.length > 1) {
      const newValue = [...value];
      for (let i = 0; i < pastedWords.length && (startIndex + i) < count; i++) {
        newValue[startIndex + i] = pastedWords[i].toLowerCase();
      }
      onChange?.(newValue);
    } else {
        // If only one word is pasted, treat it as normal input
        handleChange(startIndex, pastedText);
    }
  };

  const words = value.length ? value : Array(count).fill("");

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {words.map((w, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-6 text-xs text-muted-foreground">{i + 1}</span>
          <Input
            inputMode="text"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck="false"
            className={cn(
              "flex-1 text-sm",
              errorIndex === i ? "border-destructive" : ""
            )}
            placeholder="word"
            value={w}
            onChange={(e) => handleChange(i, e.target.value)}
            onPaste={(e) => handlePaste(e, i)}
          />
        </div>
      ))}
    </div>
  );
}
