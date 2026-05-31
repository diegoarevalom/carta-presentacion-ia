import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { HistoryList } from "@/components/HistoryList";
import type { CoverLetter } from "@/types";

export default async function HistoryPage() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("cover_letters")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  const letters: CoverLetter[] = error ? [] : (data ?? []);

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Historial de cartas</h1>
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
          >
            Generar nueva carta
          </Link>
        </div>
        <HistoryList letters={letters} />
      </div>
    </main>
  );
}
