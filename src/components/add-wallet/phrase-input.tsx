
"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function PhraseInput({ count = 12, value = [], onChange, errorIndex = null }: { count?: number, value?: string[], onChange?: (words: string[]) => void, errorIndex?: number | null }) {
  const [words, setWords] = useState(value.length ? value : Array(count).fill(""));

  const update = (i: number, v: string) => {
    const next = [...words];
    next[i] = v.trim().toLowerCase();
    setWords(next);
    onChange?.(next);
  };
  
  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      const pastedWords = text.trim().toLowerCase().split(/\s+/).slice(0, count);
      const next = [...words];
      pastedWords.forEach((word, i) => {
        if (i < count) {
          next[i] = word;
        }
      });
      setWords(next);
      onChange?.(next);
    } catch (err) {
      console.error("Failed to read clipboard contents: ", err);
      // Maybe show a toast message to the user
    }
  };


  return (
    <div className="space-y-2">
       <div className="flex justify-end">
        <Button variant="link" size="sm" onClick={handlePaste} className="text-xs h-auto p-0">Paste</Button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {words.map((w, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-6 text-xs text-muted-foreground">{i + 1}</span>
            <Input
              inputMode="text"
              autoCapitalize="none"
              autoCorrect="off"
              className={cn(
                "flex-1 text-sm",
                errorIndex === i ? "border-destructive" : ""
              )}
              placeholder="word"
              value={w}
              onChange={(e) => update(i, e.target.value)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
