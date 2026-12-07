import { extractText, getDocumentProxy } from "unpdf";
import { z } from "zod";

/**
 * Upload limits: 10 MB file, up to MAX_PDF_PAGES pages extracted per decode.
 * The page cap is generous (real lecture decks are big); the practical limit
 * on how much the model sees is DECODER_MAX_CHARS in lib/prompts/decoder.ts —
 * /api/extract reports the extracted character count so the UI can warn when
 * that cap will cut content.
 */
export const MAX_PDF_BYTES = 10 * 1024 * 1024;
export const MAX_PDF_PAGES = 100;

export const extractResultSchema = z.object({
  text: z.string(),
  pages: z.number().int().positive(),
  totalPages: z.number().int().positive(),
  truncated: z.boolean(),
  warning: z.string().nullable(),
});
export type ExtractResult = z.infer<typeof extractResultSchema>;

export class PdfError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "PdfError";
  }
}

/**
 * Extract text from PDF bytes. Only the first MAX_PDF_PAGES pages are read;
 * when the document has more, `truncated` is true and `warning` explains what
 * was cut so the UI can show it before sending text to ILMU.
 */
export async function extractPdfText(bytes: Uint8Array): Promise<ExtractResult> {
  let pdf;
  try {
    pdf = await getDocumentProxy(bytes);
  } catch {
    throw new PdfError("This file is not a valid PDF.", 400);
  }

  const totalPages = pdf.numPages;
  if (!Number.isFinite(totalPages) || totalPages < 1) {
    throw new PdfError("This PDF has no readable pages.", 400);
  }

  const pages = Math.min(totalPages, MAX_PDF_PAGES);
  const { text } = await extractText(pdf, { mergePages: false });
  // mergePages: false returns one string per page; keep only the pages we extract.
  // Each page is tagged with its 1-based page number so the decoder can build a
  // per-page explanation table (and the student can map explanations to slides).
  const pageTexts = (Array.isArray(text) ? text : [text]).slice(0, pages);
  const joined = pageTexts
    .map((t, i) => {
      const cleaned = t.replace(/\r\n/g, "\n").replace(/[ \t]+\n/g, "\n").trim();
      return cleaned.length > 0 ? `[Page ${i + 1}]\n${cleaned}` : "";
    })
    .filter((t) => t.length > 0)
    .join("\n\n");

  if (!joined.trim()) {
    throw new PdfError(
      "No text found — this PDF is probably a scan. Try a text-based PDF or paste the text instead.",
      422,
    );
  }

  const truncated = totalPages > MAX_PDF_PAGES;
  return {
    text: joined,
    pages,
    totalPages,
    truncated,
    warning: truncated
      ? `Only the first ${MAX_PDF_PAGES} of ${totalPages} pages were read; the rest were cut off.`
      : null,
  };
}
