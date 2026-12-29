import { put, del, get } from "@vercel/blob";
import { guestFromRequest, json } from "../lib/auth.js";
import { guestName } from "../lib/guests.js";
import { listAll } from "../lib/store.js";
import {
  ADMINS, PREFIX, isConfigured, isConnected, searchTracks, getTrack, getPlaylist, addToPlaylist, removeFromPlaylist,
} from "../lib/spotify.js";

// Ét ønske = én fil: <PREFIX>wishes/<spotify-id>.json. Filnavnet sikrer, at et nummer kun kan ønskes én gang.
const DIR = PREFIX + "wishes/";
const MAX_PER_GUEST = 10;
const TRACK_ID = /^[A-Za-z0-9]{22}$/;

const seen = new Map(); // filerne ændres aldrig, kun slettes, så de kan huskes mellem kald
async function wishes() {
  const blobs = await listAll(DIR);
  const all = await Promise.all(
    blobs.map(async (b) => {
      const key = b.pathname + "|" + new Date(b.uploadedAt).getTime();
      if (!seen.has(key)) {
        const r = await get(b.pathname, { access: "private", useCache: false }).catch(() => null);
        if (!r || r.statusCode !== 200) return null;
        seen.set(key, JSON.parse(await new Response(r.stream).text()));
      }
      return seen.get(key);
    })
  );
  return all.filter(Boolean).sort((a, b) => (a.at < b.at ? 1 : -1));
}

const same = (s) => s.toLowerCase().replace(/\s*[-(\[].*\b(remaster(ed)?|version|edit|mix|feat|live)\b.*$/i, "").replace(/[^\p{L}\p{N}]/gu, "");
const sameSong = (a, b) => same(a.name) === same(b.name) && a.artists.split(", ")[0] === b.artists.split(", ")[0];

function fail(e) {
  console.error("Musikønsker:", e.message);
  if (e.status === 429) return json({ error: "Spotify har travlt. Prøv igen om lidt." }, 503);
  if (e.code === "not_connected" || e.code === "invalid_grant") return json({ error: "Spotify er ikke forbundet lige nu." }, 503);
  return json({ error: "Spotify svarede ikke. Prøv igen." }, 502);
}

// Uden q: listen over ønsker. Med q: søg efter numre.
export async function GET(request) {
  const id = await guestFromRequest(request);
  if (!id) return json({ error: "Ikke logget ind" }, 401);
  const q = (new URL(request.url).searchParams.get("q") || "").trim().slice(0, 100);
  try {
    if (q) return json(await searchTracks(q));
    const admin = ADMINS.includes(id);
    const [connected, list] = await Promise.all([isConnected(), wishes()]);
    return json({
      connected,
      max: MAX_PER_GUEST,
      wishes: list.map((w) => ({ ...w, byName: guestName(w.by), canRemove: admin || w.by === id, mine: w.by === id })),
      ...(admin ? { admin: { configured: isConfigured(), playlist: connected ? (await getPlaylist().catch(() => null))?.url || "" : "" } } : {}),
    });
  } catch (e) {
    return fail(e);
  }
}

export async function POST(request) {
  const id = await guestFromRequest(request);
  if (!id) return json({ error: "Ikke logget ind" }, 401);
  const trackId = (await request.json().catch(() => ({})))?.id;
  if (!TRACK_ID.test(trackId || "")) return json({ error: "Ugyldigt nummer" }, 400);

  try {
    const [list, track] = await Promise.all([wishes(), getTrack(trackId)]);
    const dupe = list.find((w) => w.id === track.id || sameSong(w, track));
    if (dupe) return json({ error: `${guestName(dupe.by)} har allerede ønsket den` }, 409);
    if (list.filter((w) => w.by === id).length >= MAX_PER_GUEST) {
      return json({ error: `Du har brugt dine ${MAX_PER_GUEST} ønsker. Fjern et for at vælge et nyt.` }, 409);
    }
    const path = `${DIR}${track.id}.json`;
    try {
      await put(path, JSON.stringify({ ...track, by: id, at: new Date().toISOString() }), {
        access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: false,
      });
    } catch (e) {
      if ((await listAll(path)).length) return json({ error: "Nummeret er lige blevet ønsket" }, 409);
      throw e;
    }
    try {
      await addToPlaylist(track.uri);
    } catch (e) {
      await del(path).catch(() => {});
      throw e;
    }
    return json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}

// Fjern et ønske (sit eget, eller alle for Casper)
export async function DELETE(request) {
  const id = await guestFromRequest(request);
  if (!id) return json({ error: "Ikke logget ind" }, 401);
  const trackId = new URL(request.url).searchParams.get("id") || "";
  if (!TRACK_ID.test(trackId)) return json({ error: "Ugyldigt nummer" }, 400);
  try {
    const w = (await wishes()).find((x) => x.id === trackId);
    if (!w) return json({ ok: true });
    if (w.by !== id && !ADMINS.includes(id)) return json({ error: "Du kan kun fjerne dine egne ønsker" }, 403);
    await removeFromPlaylist(w.uri);
    await del(`${DIR}${w.id}.json`);
    return json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
