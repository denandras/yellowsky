/**
 * Webhook recovery for the shop — re-drives a paid session that the Stripe
 * webhook never delivered or failed to finish.
 *
 * There is no orders table: YellowSky's "did we handle it" state lives in the
 * Stripe session's own metadata (`tacito_invoice_id`, `confirmation_email_sent`,
 * `order_notified`, `tacito_error`). So a recovery run is simply the normal
 * handler, called again on a session that Stripe says is paid. Every marker
 * check inside `handleSuccessfulOrder` makes that idempotent:
 *
 *   - confirmation mail only when `confirmation_email_sent !== "1"`;
 *   - számla only when `tacito_invoice_id` is unset (Idempotency-Key ys:<id>:…);
 *   - Discord ping only when `order_notified !== "1"`.
 *
 * Auth: cron secret header (Vercel cron) or `?key=<ADMIN_API_KEY>`.
 */
import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import Stripe from "stripe";

import { getStripeSecretKey } from "@/lib/stripe-config";
import { validateAdminAuth } from "@/lib/auth-utils";
import { recoverSession } from "@/app/api/webhooks/stripe/route";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

/** How far back a "missed" order can still be recovered, in days. */
const LOOKBACK_DAYS = 10;

function authorized(req: NextRequest): boolean {
  // Same `?key=` auth as every other admin route in this app.
  if (validateAdminAuth(req).valid) return true;
  // Vercel cron: Authorization: Bearer $CRON_SECRET.
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) return false;
  // Timing-safe compare: a plain === leaks the secret byte-by-byte through
  // response timing on a route that touches orders and invoices.
  const given = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${cronSecret}`);
  return given.length === want.length && timingSafeEqual(given, want);
}

export async function GET(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const dryRun = req.nextUrl.searchParams.get("dryRun") === "1";
  const secretKey = getStripeSecretKey();
  if (!secretKey) {
    return NextResponse.json({ error: "Stripe not configured" }, { status: 500 });
  }
  const stripe = new Stripe(secretKey, { apiVersion: "2026-04-22.dahlia" });

  const since = Math.floor(Date.now() / 1000) - LOOKBACK_DAYS * 86400;
  const checked: unknown[] = [];
  const recovered: unknown[] = [];
  const errors: unknown[] = [];

  let startingAfter: string | undefined;
  for (;;) {
    const page = await stripe.checkout.sessions.list({
      created: { gte: since },
      limit: 100,
      ...(startingAfter ? { starting_after: startingAfter } : {}),
    });

    for (const session of page.data) {
      // Only ours: the marker is the gate (no marker = another app's session).
      if (session.metadata?.app !== "ys") continue;
      if (session.payment_status !== "paid") continue;

      const m = session.metadata ?? {};
      const missed = !m.tacito_invoice_id || m.confirmation_email_sent !== "1" || m.order_notified !== "1";
      if (!missed) continue;

      const done = {
        session: session.id,
        created: session.created,
        missing: [
          !m.tacito_invoice_id ? "invoice" : null,
          m.confirmation_email_sent !== "1" ? "confirmation_email" : null,
          m.order_notified !== "1" ? "discord_note" : null,
        ].filter(Boolean),
        tacito_error: m.tacito_error ?? null,
      };
      checked.push(done);

      if (dryRun) continue;
      try {
        const result = await recoverSession(session.id, stripe);
        recovered.push({ ...done, result });
      } catch (err) {
        errors.push({ session: session.id, error: err instanceof Error ? err.message : String(err) });
      }
    }

    if (!page.has_more) break;
    startingAfter = page.data[page.data.length - 1]?.id;
    if (!startingAfter) break;
  }

  return NextResponse.json({
    dryRun,
    lookbackDays: LOOKBACK_DAYS,
    checked,
    recovered,
    errors,
  });
}
