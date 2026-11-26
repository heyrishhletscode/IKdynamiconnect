import { z } from "zod";
import published from "@/public/homepage-content.json";

const image = z.string().max(750_000).refine((value) =>
  value === "" ||
  /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value) ||
  (/^\/images\/[A-Za-z0-9_./-]+\.(?:png|jpe?g|webp)$/.test(value) && !value.includes("..")),
  "Use an uploaded PNG, JPEG or WebP image, or an approved /images/ asset.");

export const homepageSchema = z.object({
  schemaVersion: z.literal(1),
  introTitle: z.string().trim().min(1).max(140),
  introBody: z.string().trim().min(20).max(2500),
  founderName: z.string().max(100),
  founderRole: z.string().max(120),
  founderBio: z.string().max(2000),
  founderPhoto: image,
  partners: z.array(z.object({
    id: z.string().regex(/^partner-[A-Za-z0-9-]+$/),
    name: z.string().max(100),
    image
  }).strict()).min(1).max(6)
}).strict().refine((value) => new Set(value.partners.map((partner) => partner.id)).size === value.partners.length, "Partner identifiers must be unique.");

export type HomepageContent = z.infer<typeof homepageSchema>;
export const publishedHomepage = homepageSchema.parse(published);

export async function prepareDraftImage(file: File, portrait: boolean): Promise<string> {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) throw new Error("Choose a PNG, JPEG or WebP image.");
  if (file.size > 8 * 1024 * 1024) throw new Error("Choose an image smaller than 8 MB.");
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const ratio = Math.min(1, (portrait ? 1000 : 480) / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Your browser could not prepare this image.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.85, 0.65, 0.45]) {
      const result = canvas.toDataURL("image/webp", quality);
      if (result.length <= (portrait ? 450_000 : 200_000)) return result;
    }
    throw new Error("This image is too detailed for a browser draft. Please choose a smaller image.");
  } finally {
    URL.revokeObjectURL(url);
  }
}
