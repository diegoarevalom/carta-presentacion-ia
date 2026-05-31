import Link from "next/link";
import { LetterEditor } from "@/components/LetterEditor";
import type { Tone } from "@/types";

interface Props {
  searchParams: Promise<{
    letter?: string;
    id?: string;
    company?: string;
    job?: string;
    tone?: string;
    cv?: string;
    desc?: string;
  }>;
}

export default async function ResultPage({ searchParams }: Props) {
  const params = await searchParams;
  const letter = params.letter ?? "";
  const id = params.id ?? null;
  const company = params.company ?? "";
  const job = params.job ?? "";
  const tone = (params.tone ?? "formal") as Tone;
  const cv = params.cv ?? "";
  const desc = params.desc ?? "";

  if (!letter) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">No hay carta para mostrar.</p>
          <Link href="/" className="text-sm underline">
            Volver al inicio
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">
              {job} — {company}
            </h1>
            <p className="text-sm text-muted-foreground capitalize">
              Tono: {tone}
            </p>
          </div>
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
          >
            Nueva carta
          </Link>
        </div>
        <LetterEditor
          initialLetter={letter}
          id={id}
          companyName={company}
          jobTitle={job}
          tone={tone}
          cvText={cv}
          jobDescription={desc}
        />
      </div>
    </main>
  );
}
