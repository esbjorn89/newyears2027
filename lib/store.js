// Alt gemmes i en privat Vercel Blob-butik.
//   answers/<id>/<tid>.json   gæstens svar (nyeste gælder)
//   avatars/<id>/<tid>.jpg    gæstens eget profilbillede (nyeste gælder)
//   photos/<id>/<tid>-x.jpg   billeder fra aftenen
import { list, put, get } from "@vercel/blob";

export async function listAll(prefix) {
  const out = [];
  let cursor;
  do {
    const r = await list({ prefix, cursor, limit: 1000 });
    out.push(...r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}

// Nyeste blob pr. gæst under et prefix: { id: blob }
export async function latestByGuest(prefix) {
  const latest = {};
  for (const b of await listAll(prefix)) {
    const id = b.pathname.slice(prefix.length).split("/")[0];
    if (!latest[id] || b.pathname > latest[id].pathname) latest[id] = b;
  }
  return latest;
}

export async function readJson(pathname) {
  const r = await get(pathname, { access: "private" });
  if (!r || r.statusCode !== 200) return null;
  return JSON.parse(await new Response(r.stream).text());
}

export async function writeJson(pathname, data) {
  return put(pathname, JSON.stringify(data), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
}

export async function putImage(pathname, body, contentType) {
  return put(pathname, body, { access: "private", contentType, addRandomSuffix: true });
}

export const stamp = () => new Date().toISOString().replace(/[:.]/g, "-");
export const fileUrl = (pathname) => "/api/file?p=" + encodeURIComponent(pathname);
