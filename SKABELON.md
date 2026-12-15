# Sådan genbruger du siden til et nyt event

Denne pakke er nytårssiden præcis, som den så ud den 15. december 2026. Den kan bruges som skabelon til andre events.

## Hvad du skal ændre

1. **Tekster og indhold:** `public/js/content.js`
   - `event`: titel, vært, dato og tid (`start` styrer nedtællingen), sted, påklædning, intro og underskrift.
   - `schedule`: programmet. `practical`: pris, betaling, tilmelding og husregler. `menu` og `menuInfo`: menukortet.
   - `questions`: formularens spørgsmål (felter med `options` bliver til knapper, `multi: true` gør flere valg muligt).
   - `guestPhotos`: faste portrætter pr. gæst (læg billederne i `public/assets/img/guests/`, 450 × 600 px webp).
2. **Gæsteliste:** `lib/guests.js` (id med små bogstaver og navn).
3. **Hero-video og billeder:** `heroVideos` og `heroImages` i `content.js`.
4. **Farver og skrifter:** øverst i `public/css/style.css` (`--gold`, `--gold-pale`, `--black`, `--serif`, `--script`, `--sans`).

## Sådan sætter du det op på Vercel

1. Opret et nyt GitHub-repo, og læg filerne fra pakken i det.
2. Opret et nyt projekt på Vercel ud fra repoet. Der er intet build-trin.
3. Opret en Blob-butik under Storage, og forbind den til projektet. Vælg **privat** adgang.
4. Tilføj to miljøvariabler under Settings, Environment Variables:
   - `SESSION_SECRET`: en lang tilfældig tekst (fx 48 tegn).
   - `GUEST_TOKENS`: én token pr. gæst i formatet `token:id,token:id,...`, hvor `id` matcher `lib/guests.js`. Brug tilfældige tokens på 16 tegn.
5. Deploy. Hver gæst får linket `https://<dit-domæne>/?g=<token>`.

## Godt at vide

- Uden gyldigt link vises låsesiden (`public/locked.html`).
- Svar, avatarer og gæsternes billeder ligger kun i Blob-butikken, ikke i koden. En ny butik betyder en tom side.
- Pakken indeholder portrætterne og teksterne fra nytår 2026/27. Skift dem ud, før siden bruges til et nyt event.
