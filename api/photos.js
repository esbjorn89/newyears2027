import { guestFromRequest, json } from "../lib/auth.js";
import { describe, describeAll, measure } from "../lib/photos.js";
import { listAll, putImage, stamp } from "../lib/store.js";

const MAX = 4 * 1024 * 1024;

// Billeder fra aftenen, nyeste først.
export async function GET(request) {
  if (!(await guestFromRequest(request))) return json({ error: "Ikke logget ind" }, 401);
  const items = await describeAll((await listAll("photos/")).map((b) => b.pathname));
  return json(items.sort((a, b) => (a.at < b.at ? 1 : -1)));
}

// Upload ét billede (rå bytes i body, Content-Type image/jpeg osv.)
export async function POST(request) {
  const id = await guestFromRequest(request);
  if (!id) return json({ error: "Ikke logget ind" }, 401);
  const type = request.headers.get("content-type") || "";
  if (!/^image\/(jpeg|png|webp)$/.test(type)) return json({ error: "Kun JPG, PNG eller WebP" }, 415);
  const buf = await request.arrayBuffer();
  if (!buf.byteLength || buf.byteLength > MAX) return json({ error: "Billedet er for stort" }, 413);
  const size = await measure(buf).catch(() => null);
  if (!size) return json({ error: "Filen er ikke et billede" }, 415);
  const ext = type.split("/")[1].replace("jpeg", "jpg");
  const blob = await putImage(`photos/${id}/${stamp()}_${size.join("x")}.${ext}`, buf, type);
  return json({ ok: true, photo: await describe(blob.pathname) });
}
