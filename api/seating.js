import { guestFromRequest, json } from "../lib/auth.js";
import { DEFAULT_SEATS, SEATING_ADMINS, validSeats } from "../lib/seating.js";
import { listAll, readJson, writeJson, stamp } from "../lib/store.js";

// Testversioner deler lager med den rigtige side, så de gemmer for sig selv.
const PREFIX = process.env.VERCEL_ENV === "production" ? "seating/" : "preview-seating/";

export async function GET(request) {
  const id = await guestFromRequest(request);
  if (!id) return json({ error: "Ikke logget ind" }, 401);
  const newest = (await listAll(PREFIX)).map((b) => b.pathname).sort().pop();
  const saved = newest ? (await readJson(newest).catch(() => null))?.seats : null;
  return json({ seats: validSeats(saved) ? saved : DEFAULT_SEATS, canEdit: SEATING_ADMINS.includes(id) });
}

export async function POST(request) {
  const id = await guestFromRequest(request);
  if (!id) return json({ error: "Ikke logget ind" }, 401);
  if (!SEATING_ADMINS.includes(id)) return json({ error: "Kun Casper kan ændre bordplanen" }, 403);
  const body = await request.json().catch(() => null);
  if (!validSeats(body?.seats)) return json({ error: "Bordplanen mangler en gæst" }, 400);
  await writeJson(`${PREFIX}${stamp()}.json`, { seats: body.seats, by: id });
  return json({ ok: true, seats: body.seats });
}
