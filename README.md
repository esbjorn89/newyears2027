# Nytår 2027

Onepager til nytårsaften: velkomst, aftenens menu, billeder og gæsterne.

Ren statisk side uden build-trin (HTML, CSS og en lille ES-modul).

## Ret indholdet

Alt indhold ligger i **`js/content.js`**: tekster, menu, billeder og deltagere.
Tekster i `[firkantede parenteser]` er pladsholdere og vises i grå, så de er nemme at spotte.

Billeder lægges i `assets/img/` og refereres som `"assets/img/navn.jpg"`.

## Kør lokalt

```sh
npx serve .
```

## Hosting

Importér repoet på Vercel (Framework: *Other*, ingen build-kommando). Hver PR får automatisk et preview-link.

## Gæsteuploads (senere)

Galleriet renderes fra en liste (`photos` i `content.js`) via `renderPhotos()` i `js/main.js`.
Når upload kommer til, kan listen hentes fra et API (fx Vercel Blob + en serverless funktion) og sendes til samme funktion.
