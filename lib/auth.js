// Login med personlige links: /?g=<token>. Tokens ligger i miljøvariablen
// GUEST_TOKENS som "token:id,token:id,...". Sessionen er en signeret cookie.
import { GUEST_IDS } from "./guests.js";

export const COOKIE = "ny_s";
const enc = new TextEncoder();

function b64url(buf) {
  let s = "";
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sign(msg) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET mangler");
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", key, enc.encode(msg)));
}

function tokenMap() {
  const map = new Map();
  for (const pair of (process.env.GUEST_TOKENS || "").split(",")) {
    const [t, id] = pair.split(":").map((s) => s && s.trim());
    if (t && id && GUEST_IDS.has(id)) map.set(t, id);
  }
  return map;
}

export const guestFromToken = (token) => (token && tokenMap().get(token)) || null;

export async function makeSession(id) {
  return `${id}.${await sign("guest:" + id)}`;
}

export async function readSession(request) {
  const raw = (request.headers.get("cookie") || "")
    .split(/;\s*/)
    .find((c) => c.startsWith(COOKIE + "="));
  if (!raw) return null;
  const [id, sig] = raw.slice(COOKIE.length + 1).split(".");
  if (!id || !sig || !GUEST_IDS.has(id)) return null;
  return (await sign("guest:" + id)) === sig ? id : null;
}

// Til API'et: cookie, eller ?g=<token> (praktisk ved test).
export async function guestFromRequest(request) {
  const id = await readSession(request);
  if (id) return id;
  return guestFromToken(new URL(request.url).searchParams.get("g"));
}

export function sessionHeader(value) {
  return `${COOKIE}=${value}; Path=/; Max-Age=${60 * 60 * 24 * 90}; HttpOnly; Secure; SameSite=Lax`;
}

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "private, no-store" },
  });
