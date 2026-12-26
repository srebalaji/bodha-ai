import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import AdmZip from "adm-zip";
import { getDataDir } from "@/db";
import { getSarvamClient, SARVAM_MODELS } from "@/lib/sarvam";

const TERMINAL_STATUSES = new Set([
  "completed",
  "partially_completed",
  "failed",
  "rejected",
]);

const POLL_INTERVAL_MS = 5000;
const MAX_POLL_ATTEMPTS = 36; // ~3 minutes max

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface PdfIngestResult {
  fileName: string;
  storedPath: string;
  jobId: string;
  markdown: string;
  pageCount?: number;
}

/**
 * Saves an uploaded PDF buffer to `.data/uploads/` and parses it into Markdown
 * via Sarvam Document AI (`sarvam-vision-v1`).
 */
export async function ingestPdfBuffer(
  buffer: Buffer,
  fileName: string,
  sourceLanguage: string = "en-IN",
): Promise<PdfIngestResult> {
  const uploadsDir = path.join(getDataDir(), "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const safeName = path.basename(fileName).replace(/[^a-zA-Z0-9._-]/g, "_") || "document.pdf";
  const storedPath = path.join(uploadsDir, `${crypto.randomUUID()}-${safeName}`);
  fs.writeFileSync(storedPath, buffer);

  const client = getSarvamClient();
  const job = await client.docAi.parse({
    file: [fs.createReadStream(storedPath)],
    language: sourceLanguage,
    output_format: "md",
    model: SARVAM_MODELS.DOC_AI,
    digital_text: true,
  });

  if (!job.job_id) {
    throw new Error("Document AI did not return a job_id.");
  }

  let finalStatus = job.status ?? "pending";

  for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt++) {
    await sleep(POLL_INTERVAL_MS);
    const statusRes = await client.docAi.getStatus(job.job_id);
    finalStatus = statusRes.status ?? "pending";
    if (TERMINAL_STATUSES.has(finalStatus)) {
      break;
    }
  }

  if (finalStatus !== "completed" && finalStatus !== "partially_completed") {
    throw new Error(`Document AI job ${job.job_id} ended with status: ${finalStatus}`);
  }

  const downloadInfo = await client.docAi.getDownloadUrl(job.job_id);
  const zipResponse = await fetch(downloadInfo.url, {
    method: downloadInfo.method || "GET",
    headers: downloadInfo.headers,
  });
  if (!zipResponse.ok) {
    throw new Error(`Failed to download Document AI output (${zipResponse.status})`);
  }

  const zipBuffer = Buffer.from(await zipResponse.arrayBuffer());
  const zip = new AdmZip(zipBuffer);
  const mdEntries = zip
    .getEntries()
    .filter((entry) => !entry.isDirectory && entry.entryName.toLowerCase().endsWith(".md"))
    .sort((a, b) => a.entryName.localeCompare(b.entryName));

  const markdown = mdEntries
    .map((entry) => entry.getData().toString("utf-8").trim())
    .filter(Boolean)
    .join("\n\n");

  if (!markdown) {
    throw new Error("Document AI returned no readable Markdown content for this PDF.");
  }

  return {
    fileName: safeName,
    storedPath,
    jobId: job.job_id,
    markdown,
  };
}
