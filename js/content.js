// ─────────────────────────────────────────────────────────────
//  Alt indhold på siden bor her. Ret tekster, menu, billeder og
//  deltagere i denne fil — HTML og CSS skal ikke røres.
//  Tekst i [firkantede parenteser] er pladsholdere.
// ─────────────────────────────────────────────────────────────

export const event = {
  title: "Nytår 2027",
  host: "[Værtens navn]",
  // Tidspunkt for nedtællingen (dansk tid)
  midnight: "2027-01-01T00:00:00+01:00",
  arrival: "31. december kl. 18.00",
  place: "[Adresse, by]",
  dresscode: "[Dresscode, fx sort og guld]",
  intro:
    "[En kort velkomst til gæsterne. To-tre linjer om aftenen, stemningen og hvorfor vi samles. Udskift denne tekst i js/content.js.]",
};

// Serveres i rækkefølge. "pairing" kan udelades.
export const menu = [
  {
    course: "Velkomst",
    dish: "[Snack og bobler]",
    note: "[Kort beskrivelse af retten]",
    pairing: "[Champagne]",
  },
  {
    course: "Forret",
    dish: "[Rettens navn]",
    note: "[Ingredienser, tilberedning]",
    pairing: "[Vin]",
  },
  {
    course: "Mellemret",
    dish: "[Rettens navn]",
    note: "[Ingredienser, tilberedning]",
    pairing: "[Vin]",
  },
  {
    course: "Hovedret",
    dish: "[Rettens navn]",
    note: "[Ingredienser, tilberedning]",
    pairing: "[Vin]",
  },
  {
    course: "Dessert",
    dish: "[Rettens navn]",
    note: "[Ingredienser, tilberedning]",
    pairing: "[Dessertvin]",
  },
  {
    course: "Ved midnat",
    dish: "Kransekage og champagne",
    note: "[Evt. en tradition eller et ritual]",
  },
];

// Billeder lægges i assets/img/. "src" tom = pladsholder.
// "shape": "tall", "wide" eller udelad for standard.
// Gæsteuploads tilføjes senere som flere objekter i samme format.
export const photos = [
  { src: "", alt: "[Billedtekst]", shape: "tall" },
  { src: "", alt: "[Billedtekst]" },
  { src: "", alt: "[Billedtekst]", shape: "wide" },
  { src: "", alt: "[Billedtekst]" },
  { src: "", alt: "[Billedtekst]", shape: "tall" },
  { src: "", alt: "[Billedtekst]" },
  { src: "", alt: "[Billedtekst]" },
  { src: "", alt: "[Billedtekst]", shape: "wide" },
];

// "photo" tom = monogram med initialer.
export const guests = [
  { name: "[Fornavn Efternavn]", line: "[Én linje om personen]", text: "[To-tre sætninger: hvem er de, hvordan kender vi dem, og hvad skal man spørge dem om ved bordet.]", photo: "" },
  { name: "[Fornavn Efternavn]", line: "[Én linje om personen]", text: "[To-tre sætninger: hvem er de, hvordan kender vi dem, og hvad skal man spørge dem om ved bordet.]", photo: "" },
  { name: "[Fornavn Efternavn]", line: "[Én linje om personen]", text: "[To-tre sætninger: hvem er de, hvordan kender vi dem, og hvad skal man spørge dem om ved bordet.]", photo: "" },
  { name: "[Fornavn Efternavn]", line: "[Én linje om personen]", text: "[To-tre sætninger: hvem er de, hvordan kender vi dem, og hvad skal man spørge dem om ved bordet.]", photo: "" },
  { name: "[Fornavn Efternavn]", line: "[Én linje om personen]", text: "[To-tre sætninger: hvem er de, hvordan kender vi dem, og hvad skal man spørge dem om ved bordet.]", photo: "" },
  { name: "[Fornavn Efternavn]", line: "[Én linje om personen]", text: "[To-tre sætninger: hvem er de, hvordan kender vi dem, og hvad skal man spørge dem om ved bordet.]", photo: "" },
];
