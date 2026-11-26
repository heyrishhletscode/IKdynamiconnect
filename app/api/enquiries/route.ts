import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { enquirySchema } from "@/lib/enquiry";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const allowedOrigins = process.env.SITE_ORIGIN
    ? [process.env.SITE_ORIGIN]
    : ["http://127.0.0.1:3010", "http://localhost:3010"];
  if (!origin || !allowedOrigins.includes(origin)) {
    return Response.json({ error: "This enquiry must be submitted from this website." }, { status: 403 });
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({ error: "Please send the enquiry as JSON." }, { status: 415 });
  }
  const reader = request.body?.getReader();
  if (!reader) return Response.json({ error: "An enquiry is required." }, { status: 400 });
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 16_384) {
        await reader.cancel();
        return Response.json({ error: "Your enquiry is too long. Please shorten your message." }, { status: 413 });
      }
      chunks.push(value);
    }
  } catch (error) {
    console.error("Could not read enquiry request.", error instanceof Error ? error.name : "UnknownError");
    return Response.json({ error: "The enquiry could not be read. Please try again." }, { status: 400 });
  }
  let body: unknown;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return Response.json({ error: "The enquiry format is invalid. Please reload and try again." }, { status: 400 });
  }
  const result = enquirySchema.safeParse(body);
  if (!result.success) {
    return Response.json({ error: result.error.issues[0]?.message ?? "Please check your enquiry details." }, { status: 400 });
  }
  const id = randomUUID();
  const record = { id, createdAt: new Date().toISOString(), delivery: "local-preview-only", ...result.data };
  try {
    const directory = path.join(process.cwd(), ".local-data", "enquiries");
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, `${id}.json`), JSON.stringify(record, null, 2), { flag: "wx", mode: 0o600 });
  } catch (error) {
    console.error("Could not save local enquiry.", error instanceof Error ? error.name : "UnknownError");
    return Response.json({ error: "Your enquiry could not be saved. Nothing has been sent. Please try again." }, { status: 500 });
  }
  return Response.json({ id, delivery: "local-preview-only" }, { status: 201 });
}
