// Alt gemmes i en privat Vercel Blob-butik.
//   answers/<id>/<tid>.json   gæstens svar (nyeste gælder)
//   avatars/<id>/<tid>.jpg    gæstens eget profilbillede (nyeste gælder)
//   photos/<id>/<tid>_<b>x<h>-x.jpg   billeder fra aftenen (ældre filer mangler målene)
//
// Gratisplanen har et loft på antal opslag, så lister og svar huskes i Vercels
// runtime cache. En liste glemmes, så snart der gemmes noget nyt under samme mappe.
import { list, put, get } from "@vercel/blob";
import { getCache } from "@vercel/functions";

const LIST_TTL = 10 * 60;
const FILE_TTL = 30 * 24 * 60 * 60;
const folder = (path) => path.split("/")[0] + "/";

// Cachen er kun en genvej: fejler den, hentes der bare direkte fra lageret.
export async function cached(key, ttl, load) {
  const hit = await getCache().get(key).catch(() => null);
  if (hit != null) return hit;
  const value = await load();
  if (value != null) await getCache().set(key, value, { ttl }).catch(() => {});
  return value;
}
const forget = (pathname) => getCache().delete("list:" + folder(pathname)).catch(() => {});

// prefix er altid en hel mappe, fx "photos/"
export const listAll = (prefix) => cached("list:" + prefix, LIST_TTL, () => fetchList(prefix));

async function fetchList(prefix) {
  const out = [];
  let cursor;
  do {
    const r = await list({ prefix, cursor, limit: 1000 });
    out.push(...r.blobs.map(({ pathname }) => ({ pathname })));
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

// Filer får altid et nyt navn og ændres aldrig, så indholdet kan huskes længe.
export const readJson = (pathname) => cached("json:" + pathname, FILE_TTL, () => fetchJson(pathname));

async function fetchJson(pathname) {
  const r = await get(pathname, { access: "private" });
  if (!r || r.statusCode !== 200) return null;
  return JSON.parse(await new Response(r.stream).text());
}

export async function writeJson(pathname, data) {
  const blob = await put(pathname, JSON.stringify(data), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  await forget(pathname);
  return blob;
}

export async function putImage(pathname, body, contentType) {
  const blob = await put(pathname, body, { access: "private", contentType, addRandomSuffix: true });
  await forget(pathname);
  return blob;
}

export const stamp = () => new Date().toISOString().replace(/[:.]/g, "-");
export const fileUrl = (pathname) => "/api/file?p=" + encodeURIComponent(pathname);
