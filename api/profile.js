import { guestFromRequest, json } from "../lib/auth.js";
import { GUEST_IDS } from "../lib/guests.js";
import { writeJson, stamp } from "../lib/store.js";
import { questions } from "../public/js/content.js";

const clean = (v, max = 300) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

// Gem gæstens svar fra formularen.
export async function POST(request) {
  const id = await guestFromRequest(request);
  if (!id) return json({ error: "Ikke logget ind" }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Ugyldige data" }, 400); }

  const out = {};
  for (const q of questions) {
    let v = clean(body[q.key], q.max || 300);
    if (q.options && v) {
      const picked = v.split(", ").filter((o) => q.options.includes(o));
      v = q.multi ? picked.join(", ") : picked[0] || "";
    }
    if (q.required && !v) return json({ error: `Udfyld: ${q.label}` }, 400);
    if (v) out[q.key] = v;
  }
  out.knows = (Array.isArray(body.knows) ? body.knows : [])
    .filter((k) => k && GUEST_IDS.has(k.id) && k.id !== id)
    .slice(0, 20)
    .map((k) => ({ id: k.id, how: clean(k.how, 80) }));
  out.savedAt = new Date().toISOString();

  await writeJson(`answers/${id}/${stamp()}.json`, out);
  return json({ ok: true });
}
