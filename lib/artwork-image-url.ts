import { createMediaAccessToken, nextMediaTokenExpiry } from "./media-access-token";
import { getMediaTokenSecret, getS4ArtPrefix } from "./s4-config";
import { SITE_URL } from "./config";

/**
 * Builds a signed media URL for an artwork, for use outside the shop pages
 * (order confirmation e-mail). Uses the .jpg preview when the artwork came in
 * as .png: same basename, roughly a tenth of the bytes, which is what an e-mail
 * client should download.
 *
 * Returns null when anything is missing - a missing thumbnail must never break
 * the e-mail.
 */
export function artworkImageUrl(filename: string | null | undefined): string | null {
  const prefix = getS4ArtPrefix();
  // Same trimmed helper the shop signs with — never read the raw env here.
  const secret = getMediaTokenSecret();
  if (!prefix || !secret || !filename) return null;

  const base = filename.replace(/\.[^.]+$/, "");
  const name = `${base}.jpg`;
  const token = createMediaAccessToken(
    { key: `${prefix}${name}`, name, exp: nextMediaTokenExpiry() },
    secret,
  );
  return `${SITE_URL}/api/media/file?token=${encodeURIComponent(token)}`;
}
