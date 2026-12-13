// ─────────────────────────────────────────────────────────────
//  Alt indhold på siden bor her. Ret tekster, menu, billeder og
//  deltagere i denne fil — HTML og CSS skal ikke røres.
//  Tekst i [firkantede parenteser] er pladsholdere.
// ─────────────────────────────────────────────────────────────

export const event = {
  title: "Nytår 2027",
  host: "Pernille",
  // Underskrift nederst på siden
  signoff: "Casper, Mark, Ina, Pernille og Katrine",
  // Nedtællingen tæller ned til dette tidspunkt (dansk tid)
  start: "2026-12-31T17:00:00+01:00",
  arrival: "31. december kl. 17.00–17.30",
  place: "Hos Pernille",
  dresscode: "Galla",
  intro:
    "I år holder vi nytår hos Pernille. Find gallatøjet frem, lad skoene blive i entréen, og glæd dig til en aften med god mad, bobler og fest, til vi bliver trætte.",
};

// Aftenens program. "note" er valgfri.
export const schedule = [
  { time: "17.00", title: "Ankomst og velkomstdrinks", note: "Mellem 17.00 og 17.30. Jeppe står bag baren." },
  { time: "18.00", title: "Nytårstale" },
  { time: "18.30", title: "Vi spiser" },
  { time: "22.00", title: "Games og sjov" },
  { time: "23.25", title: "90 års fødselsdagen" },
  { time: "00.00", title: "Vi skåler nytåret ind", note: "Champagne eller Asti og kransekage" },
  { time: "Senere", title: "Vi fester og hygger, til vi bliver trætte" },
];

// Praktisk info
export const practical = {
  price: "500 kr.",
  priceUnit: "pr. person",
  includes: [
    "Velkomstdrink",
    "Buffet med forret, hovedret og dessert",
    "Vin til maden",
    "Snacks",
    "Champagne eller Asti til midnat",
    "Kransekage",
  ],
  bring: "Al anden drikkevare, du gerne vil have, tager du selv med.",
  signup:
    "Svar og betal senest tirsdag den 15. december. Du er først tilmeldt, når pengene er overført til Katrine. Flere vil gerne med, så er du ikke tilmeldt til tiden, går pladsen videre.",
  rules: [
    "Ingen sko indenfor",
    "Ingen confettirør eller anden confetti i lejligheden eller opgangen",
  ],
};

// Stemningsbilleder i toppen. De skifter langsomt og farves guld/sort automatisk.
// Byt gerne til egne billeder, fx "assets/img/hero-1.jpg".
export const heroImages = [
  "https://images.unsplash.com/photo-1608416026650-66b4e0c0c301?auto=format&fit=crop&w=2000&q=70",
  "https://images.unsplash.com/photo-1521478413868-1bbd982fa4a5?auto=format&fit=crop&w=2000&q=70",
  "https://images.unsplash.com/photo-1546271876-af6caec5fae5?auto=format&fit=crop&w=2000&q=70",
];

// Aftenens menu.
// Serveres i rækkefølge. Hver ret kan have en "note".
export const menuInfo = {
  title: "Luksus nytårsbuffet",
  // Tre madbilleder, der ligger rundt om menukortet:
  // 1) stor bue til venstre, 2) lille cirkel øverst til højre, 3) cirkel nederst til højre.
  images: [
    "https://www.kokken-jomfruen.dk/wp-content/themes/kokkenjomfruen/_imgcache/org1280_kj-nyta-r-2026-114.jpg",
    "https://www.kokken-jomfruen.dk/wp-content/themes/kokkenjomfruen/_imgcache/org640_kj-nyta-r-2026-105-kopier.jpg",
    "https://www.kokken-jomfruen.dk/wp-content/themes/kokkenjomfruen/_imgcache/org640_brownie-nytaar-kj-mad-ud-af-huset.jpg",
  ],
  imageAlt: "Nytårsbuffet",
};

export const menu = [
  {
    course: "Velkomst",
    dishes: [
      { dish: "Velkomstdrink à la Jeppe" },
    ],
  },
  {
    course: "Forret",
    dishes: [
      { dish: "Cremet tunmousse", note: "Med dildmarineret kål, kapers og syltede rødløg" },
    ],
  },
  {
    course: "Nytårsbuffet",
    dishes: [
      { dish: "Rosastegt kalvemørbrad med urtesalt" },
      { dish: "Honningmarineret kyllingebryst" },
      { dish: "Rødvinssauce" },
      { dish: "Flødekartoffelgratin" },
      { dish: "Petit kartofler", note: "Bagt med rasp, grana og krydderurter" },
      { dish: "Cremet broccolisalat", note: "Med rosiner, bacon og solsikkekerner" },
      { dish: "Plukket salat med blåbær", note: "Syltede tranebær, saltede peanuts og citroncreme" },
      { dish: "Vin til maden" },
    ],
  },
  {
    course: "Dessert",
    dishes: [
      { dish: "Chokoladebrownie med valnødder", note: "Med solbær og bourbonvaniljecreme" },
    ],
  },
  {
    course: "Ved midnat",
    dishes: [
      { dish: "Champagne eller Asti" },
      { dish: "Kransekage", note: "Kl. 24.00" },
    ],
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
  { name: "Ina", line: "[Én linje om Ina]", text: "[To-tre sætninger: hvem er Ina, hvordan kender vi hinanden, og hvad skal man spørge om ved bordet.]", photo: "" },
  { name: "Mark", line: "[Én linje om Mark]", text: "[To-tre sætninger: hvem er Mark, hvordan kender vi hinanden, og hvad skal man spørge om ved bordet.]", photo: "assets/img/guests/mark.webp" },
  { name: "Peter", line: "[Én linje om Peter]", text: "[To-tre sætninger: hvem er Peter, hvordan kender vi hinanden, og hvad skal man spørge om ved bordet.]", photo: "" },
  { name: "Tenna", line: "[Én linje om Tenna]", text: "[To-tre sætninger: hvem er Tenna, hvordan kender vi hinanden, og hvad skal man spørge om ved bordet.]", photo: "" },
  { name: "Katrine", line: "[Én linje om Katrine]", text: "[To-tre sætninger: hvem er Katrine, hvordan kender vi hinanden, og hvad skal man spørge om ved bordet.]", photo: "assets/img/guests/katrine.webp" },
  { name: "Martin", line: "[Én linje om Martin]", text: "[To-tre sætninger: hvem er Martin, hvordan kender vi hinanden, og hvad skal man spørge om ved bordet.]", photo: "assets/img/guests/martin.webp" },
  { name: "Pernille", line: "[Én linje om Pernille]", text: "[To-tre sætninger: hvem er Pernille, hvordan kender vi hinanden, og hvad skal man spørge om ved bordet.]", photo: "" },
  { name: "Casper", line: "[Én linje om Casper]", text: "[To-tre sætninger: hvem er Casper, hvordan kender vi hinanden, og hvad skal man spørge om ved bordet.]", photo: "assets/img/guests/casper.webp" },
  { name: "Jeppe", line: "[Én linje om Jeppe]", text: "[To-tre sætninger: hvem er Jeppe, hvordan kender vi hinanden, og hvad skal man spørge om ved bordet.]", photo: "assets/img/guests/jeppe.webp" },
];
