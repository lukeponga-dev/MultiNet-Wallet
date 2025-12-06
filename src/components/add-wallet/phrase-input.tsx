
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
  
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text');
    const pastedWords = pastedText.trim().split(/\s+/).filter(Boolean);
    
    if (pastedWords.length > 0) {
      // Create a new array, starting with the existing words
      const newValue = Array(count).fill('');

      // Distribute the pasted words into the array
      pastedWords.slice(0, count).forEach((word, i) => {
          newValue[i] = word.trim().toLowerCase();
      });

      onChange?.(newValue);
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
            onPaste={handlePaste}
          />
        </div>
      ))}
    </div>
  );
}
