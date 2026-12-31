import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getS4Config } from "./s4-config";

/**
 * Direct-from-R2 artwork URLs.
 *
 * The shop used to hand the browser `/api/media/file?token=…`, which streamed
 * the bytes through a Vercel function (and then through the image optimizer on
 * top of it) — every artwork byte crossed Vercel twice and was metered as Fast
 * Origin / Fast Data Transfer. Pre-signed R2 URLs are fetched by the browser
 * straight from the bucket's S3 endpoint: zero bytes through Vercel, and R2
 * has no egress fee.
 *
 * Only used when the bucket really is R2 (`sites-public` on
 * r2.cloudflarestorage.com); local dev pointing at tb1 keeps the signed
 * `/api/media/file` route, which also still serves OG images and e-mails.
 */

let cachedClient: S3Client | null = null;
let cachedKey = "";

function isR2(): boolean {
  const cfg = getS4Config();
  return !!cfg && cfg.endpoint.includes("r2.cloudflarestorage.com") && cfg.bucket === "sites-public";
}

function getClient(): S3Client | null {
  const cfg = getS4Config();
  if (!cfg || !isR2()) return null;

  const key = `${cfg.endpoint}|${cfg.bucket}|${cfg.accessKeyId}`;
  if (cachedClient && cachedKey === key) return cachedClient;

  cachedClient = new S3Client({
    region: cfg.region || "auto",
    endpoint: cfg.endpoint,
    // path style keeps the host at <account>.r2.cloudflarestorage.com and
    // puts the bucket in the path — no wildcard DNS needed
    forcePathStyle: true,
    credentials: {
      accessKeyId: cfg.accessKeyId,
      secretAccessKey: cfg.secretAccessKey,
    },
  });
  cachedKey = key;
  return cachedClient;
}

/** R2 caps SigV4 GET pre-signing at 7 days; round the expiry to a 3-day grid
 *  so the same URL comes out of every render in that window and the browser
 *  keeps hitting its own cache instead of re-downloading. */
export function variantTtlSeconds(nowMs: number = Date.now()): number {
  const GRID = 3 * 24 * 3600;
  const now = Math.floor(nowMs / 1000);
  const boundary = Math.ceil((now + 3600) / GRID) * GRID;
  return Math.max(3600, Math.min(6 * 24 * 3600, boundary - now));
}

export async function presignMediaKey(key: string): Promise<string | null> {
  const client = getClient();
  const cfg = getS4Config();
  if (!client || !cfg) return null;

  try {
    return await getSignedUrl(
      client,
      new GetObjectCommand({ Bucket: cfg.bucket, Key: key }),
      { expiresIn: variantTtlSeconds() },
    );
  } catch {
    return null;
  }
}

/** `documents/.../_yellowsky/_web/` → `documents/.../_yellowsky/_web-media/` */
export function mediaVariantsPrefix(artPrefix: string): string {
  return artPrefix.endsWith("_web/")
    ? `${artPrefix.slice(0, -"_web/".length)}_web-media/`
    : `${artPrefix}_web-media/`;
}

export { isR2 };
