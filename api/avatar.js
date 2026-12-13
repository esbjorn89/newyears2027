import { guestFromRequest, json } from "../lib/auth.js";
import { putImage, fileUrl, stamp } from "../lib/store.js";

// Gæstens eget profilbillede.
export async function POST(request) {
  const id = await guestFromRequest(request);
  if (!id) return json({ error: "Ikke logget ind" }, 401);
  const type = request.headers.get("content-type") || "";
  if (!/^image\/(jpeg|png|webp)$/.test(type)) return json({ error: "Kun JPG, PNG eller WebP" }, 415);
  const buf = await request.arrayBuffer();
  if (!buf.byteLength || buf.byteLength > 4 * 1024 * 1024) return json({ error: "Billedet er for stort" }, 413);
  const blob = await putImage(`avatars/${id}/${stamp()}.jpg`, buf, type);
  return json({ ok: true, src: fileUrl(blob.pathname) });
}
