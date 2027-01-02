// ─────────────────────────────────────────────────────────────
//  Alt indhold på siden bor her. Ret tekster, billeder og
//  deltagere i denne fil — HTML og CSS skal ikke røres.
//  Tekst i [firkantede parenteser] er pladsholdere.
// ─────────────────────────────────────────────────────────────

export const event = {
  title: "Nytår 2027",
  host: "Pernille",
  // Underskrift nederst på siden
  signoff: "Casper, Mark, Ina, Pernille og Katrine",
  arrival: "31. december kl. 17.00–17.30",
  place: "Strandlodsvej 19G, 2300 København S",
  dresscode: "Galla",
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
  victor: "assets/img/guests/victor.webp?v=2",
  peter: "assets/img/guests/peter.webp",
  pernille: "assets/img/guests/pernille.webp",
  josh: "assets/img/guests/josh.webp",
  annlouise: "assets/img/guests/annlouise.webp",
  cristina: "assets/img/guests/cristina.webp",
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
