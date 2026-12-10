/** Limit on the photo a person picks. Uploads are compressed first (lib/media/compressImage), so this only
 * has to admit what phone cameras produce. */
export const MAX_IMAGE_BYTES = 25 * 1024 * 1024;

/** First bytes of the file must match a real JPEG, PNG, WebP or GIF. A renamed text file or an SVG fails here. */
export function sniffImageType(head: Uint8Array): "jpeg" | "png" | "webp" | "gif" | null {
  if (head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return "jpeg";
  if (
    head.length >= 8 &&
    [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((b, i) => head[i] === b)
  )
    return "png";
  const ascii = (from: number, to: number) =>
    String.fromCharCode(...Array.from(head.slice(from, to)));
  if (head.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  if (head.length >= 6 && (ascii(0, 6) === "GIF87a" || ascii(0, 6) === "GIF89a")) return "gif";
  return null;
}

/**
 * Plain-language reason a file cannot be used as a photo, or null when it is fine.
 * Pure on its inputs so it can be tested without a browser File.
 */
export function imageFileProblem(name: string, size: number, head: Uint8Array): string | null {
  if (size === 0) return `${name} is empty. Please choose another photo.`;
  if (size > MAX_IMAGE_BYTES) return `${name} is larger than 25 MB. Please choose a smaller photo.`;
  if (!sniffImageType(head)) return `${name} is not a real photo (JPG, PNG, WebP or GIF).`;
  return null;
}

/** Split picked files into usable photos and plain-language problems. */
export async function checkImageFiles(files: File[]): Promise<{ ok: File[]; problems: string[] }> {
  const ok: File[] = [];
  const problems: string[] = [];
  for (const file of files) {
    const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const problem = imageFileProblem(file.name, file.size, head);
    if (problem) problems.push(problem);
    else ok.push(file);
  }
  return { ok, problems };
}

/** PDFs are uploaded as they are (only photos are compressed), so they get their own, smaller limit. */
export const MAX_CATALOG_PDF_BYTES = 10 * 1024 * 1024;

/** Reason a price-catalogue file cannot be used (a PDF or a photo), or null when it is fine. */
export function catalogFileProblem(name: string, size: number, head: Uint8Array): string | null {
  if (size === 0) return `${name} is empty. Please choose another file.`;
  const isPdf = head.length >= 4 && String.fromCharCode(...Array.from(head.slice(0, 4))) === "%PDF";
  if (isPdf) {
    return size > MAX_CATALOG_PDF_BYTES
      ? `${name} is larger than 10 MB. Please choose a smaller PDF.`
      : null;
  }
  if (sniffImageType(head)) return imageFileProblem(name, size, head);
  return `${name} is not a PDF or a photo (JPG or PNG).`;
}

/** Split picked catalogue files into usable ones and plain-language problems. */
export async function checkCatalogFiles(
  files: File[],
): Promise<{ ok: File[]; problems: string[] }> {
  const ok: File[] = [];
  const problems: string[] = [];
  for (const file of files) {
    const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const problem = catalogFileProblem(file.name, file.size, head);
    if (problem) problems.push(problem);
    else ok.push(file);
  }
  return { ok, problems };
}
