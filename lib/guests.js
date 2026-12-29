// Gæstelisten. id bruges i links, billeder og svar. Rækkefølgen er rækkefølgen på siden.
export const GUESTS = [
  { id: "ina", name: "Ina" },
  { id: "mark", name: "Mark" },
  { id: "peter", name: "Peter" },
  { id: "tenna", name: "Tenna" },
  { id: "katrine", name: "Katrine" },
  { id: "martin", name: "Martin" },
  { id: "pernille", name: "Pernille" },
  { id: "casper", name: "Casper" },
  { id: "jeppe", name: "Jeppe" },
  { id: "victor", name: "Victor" },
  { id: "christian", name: "Christian" },
  { id: "cristina", name: "Cristina" },
  { id: "josh", name: "Josh" },
  { id: "annlouise", name: "Ann-Louise" },
];
export const GUEST_IDS = new Set(GUESTS.map((g) => g.id));
export const guestName = (id) => GUESTS.find((g) => g.id === id)?.name ?? id;
