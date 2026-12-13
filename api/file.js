import { get } from "@vercel/blob";
import { guestFromRequest } from "../lib/auth.js";

// Viser et privat billede til en logget-ind gæst.
export async function GET(request) {
  if (!(await guestFromRequest(request))) return new Response("Ikke logget ind", { status: 401 });
  const p = new URL(request.url).searchParams.get("p") || "";
  if (!/^(photos|avatars)\/[a-z]+\/[\w.\-]+$/.test(p)) return new Response("Ugyldig sti", { status: 400 });
  const r = await get(p, { access: "private", ifNoneMatch: request.headers.get("if-none-match") ?? undefined });
  if (!r) return new Response("Ikke fundet", { status: 404 });
  if (r.statusCode === 304) {
    return new Response(null, { status: 304, headers: { ETag: r.blob.etag, "Cache-Control": "private, max-age=86400" } });
  }
  return new Response(r.stream, {
    headers: {
      "Content-Type": r.blob.contentType,
      "X-Content-Type-Options": "nosniff",
      ETag: r.blob.etag,
      "Cache-Control": "private, max-age=86400",
    },
  });
}
