"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export function SecretField({ label = "Private key", value, onChange }: { label?: string, value: string, onChange?: (value: string) => void }) {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-1">
      <Label>{label}</Label>
      <div className="relative">
        <Input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck="false"
        />
        <Button type="button" variant="link" size="sm" onClick={() => setShow(s => !s)} className="absolute right-0 top-1/2 -translate-y-1/2 text-xs text-primary">
          {show ? "Hide" : "Show"}
        </Button>
      </div>
    </div>
  );
}