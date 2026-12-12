"use client";

export async function extractTextFromFile(
  file: File,
  onProgress?: (status: string) => void
): Promise<string> {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();

  if (type === "text/plain" || name.endsWith(".txt") || name.endsWith(".md")) {
    return (await file.text()).trim();
  }

  if (type === "application/pdf" || name.endsWith(".pdf")) {
    onProgress?.("Reading PDF pages...");
    const pdfjsLib = await import("pdfjs-dist");
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    const pages: string[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      onProgress?.(`Extracting PDF page ${i} of ${pdf.numPages}...`);
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const text = content.items
        .map((it) => ("str" in it ? it.str : ""))
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (text) pages.push(text);
    }

    const combined = pages.join("\n\n").trim();
    if (!combined) {
      throw new Error("No selectable text found in PDF. Try uploading a screenshot of the page for OCR.");
    }
    return combined;
  }

  if (type.startsWith("image/") || /\.(png|jpe?g|webp|bmp)$/i.test(name)) {
    onProgress?.("Initializing OCR engine...");
    const { createWorker } = await import("tesseract.js");
    const worker = await createWorker("eng", 1, {
      logger: (m) => {
        if (m.status === "recognizing text" && typeof m.progress === "number") {
          onProgress?.(`Running OCR (${Math.round(m.progress * 100)}%)...`);
        }
      },
    });
    try {
      const {
        data: { text },
      } = await worker.recognize(file);
      const cleaned = text.replace(/\n{3,}/g, "\n\n").trim();
      if (!cleaned) {
        throw new Error("OCR could not detect readable text in this image.");
      }
      return cleaned;
    } finally {
      await worker.terminate();
    }
  }

  throw new Error("Unsupported file type. Upload a PDF, PNG/JPG screenshot, or TXT/MD file.");
}
