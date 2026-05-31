"use client";

import { Label } from "@/components/ui/label";
import type { Tone } from "@/types";

interface Props {
  value: Tone;
  onChange: (tone: Tone) => void;
}

const tones: { value: Tone; label: string; description: string }[] = [
  { value: "formal", label: "Formal", description: "Profesional y serio" },
  { value: "cercano", label: "Cercano", description: "Amigable y personal" },
  { value: "creativo", label: "Creativo", description: "Original y llamativo" },
];

export function ToneSelector({ value, onChange }: Props) {
  return (
    <div className="space-y-2">
      <Label>Tono de la carta</Label>
      <div className="grid grid-cols-3 gap-3">
        {tones.map((tone) => (
          <button
            key={tone.value}
            type="button"
            onClick={() => onChange(tone.value)}
            className={`rounded-lg border-2 p-3 text-left transition-colors ${
              value === tone.value
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50"
            }`}
          >
            <p className="font-medium text-sm">{tone.label}</p>
            <p className="text-xs text-muted-foreground">{tone.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
