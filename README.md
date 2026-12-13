# Nytår 2027

Privat side til nytårsaften: program, menu, billeder, gæster og tråde mellem gæsterne.

## Opbygning

- `public/` er den statiske side (HTML, CSS, JS, billeder). Intet build-trin.
- `public/js/content.js` har alt indhold: tekster, program, menu, formularens spørgsmål og faste profilbilleder.
- `lib/guests.js` er gæstelisten (id og navn).
- `middleware.js` låser hele siden. Uden gyldigt link eller cookie vises `public/locked.html`.
- `api/` er serverfunktioner: `me`, `profile` (svar), `guests`, `photos` (liste og upload), `avatar`, `file` (viser private billeder).
- Svar og billeder ligger i en privat Vercel Blob-butik (`answers/`, `avatars/`, `photos/`).

## Login

Hver gæst har et personligt link: `https://nytaar-2027-one.vercel.app/?g=<token>`.
Tokens ligger i Vercel-miljøvariablen `GUEST_TOKENS` som `token:id,token:id,...`.
`SESSION_SECRET` signerer login-cookien. Ny gæst: tilføj i `lib/guests.js` og i `GUEST_TOKENS`.

Formularen vises, hver gang gæsten åbner siden, indtil den er udfyldt.
