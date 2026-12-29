// Bordplanen: ét langbord med 5 på hver langside og 1 for hver bordende.
// Rækkefølgen går hele vejen rundt om bordet:
//   [0]     bordenden til venstre
//   [1-5]   den ene langside, fra venstre mod højre
//   [6]     bordenden til højre
//   [7-11]  den anden langside, fra højre mod venstre
// Plads 1 sidder over for 11, 2 over for 10, 3 over for 9 osv.
// Listen er forslaget, der vises, indtil en admin har gemt en ny plan på siden.
// Josh og Ann-Louise er ikke middagsgæster og står derfor ikke her.
export const DEFAULT_SEATS = [
  "pernille",
  "mark", "tenna", "peter", "martin", "victor",
  "casper",
  "christian", "cristina", "jeppe", "katrine", "ina",
];

// Hvem må flytte rundt på pladserne?
export const SEATING_ADMINS = ["casper"];

// En plan er kun gyldig, hvis alle middagsgæster står der præcis én gang.
export const validSeats = (s) =>
  Array.isArray(s) && s.length === DEFAULT_SEATS.length &&
  new Set(s).size === s.length && s.every((id) => DEFAULT_SEATS.includes(id));
