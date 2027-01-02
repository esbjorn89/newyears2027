// Billederne fra aftenen: mål, små udgaver og det, galleriet får at vide om hvert billede.
import { get } from "@vercel/blob";
import sharp from "sharp";
import { guestName } from "./guests.js";
import { cached, fileUrl } from "./store.js";

export const THUMB_WIDTH = 640;

// [bredde, højde], som billedet vises (telefoner gemmer rotationen for sig selv)
export async function measure(bytes) {
  const { autoOrient } = await sharp(bytes).metadata();
  return [autoOrient.width, autoOrient.height];
}

// Nye billeder har målene i filnavnet. For ældre læses de én gang fra filens begyndelse og huskes.
async function sizeOf(pathname) {
  const m = pathname.match(/_(\d+)x(\d+)[-.]/);
  if (m) return [+m[1], +m[2]];
  return cached("size:" + pathname, 30 * 24 * 60 * 60, async () => {
    const r = await get(pathname, { access: "private" });
    return r ? measure(await new Response(r.stream).arrayBuffer()) : null;
  }).catch(() => null);
}

export async function describe(pathname) {
  const [, id, file] = pathname.split("/");
  const [w, h] = (await sizeOf(pathname)) || [4, 3];
  const src = fileUrl(pathname);
  return { src, thumb: `${src}&w=${THUMB_WIDTH}`, w, h, by: guestName(id), byId: id, at: file.slice(0, 24) };
}

// Højst 8 ad gangen, så mange ældre billeder ikke hentes på én gang
export async function describeAll(pathnames) {
  const out = [];
  for (let i = 0; i < pathnames.length; i += 8) out.push(...(await Promise.all(pathnames.slice(i, i + 8).map(describe))));
  return out;
}
