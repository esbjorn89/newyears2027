// Låser hele siden. Kun gæster med et personligt link (eller en gyldig cookie) kommer ind.
import { next, rewrite } from "@vercel/functions";
import { guestFromRequest, guestFromToken, makeSession, readSession, sessionHeader } from "./lib/auth.js";

export const config = {
  // /api/file er med, fordi billederne ligger i Vercels cache: låsen skal tjekkes før cachen.
  matcher: ["/((?!api/|locked|favicon).*)", "/api/file"],
};

export default async function middleware(request) {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/")) {
    if (await guestFromRequest(request)) return next();
    return new Response("Ikke logget ind", { status: 401, headers: { "Cache-Control": "no-store" } });
  }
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
  return rewrite(new URL("/locked", request.url), { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
