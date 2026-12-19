import { guestFromRequest, json } from "../lib/auth.js";
import { GUESTS } from "../lib/guests.js";
import { MISSIONS, REVEAL_AT } from "../lib/missions.js";

const revealTime = new Date(REVEAL_AT).getTime();
// På preview kan afsløringen testes med ?reveal=1. På den live side virker det ikke.
const isRevealed = (request) =>
  Date.now() >= revealTime ||
  (process.env.VERCEL_ENV !== "production" && new URL(request.url).searchParams.get("reveal") === "1");

const all = () =>
  GUESTS.filter((g) => MISSIONS[g.id]).map((g) => ({ id: g.id, name: g.name, title: MISSIONS[g.id].title, text: MISSIONS[g.id].text }));

// Status: er der en mission, og er de afsløret?
export async function GET(request) {
  const id = await guestFromRequest(request);
  if (!id) return json({ error: "Ikke logget ind" }, 401);
  const revealed = isRevealed(request);
  return json({ revealAt: REVEAL_AT, revealed, hasMission: !!MISSIONS[id], all: revealed ? all() : null });
}

// Lås egen mission op med koden.
export async function POST(request) {
  const id = await guestFromRequest(request);
  if (!id) return json({ error: "Ikke logget ind" }, 401);
  const m = MISSIONS[id];
  if (!m) return json({ error: "Ingen mission" }, 404);
  const { code } = await request.json().catch(() => ({}));
  // Lille pause gør det kedeligt at gætte koden.
  await new Promise((r) => setTimeout(r, 600));
  if (String(code || "").trim() !== m.code) return json({ error: "Forkert kode" }, 403);
  return json({ title: m.title, text: m.text });
}
