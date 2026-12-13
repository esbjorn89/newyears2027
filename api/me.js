import { guestFromRequest, json } from "../lib/auth.js";
import { guestName } from "../lib/guests.js";
import { latestByGuest, readJson, fileUrl } from "../lib/store.js";

// Hvem er jeg, og har jeg udfyldt formularen?
export async function GET(request) {
  const id = await guestFromRequest(request);
  if (!id) return json({ error: "Ikke logget ind" }, 401);
  const [answers, avatars] = await Promise.all([latestByGuest("answers/"), latestByGuest("avatars/")]);
  const data = answers[id] ? await readJson(answers[id].pathname) : null;
  return json({
    id,
    name: guestName(id),
    completed: !!data,
    answers: data,
    avatar: avatars[id] ? fileUrl(avatars[id].pathname) : null,
  });
}
