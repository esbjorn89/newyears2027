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
  place: "Hos Pernille, Strandlodsvej 19G, 2300 København S",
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
  // Betal-knappen. MobilePay tillader ikke forudfyldte links til private numre,
  // så knappen kopierer nummeret og åbner appen. Sæt "link" til et MobilePay Box-betalingslink
  // (https://qr.mobilepay.dk/box/<id>/pay-in?amount=500&message=...) for at få alt udfyldt.
  pay: { phone: "25468664", amount: 500, comment: "Nytår 26/27", label: "Åbn MobilePay", link: "" },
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
    "Svar og betal senest tirsdag den 15. december. Du er først tilmeldt, når pengene er overført til Katrine på 25 46 86 64. Flere vil gerne med, så er du ikke tilmeldt til tiden, går pladsen videre.",
  rules: [
    "Ingen sko indenfor",
    "Ingen confettirør eller anden confetti i lejligheden eller opgangen",
  ],
};

// Video i toppen (fyrværkeri, gratis fra Mixkit). Afspilles uden lyd i loop.
// Billederne nedenfor vises, mens videoen loader, og hvis den ikke kan afspilles.
export const heroVideos = [
  "https://assets.mixkit.co/videos/29418/29418-720.mp4",
  "https://assets.mixkit.co/videos/45739/45739-720.mp4",
];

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

// Faste profilbilleder. En gæst kan selv uploade et nyt i formularen, og så vinder det.
export const guestPhotos = {
  mark: "assets/img/guests/mark.webp",
  katrine: "assets/img/guests/katrine.webp",
  martin: "assets/img/guests/martin.webp",
  casper: "assets/img/guests/casper.webp",
  jeppe: "assets/img/guests/jeppe.webp",
  tenna: "assets/img/guests/tenna.webp",
  ina: "assets/img/guests/ina.webp",
  christian: "assets/img/guests/christian.webp",
};

// Formularen, gæsterne udfylder første gang de logger ind.
// "short" er overskriften på gæstekortet. "options" giver knapper i stedet for et tekstfelt.
export const questions = [
  { key: "line", label: "Beskriv dig selv med tre ord", short: "Tre ord", required: true, max: 60, placeholder: "Fx: Højlydt, sulten, loyal" },
  { key: "nickname", label: "Dit kælenavn (eller flere)", short: "Kælenavn", max: 60, placeholder: "Fx: Kaspe, Bulle, Generalen" },
  { key: "drink", label: "Din yndlingsdrink", short: "Yndlingsdrink", required: true, max: 60, placeholder: "Fx: Espresso martini" },
  { key: "song", label: "Sangen, der får dig ud på dansegulvet", short: "Dansegulvssang", max: 80 },
  { key: "talent", label: "Dit skjulte talent", short: "Skjult talent", max: 100 },
  { key: "canape", label: "Hvis du var en kanapé, var du …", short: "Som kanapé", max: 80 },
  { key: "resolution", label: "Dit nytårsforsæt, som du helt sikkert holder", short: "Nytårsforsæt", max: 120 },
  { key: "best_nye", label: "Dit bedste eller værste nytår nogensinde, på én linje", short: "Bedste/værste nytår", max: 160 },
  { key: "ask_me", label: "Det skal man spørge dig om ved bordet", short: "Spørg mig om", max: 120 },
  { key: "bedtime", label: "Hvornår går du kold nytårsnat?", short: "Går kold", options: ["Før kl. 1", "Kl. 1–3", "Efter kl. 3", "Jeg slukker lyset"] },
  { key: "brings", label: "Hvad bringer du til festen?", short: "Bringer", multi: true, options: ["Dansemoves", "Dårlige jokes", "Gode samtaler", "Stemningen", "Bobler"] },
];
