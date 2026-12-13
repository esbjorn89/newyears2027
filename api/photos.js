import { guestFromRequest, json } from "../lib/auth.js";
import { guestName } from "../lib/guests.js";
import { listAll, putImage, fileUrl, stamp } from "../lib/store.js";

const MAX = 4 * 1024 * 1024;

// Billeder fra aftenen, nyeste først.
export async function GET(request) {
  if (!(await guestFromRequest(request))) return json({ error: "Ikke logget ind" }, 401);
  const blobs = await listAll("photos/");
  const items = blobs
    .map((b) => {
      const [, id, file] = b.pathname.split("/");
      return { src: fileUrl(b.pathname), by: guestName(id), byId: id, at: file.slice(0, 24) };
    })
    .sort((a, b) => (a.at < b.at ? 1 : -1));
  return json(items);
}

// Upload ét billede (rå bytes i body, Content-Type image/jpeg osv.)
export async function POST(request) {
  const id = await guestFromRequest(request);
  if (!id) return json({ error: "Ikke logget ind" }, 401);
  const type = request.headers.get("content-type") || "";
  if (!/^image\/(jpeg|png|webp)$/.test(type)) return json({ error: "Kun JPG, PNG eller WebP" }, 415);
  const buf = await request.arrayBuffer();
  if (!buf.byteLength || buf.byteLength > MAX) return json({ error: "Billedet er for stort" }, 413);
  const ext = type.split("/")[1].replace("jpeg", "jpg");
  const blob = await putImage(`photos/${id}/${stamp()}.${ext}`, buf, type);
  return json({ ok: true, src: fileUrl(blob.pathname) });
}
