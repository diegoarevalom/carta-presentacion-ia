"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToneSelector } from "@/components/ToneSelector";
import type { Tone } from "@/types";

export function CoverLetterForm() {
  const router = useRouter();
  const [cvText, setCvText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [tone, setTone] = useState<Tone>("formal");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!cvText && !pdfFile) {
      setError("Ingresa tu CV en texto o sube un PDF.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.set("job_description", jobDescription);
      formData.set("company_name", companyName);
      formData.set("job_title", jobTitle);
      formData.set("tone", tone);

      if (pdfFile) {
        formData.set("cv_file", pdfFile);
      } else {
        formData.set("cv_text", cvText);
      }

      const res = await fetch("/api/generate", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Error al generar");
      }

      const { letter, id } = await res.json();
      const params = new URLSearchParams({ letter });
      if (id) params.set("id", id);
      params.set("company", companyName);
      params.set("job", jobTitle);
      params.set("tone", tone);
      params.set("cv", cvText);
      params.set("desc", jobDescription);

      router.push(`/result?${params.toString()}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="company">Empresa</Label>
          <input
            id="company"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Ej: Google"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="job">Cargo</Label>
          <input
            id="job"
            required
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            placeholder="Ej: Desarrollador Full Stack"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="jobDesc">Descripción de la vacante</Label>
        <Textarea
          id="jobDesc"
          required
          rows={5}
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Pega aquí la descripción del trabajo..."
        />
      </div>

      <div className="space-y-2">
        <Label>Tu CV</Label>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            {pdfFile ? `✓ ${pdfFile.name}` : "Subir PDF"}
          </Button>
          {pdfFile && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setPdfFile(null)}
            >
              Quitar
            </Button>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0] ?? null;
            setPdfFile(file);
            if (file) setCvText("");
          }}
        />
        {!pdfFile && (
          <Textarea
            rows={6}
            value={cvText}
            onChange={(e) => setCvText(e.target.value)}
            placeholder="O pega el texto de tu CV aquí..."
          />
        )}
      </div>

      <ToneSelector value={tone} onChange={setTone} />

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Generando carta..." : "Generar carta de presentación"}
      </Button>
    </form>
  );
}
