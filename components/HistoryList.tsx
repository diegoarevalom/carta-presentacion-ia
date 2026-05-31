"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { CoverLetter } from "@/types";

interface Props {
  letters: CoverLetter[];
}

export function HistoryList({ letters }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  async function handleCopy(id: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  }

  if (letters.length === 0) {
    return (
      <p className="text-center text-muted-foreground py-12">
        Aún no has generado ninguna carta.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {letters.map((letter) => (
        <Card key={letter.id}>
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <CardTitle className="text-base">
                  {letter.job_title} — {letter.company_name}
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(letter.created_at).toLocaleDateString("es-CL", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
              <Badge variant="outline" className="capitalize shrink-0">
                {letter.tone}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p
              className={`text-sm text-muted-foreground leading-relaxed ${
                expanded === letter.id ? "" : "line-clamp-3"
              }`}
            >
              {letter.result}
            </p>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  setExpanded(expanded === letter.id ? null : letter.id)
                }
              >
                {expanded === letter.id ? "Contraer" : "Ver completa"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(letter.id, letter.result)}
              >
                {copied === letter.id ? "¡Copiado!" : "Copiar"}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
