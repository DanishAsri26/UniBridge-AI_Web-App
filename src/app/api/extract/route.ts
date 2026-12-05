import { extractPdfText, MAX_PDF_BYTES, PdfError } from "@/lib/pdf";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return Response.json({ error: "No file uploaded. Send multipart/form-data with a 'file' field." }, { status: 400 });
    }
    if (file.type && file.type !== "application/pdf") {
      return Response.json({ error: `Unsupported file type "${file.type}". Upload a PDF.` }, { status: 415 });
    }
    if (file.size > MAX_PDF_BYTES) {
      return Response.json(
        { error: `PDF is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Limit is 10 MB.` },
        { status: 413 },
      );
    }
    if (file.size === 0) {
      return Response.json({ error: "The file is empty." }, { status: 400 });
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const result = await extractPdfText(bytes);
    return Response.json(result);
  } catch (err) {
    if (err instanceof PdfError) {
      return Response.json({ error: err.message }, { status: err.status });
    }
    console.error("[api/extract]", err);
    return Response.json({ error: "Could not extract text from this PDF. Try again." }, { status: 500 });
  }
}
