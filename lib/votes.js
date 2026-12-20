// Live-afstemning. Hver gæst har én stemme pr. kategori og kan ikke stemme på sig selv.
// Stemmer kan ændres, indtil afstemningen lukker. Vinderne afsløres ved lukning.

export const CATEGORIES = [
  { key: "dress", title: "Aftenens bedst klædte", hint: "Hvem bærer gallaen bedst?" },
  { key: "funny", title: "Aftenens sjoveste person", hint: "Hvem får dig til at grine mest?" },
  { key: "moment", title: "Aftenens bedste øjeblik", hint: "Hvem stod bag det øjeblik, vi taler om i morgen?", note: true },
];

// Dansk tid (UTC+1). Åbner ved ankomst, lukker og afslører ved midnat.
export const OPENS_AT = "2026-12-31T17:00:00+01:00";
export const CLOSES_AT = "2027-01-01T00:00:00+01:00";

// Kan se live-stillingen og hvem der har stemt, før vinderne afsløres.
export const ADMINS = ["casper"];
