import Link from "next/link";
import { CoverLetterForm } from "@/components/CoverLetterForm";

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Carta de Presentación IA
            </h1>
            <p className="mt-2 text-muted-foreground">
              Genera una carta personalizada con IA en segundos.
            </p>
          </div>
          <Link
            href="/history"
            className="text-sm text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
          >
            Ver historial
          </Link>
        </div>
        <CoverLetterForm />
      </div>
    </main>
  );
}
