// Forbindelsen til Spotify. Kun på serveren.
//   spotify/auth/<tid>.json           Caspers godkendelse (nyeste gælder, deles af preview og live)
//   <PREFIX>playlist/<ejer>/<tid>.json  playlisten for miljøet (ældste gælder)
import { listAll, readJson, writeJson, stamp } from "./store.js";

export const ADMINS = ["casper"];
const isProd = process.env.VERCEL_ENV === "production";
// Preview deler Blob-butik med den live side, så testønsker får deres egen mappe og playliste.
export const PREFIX = isProd ? "music/" : "preview-music/";
const PLAYLIST_NAME = isProd ? "Nytår 2027" : "Nytår 2027 (test)";
const SCOPES = "playlist-modify-private playlist-modify-public";
const AUTH = "spotify/auth/";

const env = (k) => (process.env[k] || "").trim();
export const isConfigured = () => !!(env("SPOTIFY_CLIENT_ID") && env("SPOTIFY_CLIENT_SECRET"));

export class SpotifyError extends Error {
  constructor(message, status, code) { super(message); this.status = status; this.code = code; }
}

export function authorizeUrl(redirectUri, state) {
  return "https://accounts.spotify.com/authorize?" + new URLSearchParams({
    client_id: env("SPOTIFY_CLIENT_ID"),
    response_type: "code",
    redirect_uri: redirectUri,
    scope: SCOPES,
    state,
    show_dialog: "true",
  });
}

async function tokenRequest(params) {
  const r = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      authorization: "Basic " + btoa(`${env("SPOTIFY_CLIENT_ID")}:${env("SPOTIFY_CLIENT_SECRET")}`),
      "content-type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams(params),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new SpotifyError(`Spotify-login: ${data.error || r.status}`, r.status, data.error);
  return data;
}

async function latestAuth() {
  const blobs = await listAll(AUTH);
  if (!blobs.length) return null;
  return readJson(blobs.map((b) => b.pathname).sort().at(-1));
}

export async function isConnected() {
  return isConfigured() && !!(await latestAuth())?.refreshToken;
}

// Kaldes én gang, når Casper har godkendt hos Spotify.
export async function finishConnect(code, redirectUri) {
  const t = await tokenRequest({ grant_type: "authorization_code", code, redirect_uri: redirectUri });
  const me = await call(t.access_token, "GET", "/me");
  await writeJson(`${AUTH}${stamp()}.json`, { refreshToken: t.refresh_token, owner: me.id });
  cached = null;
  await getPlaylist();
}

let cached = null; // { token, owner, until }
async function session(force = false) {
  if (!force && cached && cached.until > Date.now()) return cached;
  const auth = await latestAuth();
  if (!auth?.refreshToken) throw new SpotifyError("Spotify er ikke forbundet", 503, "not_connected");
  const t = await tokenRequest({ grant_type: "refresh_token", refresh_token: auth.refreshToken });
  // Spotify sender nogle gange en ny refresh token, og så virker den gamle ikke længere.
  if (t.refresh_token && t.refresh_token !== auth.refreshToken) {
    await writeJson(`${AUTH}${stamp()}.json`, { ...auth, refreshToken: t.refresh_token });
  }
  cached = { token: t.access_token, owner: auth.owner, until: Date.now() + (t.expires_in - 120) * 1000 };
  return cached;
}

async function call(token, method, path, body) {
  const r = await fetch("https://api.spotify.com/v1" + path, {
    method,
    headers: { authorization: `Bearer ${token}`, ...(body ? { "content-type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new SpotifyError(`Spotify: ${data.error?.message || r.status}`, r.status);
  return data;
}

async function spotify(method, path, body) {
  try {
    return await call((await session()).token, method, path, body);
  } catch (e) {
    if (e.status !== 401) throw e;
    return call((await session(true)).token, method, path, body);
  }
}

const slim = (t) => ({
  id: t.id,
  uri: t.uri,
  name: t.name,
  artists: t.artists.map((a) => a.name).join(", "),
  image: t.album?.images?.filter((i) => !i.width || i.width >= 64).at(-1)?.url || "",
  url: t.external_urls?.spotify || "",
});

export async function searchTracks(q) {
  const r = await spotify("GET", "/search?" + new URLSearchParams({ q, type: "track", limit: "10" }));
  return (r.tracks?.items || []).filter((t) => t && t.is_playable !== false).map(slim);
}
export const getTrack = async (id) => slim(await spotify("GET", `/tracks/${id}`));

let playlist = null;
export async function getPlaylist() {
  const { owner } = await session();
  if (playlist?.owner === owner) return playlist;
  const dir = `${PREFIX}playlist/${encodeURIComponent(owner)}/`;
  const oldest = async () => {
    const blobs = await listAll(dir);
    return blobs.length ? readJson(blobs.map((b) => b.pathname).sort()[0]) : null;
  };
  let p = await oldest();
  if (!p) {
    const made = await spotify("POST", "/me/playlists", {
      name: PLAYLIST_NAME,
      description: "Gæsternes musikønsker til nytårsfesten",
      public: false,
    });
    await writeJson(`${dir}${stamp()}.json`, { id: made.id, url: made.external_urls?.spotify || "" });
    p = await oldest();
  }
  return (playlist = { ...p, owner });
}

export const addToPlaylist = async (uri) => spotify("POST", `/playlists/${(await getPlaylist()).id}/items`, { uris: [uri] });
export const removeFromPlaylist = async (uri) => spotify("DELETE", `/playlists/${(await getPlaylist()).id}/items`, { items: [{ uri }] });
