export const isPublicPreview = process.env.NEXT_PUBLIC_STATIC_PREVIEW === "true";
export const siteVersion = process.env.NEXT_PUBLIC_SITE_VERSION ?? "";

export function assetUrl(path: string) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
}
