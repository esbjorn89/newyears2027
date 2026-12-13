// Låser hele siden. Kun gæster med et personligt link (eller en gyldig cookie) kommer ind.
import { next, rewrite } from "@vercel/functions";
import { guestFromToken, makeSession, readSession, sessionHeader } from "./lib/auth.js";

export const config = {
  matcher: ["/((?!api/|locked\\.html|favicon).*)"],
};

export default async function middleware(request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("g");
  if (token) {
    const id = guestFromToken(token);
    if (id) {
      url.searchParams.delete("g");
      return new Response(null, {
        status: 302,
        headers: {
          Location: url.pathname + url.search,
          "Set-Cookie": sessionHeader(await makeSession(id)),
          "Cache-Control": "no-store",
        },
      });
    }
  }
  if (await readSession(request)) {
    return next({ headers: { "Cache-Control": "private, no-cache", "X-Robots-Tag": "noindex" } });
  }
  return rewrite(new URL("/locked.html", request.url), { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
