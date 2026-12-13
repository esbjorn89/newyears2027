import { del } from "@vercel/blob";
import { guestFromRequest, json } from "../lib/auth.js";
import { writeJson, readJson, putImage, latestByGuest, listAll } from "../lib/store.js";
import { get } from "@vercel/blob";

// Midlertidig selvtest af lageret. Fjernes igen.
export async function GET(request) {
  if ((await guestFromRequest(request)) !== "casper") return json({ error: "nej" }, 401);
  const out = {};
  try {
    const w = await writeJson("selftest/casper/a.json", { hej: 1 });
    out.write = w.pathname;
    out.read = await readJson(w.pathname);
    const img = await putImage("selftest/casper/x.jpg", new Uint8Array([255, 216, 255, 217]), "image/jpeg");
    out.img = img.pathname;
    const g = await get(img.pathname, { access: "private" });
    out.imgStatus = g?.statusCode;
    out.imgType = g?.blob?.contentType;
    out.latest = Object.keys(await latestByGuest("selftest/"));
    const all = await listAll("selftest/");
    out.count = all.length;
    await del(all.map((b) => b.url));
    out.after = (await listAll("selftest/")).length;
  } catch (e) {
    out.error = String(e && e.stack || e).slice(0, 600);
  }
  return json(out);
}
