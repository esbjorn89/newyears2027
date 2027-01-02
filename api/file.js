import { get } from "@vercel/blob";
import sharp from "sharp";
import { guestFromRequest } from "../lib/auth.js";
import { THUMB_WIDTH } from "../lib/photos.js";

// Et billede ændrer sig aldrig (nye får nye navne), så Vercels cache må gemme det længe.
// Så tæller kun første visning på lagerets loft. middleware.js tjekker gæsten før cachen.
const KEEP = {
  "Cache-Control": "private, max-age=31536000, immutable",
  "Vercel-CDN-Cache-Control": "public, max-age=31536000",
  "X-Content-Type-Options": "nosniff",
};
const fail = (text, status) => new Response(text, { status, headers: { "Cache-Control": "no-store" } });

// Viser et privat billede til en logget-ind gæst. Med &w=640 fås den lille udgave til galleriet.
export async function GET(request) {
  if (!(await guestFromRequest(request))) return fail("Ikke logget ind", 401);
  const q = new URL(request.url).searchParams;
  const p = q.get("p") || "";
  if (!/^(photos|avatars)\/[a-z]+\/[\w.\-]+$/.test(p)) return fail("Ugyldig sti", 400);
  const w = q.get("w");
  if (w !== null && w !== String(THUMB_WIDTH)) return fail("Ugyldig størrelse", 400);

  const r = await get(p, { access: "private" });
  if (!r) return fail("Ikke fundet", 404);
  const original = (body) => new Response(body, { headers: { ...KEEP, "Content-Type": r.blob.contentType } });
  if (w === null) return original(r.stream);

  const bytes = Buffer.from(await new Response(r.stream).arrayBuffer());
  try {
    const small = await sharp(bytes).rotate().resize({ width: THUMB_WIDTH, withoutEnlargement: true }).webp({ quality: 76 }).toBuffer();
    return new Response(small, { headers: { ...KEEP, "Content-Type": "image/webp" } });
  } catch (e) {
    console.error("Kunne ikke lave lille udgave af", p, e);
    return original(bytes);
  }
}
