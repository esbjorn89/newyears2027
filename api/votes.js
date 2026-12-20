import { guestFromRequest, json } from "../lib/auth.js";
import { GUESTS, GUEST_IDS } from "../lib/guests.js";
import { CATEGORIES, OPENS_AT, CLOSES_AT, ADMINS } from "../lib/votes.js";
import { listAll, readJson, writeJson } from "../lib/store.js";

const isProd = process.env.VERCEL_ENV === "production";
// Preview deler Blob-butik med den live side, så testafstemninger gemmes et andet sted.
const PREFIX = isProd ? "votes/" : "preview-votes/";
const opens = new Date(OPENS_AT).getTime();
const closes = new Date(CLOSES_AT).getTime();

// På preview er afstemningen altid åben, og resultatet kan ses med ?reveal=1.
function state(request) {
  const now = Date.now();
  if (!isProd) return new URL(request.url).searchParams.get("reveal") === "1" ? "closed" : "open";
  if (now < opens) return "soon";
  if (now >= closes) return "closed";
  return "open";
}

async function allVotes() {
  const blobs = await listAll(PREFIX);
  const out = {};
  await Promise.all(
    blobs.map(async (b) => {
      const id = b.pathname.slice(PREFIX.length).replace(/\.json$/, "");
      if (GUEST_IDS.has(id)) out[id] = await readJson(b.pathname).catch(() => null);
    })
  );
  return out;
}

// Fuld stilling til admin: alle med stemmer, flest først, og alle beskrivelser.
function standings(votes) {
  const res = {};
  for (const c of CATEGORIES) {
    const count = {};
    const notes = [];
    for (const [voter, v] of Object.entries(votes)) {
      const pick = v?.[c.key];
      if (!pick || pick === voter || !GUEST_IDS.has(pick)) continue;
      count[pick] = (count[pick] || 0) + 1;
      if (c.note && v[c.key + "Note"]) notes.push({ about: pick, text: v[c.key + "Note"] });
    }
    res[c.key] = {
      ranking: Object.entries(count).sort((a, b) => b[1] - a[1]).map(([id, n]) => ({ id, votes: n })),
      notes,
    };
  }
  return res;
}

function tally(votes) {
  const res = {};
  for (const c of CATEGORIES) {
    const count = {};
    const notes = [];
    for (const [voter, v] of Object.entries(votes)) {
      const pick = v?.[c.key];
      if (!pick || pick === voter || !GUEST_IDS.has(pick)) continue;
      count[pick] = (count[pick] || 0) + 1;
      const note = v?.[c.key + "Note"];
      if (c.note && note) notes.push({ about: pick, text: note });
    }
    const max = Math.max(0, ...Object.values(count));
    const winners = max ? Object.keys(count).filter((id) => count[id] === max) : [];
    res[c.key] = {
      winners,
      votes: max,
      // Kun beskrivelser af vinderens øjeblik vises.
      notes: notes.filter((n) => winners.includes(n.about)).map((n) => n.text),
    };
  }
  return res;
}

export async function GET(request) {
  const id = await guestFromRequest(request);
  if (!id) return json({ error: "Ikke logget ind" }, 401);
  const s = state(request);
  const votes = s === "soon" ? {} : await allVotes();
  return json({
    state: s,
    opensAt: OPENS_AT,
    closesAt: CLOSES_AT,
    categories: CATEGORIES,
    mine: votes[id] || null,
    voters: Object.values(votes).filter(Boolean).length,
    total: GUESTS.length,
    results: s === "closed" ? tally(votes) : null,
    admin: ADMINS.includes(id)
      ? { voted: GUESTS.filter((g) => votes[g.id]).map((g) => g.id), standings: standings(s === "soon" ? {} : votes) }
      : null,
  });
}

export async function POST(request) {
  const id = await guestFromRequest(request);
  if (!id) return json({ error: "Ikke logget ind" }, 401);
  const s = state(request);
  if (s !== "open") return json({ error: s === "soon" ? "Afstemningen er ikke åbnet endnu" : "Afstemningen er lukket" }, 403);
  const body = await request.json().catch(() => ({}));
  const vote = { at: new Date().toISOString() };
  for (const c of CATEGORIES) {
    const pick = body[c.key];
    if (!pick) continue;
    if (pick === id) return json({ error: "Du kan ikke stemme på dig selv" }, 400);
    if (!GUEST_IDS.has(pick)) return json({ error: "Ukendt gæst" }, 400);
    vote[c.key] = pick;
    if (c.note && body[c.key + "Note"]) vote[c.key + "Note"] = String(body[c.key + "Note"]).trim().slice(0, 140);
  }
  await writeJson(`${PREFIX}${id}.json`, vote);
  return json({ ok: true, mine: vote });
}
