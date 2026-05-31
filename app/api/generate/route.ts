import { NextRequest, NextResponse } from "next/server";
import { anthropic } from "@/lib/anthropic";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Tone } from "@/types";

export const runtime = "nodejs";

async function extractPdfText(buffer: Buffer): Promise<string> {
  const PDFParser = (await import("pdf2json")).default;

  return new Promise((resolve, reject) => {
    const parser = new PDFParser();
    parser.on("pdfParser_dataReady", (data: unknown) => {
      const pages = (data as { Pages: { Texts: { R: { T: string }[] }[] }[] })
        .Pages;
      const text = pages
        .flatMap((p) => p.Texts)
        .map((t) => t.R.map((r) => decodeURIComponent(r.T)).join(""))
        .join(" ");
      resolve(text);
    });
    parser.on("pdfParser_dataError", reject);
    parser.parseBuffer(buffer);
  });
}

const toneDescriptions: Record<Tone, string> = {
  formal: "profesional y formal, usando un lenguaje serio y respetuoso",
  cercano: "cercano y amigable, mostrando personalidad sin perder profesionalismo",
  creativo: "creativo y original, destacando la personalidad única del candidato",
};

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") ?? "";
    let cv_text: string;
    let job_description: string;
    let company_name: string;
    let job_title: string;
    let tone: Tone;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const pdfFile = formData.get("cv_file") as File | null;
      cv_text = (formData.get("cv_text") as string) ?? "";
      job_description = formData.get("job_description") as string;
      company_name = formData.get("company_name") as string;
      job_title = formData.get("job_title") as string;
      tone = (formData.get("tone") as Tone) ?? "formal";

      if (pdfFile && pdfFile.size > 0) {
        const buffer = Buffer.from(await pdfFile.arrayBuffer());
        cv_text = await extractPdfText(buffer);
      }
    } else {
      const body = await request.json();
      cv_text = body.cv_text;
      job_description = body.job_description;
      company_name = body.company_name;
      job_title = body.job_title;
      tone = body.tone ?? "formal";
    }

    if (!cv_text || !job_description || !company_name || !job_title) {
      return NextResponse.json(
        { error: "Faltan campos requeridos" },
        { status: 400 }
      );
    }

    const prompt = `Eres un experto en recursos humanos y redacción profesional.
Genera una carta de presentación personalizada basada en el CV y la descripción del trabajo proporcionados.

Tono: ${toneDescriptions[tone]}

La carta debe:
- Tener máximo 4 párrafos
- Destacar las habilidades del CV que hacen match con la vacante
- Mencionar el cargo "${job_title}" y empresa "${company_name}" específicos
- Sonar natural y no genérica
- Estar completamente en español

CV del candidato:
${cv_text}

Descripción de la vacante:
${job_description}

Genera únicamente el texto de la carta, sin encabezados, sin asunto, sin metadatos extra.`;

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });

    const letter =
      message.content[0].type === "text" ? message.content[0].text : "";

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("cover_letters")
      .insert({
        company_name,
        job_title,
        job_description,
        tone,
        cv_text,
        result: letter,
      })
      .select("id")
      .single();

    if (error) {
      console.error("Supabase insert error:", error);
    }

    return NextResponse.json({ letter, id: data?.id ?? null });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Error al generar la carta" },
      { status: 500 }
    );
  }
}
