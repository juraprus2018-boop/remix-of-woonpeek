import { CANONICAL_URL } from "./brand";

/** Canonicals identify content, never tracking, sort parameters or fragments. */
export function canonicalUrl(path: string): string {
  const url = new URL(path, CANONICAL_URL);
  const pathname = url.pathname.replace(/\/+$/, "") || "/";
  return `${CANONICAL_URL}${pathname === "/" ? "" : pathname}`;
}

/** Do not manufacture a social image from a missing or relative image. */
export function shareImageUrl(image?: string): string | null {
  if (!image) return null;
  try {
    const url = new URL(image);
    return url.protocol === "https:" ? url.href : null;
  } catch { return null; }
}