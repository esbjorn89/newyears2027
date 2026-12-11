// ─────────────────────────────────────────────────────────────
//  Alt indhold på siden bor her. Ret tekster, menu, billeder og
//  deltagere i denne fil — HTML og CSS skal ikke røres.
//  Tekst i [firkantede parenteser] er pladsholdere.
// ─────────────────────────────────────────────────────────────

export const event = {
  title: "Nytår 2027",
  host: "[Værtens navn]",
  // Nedtællingen tæller ned til dette tidspunkt (dansk tid)
  start: "2026-12-31T17:00:00+01:00",
  arrival: "31. december kl. 17.00",
  place: "[Adresse, by]",
  dresscode: "[Dresscode, fx sort og guld]",
  intro:
    "[En kort velkomst til gæsterne. To-tre linjer om aftenen, stemningen og hvorfor vi samles. Udskift denne tekst i js/content.js.]",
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
  // Madbilleder i mosaikken over menukortet. Det første bliver det store.
  images: [
    "https://www.kokken-jomfruen.dk/wp-content/themes/kokkenjomfruen/_imgcache/org1280_kj-nyta-r-2026-114.jpg",
    "https://www.kokken-jomfruen.dk/wp-content/themes/kokkenjomfruen/_imgcache/org640_kj-nyta-r-2026-093-kopier.jpg",
    "https://www.kokken-jomfruen.dk/wp-content/themes/kokkenjomfruen/_imgcache/org640_kj-nyta-r-2026-111-kopier.jpg",
    "https://www.kokken-jomfruen.dk/wp-content/themes/kokkenjomfruen/_imgcache/org640_kj-nyta-r-2026-105-kopier.jpg",
    "https://www.kokken-jomfruen.dk/wp-content/themes/kokkenjomfruen/_imgcache/org640_kj-nyta-r-2026-110-kopier.jpg",
    "https://www.kokken-jomfruen.dk/wp-content/themes/kokkenjomfruen/_imgcache/org640_kj-nyta-r-2026-109-kopier.jpg",
    "https://www.kokken-jomfruen.dk/wp-content/themes/kokkenjomfruen/_imgcache/org640_kj-nyta-r-2026-106-kopier.jpg",
    "https://www.kokken-jomfruen.dk/wp-content/themes/kokkenjomfruen/_imgcache/org640_kj-nyta-r-2026-107-kopier.jpg",
    "https://www.kokken-jomfruen.dk/wp-content/themes/kokkenjomfruen/_imgcache/org640_kj-nyta-r-2026-104-kopier.jpg",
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
  { name: "Maggie", line: "[Én linje om Maggie]", text: "[To-tre sætninger: hvem er Maggie, hvordan kender vi hinanden, og hvad skal man spørge om ved bordet.]", photo: "" },
  { name: "Casper", line: "[Én linje om Casper]", text: "[To-tre sætninger: hvem er Casper, hvordan kender vi hinanden, og hvad skal man spørge om ved bordet.]", photo: "assets/img/guests/casper.webp" },
  { name: "Stephan", line: "[Én linje om Stephan]", text: "[To-tre sætninger: hvem er Stephan, hvordan kender vi hinanden, og hvad skal man spørge om ved bordet.]", photo: "" },
  { name: "Kayser", line: "[Én linje om Kayser]", text: "[To-tre sætninger: hvem er Kayser, hvordan kender vi hinanden, og hvad skal man spørge om ved bordet.]", photo: "" },
  { name: "Camilla", line: "[Én linje om Camilla]", text: "[To-tre sætninger: hvem er Camilla, hvordan kender vi hinanden, og hvad skal man spørge om ved bordet.]", photo: "" },
  { name: "Jeppe", line: "[Én linje om Jeppe]", text: "[To-tre sætninger: hvem er Jeppe, hvordan kender vi hinanden, og hvad skal man spørge om ved bordet.]", photo: "assets/img/guests/jeppe.webp" },
];
