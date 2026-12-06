import type { ImageLoaderProps } from "next/image";

/** A Cloudinary delivery URL: https://res.cloudinary.com/<cloud>/image/upload/... */
const CLOUDINARY_UPLOAD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/;

export const isCloudinaryUrl = (src: string): boolean => CLOUDINARY_UPLOAD.test(src);

/**
 * next/image loader for Cloudinary: Cloudinary's CDN resizes the photo to the width
 * next/image asks for, picks AVIF or WebP for the browser (f_auto) and the quality
 * (q_auto, or the one next/image passes). The site's own image optimizer is skipped.
 * c_limit never upscales past the original. Non-Cloudinary URLs pass through unchanged.
 */
export default function cloudinaryLoader({ src, width, quality }: ImageLoaderProps): string {
  const m = CLOUDINARY_UPLOAD.exec(src);
  if (!m) return src;
  const transform = ["f_auto", quality ? `q_${quality}` : "q_auto", "c_limit", `w_${width}`].join(
    ",",
  );
  return `${m[1]}${transform}/${m[2]}`;
}

/** Hosts next.config.ts lets the site's own image optimizer fetch (keep in sync with images.remotePatterns). */
const OPTIMIZER_HOSTS = new Set([
  "images.unsplash.com",
  "kartsquare-document.s3.ap-south-1.amazonaws.com",
]);

/**
 * The next/image props for a photo from anywhere: Cloudinary resizes its own photos (no cost to the
 * site), the allowed hosts go through the site's optimizer, same-site paths are optimized as usual, and
 * any other host is shown as-is (`unoptimized`), since next/image refuses hosts it is not allowed to fetch.
 */
export function remoteImageProps(src: string): {
  loader?: (props: ImageLoaderProps) => string;
  unoptimized?: boolean;
} {
  if (!src || src.startsWith("/")) return {};
  if (isCloudinaryUrl(src)) return { loader: cloudinaryLoader };
  try {
    const { protocol, hostname } = new URL(src);
    if (protocol === "https:" && OPTIMIZER_HOSTS.has(hostname)) return {};
  } catch {
    // not a URL: let next/image report it
  }
  return { unoptimized: true };
}
