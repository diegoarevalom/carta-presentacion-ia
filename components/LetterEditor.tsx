"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import type { Tone } from "@/types";

interface Props {
  initialLetter: string;
  id: string | null;
  companyName: string;
  jobTitle: string;
  tone: Tone;
  cvText: string;
  jobDescription: string;
}

export function LetterEditor({
  initialLetter,
  id,
  companyName,
  jobTitle,
  tone,
  cvText,
  jobDescription,
}: Props) {
  const [letter, setLetter] = useState(initialLetter);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleRegenerate() {
    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cv_text: cvText,
          job_description: jobDescription,
          company_name: companyName,
          job_title: jobTitle,
          tone,
        }),
      });
      const data = await res.json();
      if (data.letter) setLetter(data.letter);
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(letter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">Tu carta</h2>
          {id && (
            <Badge variant="secondary" className="text-xs">
              Guardada
            </Badge>
          )}
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRegenerate}
            disabled={loading}
          >
            {loading ? "Regenerando..." : "Regenerar"}
          </Button>
          <Button size="sm" onClick={handleCopy}>
            {copied ? "¡Copiado!" : "Copiar"}
          </Button>
        </div>
      </div>
      <Textarea
        rows={16}
        value={letter}
        onChange={(e) => setLetter(e.target.value)}
        className="font-mono text-sm leading-relaxed resize-none"
      />
      <p className="text-xs text-muted-foreground">
        Puedes editar la carta directamente antes de copiarla.
      </p>
    </div>
  );
}
