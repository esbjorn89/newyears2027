import { guestFromRequest, json } from "../lib/auth.js";
import { ADMINS, isConfigured, authorizeUrl, finishConnect } from "../lib/spotify.js";

// Engangsgodkendelse: /api/spotify sender Casper til Spotify, og Spotify sender tilbage hertil.
const COOKIE = "ny_sp";
const cookie = (v, age) => `${COOKIE}=${v}; Path=/api/spotify; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;
const go = (to, setCookie) =>
  new Response(null, { status: 302, headers: { Location: to, "Set-Cookie": setCookie, "Cache-Control": "no-store" } });

export async function GET(request) {
  const id = await guestFromRequest(request);
  if (!ADMINS.includes(id)) return json({ error: "Kun Casper kan forbinde Spotify" }, 403);
  if (!isConfigured()) return json({ error: "SPOTIFY_CLIENT_ID og SPOTIFY_CLIENT_SECRET mangler i Vercel" }, 503);

  const url = new URL(request.url);
  const redirectUri = `https://${url.host}/api/spotify`;
  const { searchParams: q } = url;

  if (!q.has("code") && !q.has("error")) {
    const state = crypto.randomUUID();
    return go(authorizeUrl(redirectUri, state), cookie(state, 600));
  }

  const saved = (request.headers.get("cookie") || "").split(/;\s*/).find((c) => c.startsWith(COOKIE + "="))?.slice(COOKIE.length + 1);
  const done = (result) => go(`/?spotify=${result}#musik`, cookie("", 0));
  if (q.has("error") || !saved || saved !== q.get("state")) return done("fejl");
  try {
    await finishConnect(q.get("code"), redirectUri);
    return done("ok");
  } catch (e) {
    console.error("Spotify-forbindelse fejlede:", e.message);
    return done("fejl");
  }
}
