import { guestFromRequest, json } from "../lib/auth.js";
import { GUESTS } from "../lib/guests.js";
import { latestByGuest, readJson, fileUrl } from "../lib/store.js";

// Alle gæster med svar og eget profilbillede.
export async function GET(request) {
  if (!(await guestFromRequest(request))) return json({ error: "Ikke logget ind" }, 401);
  const [answers, avatars] = await Promise.all([latestByGuest("answers/"), latestByGuest("avatars/")]);
  const list = await Promise.all(
    GUESTS.map(async (g) => ({
      ...g,
      answers: answers[g.id] ? await readJson(answers[g.id].pathname).catch(() => null) : null,
      avatar: avatars[g.id] ? fileUrl(avatars[g.id].pathname) : null,
    }))
  );
  return json(list);
}
