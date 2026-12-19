// Hemmelige missioner. Ligger kun på serveren (lib/ serveres ikke).
// Hver gæst ser sin egen mission efter at have tastet sin kode.
// Ved midnat afsløres alle missioner for alle gæster.

// Midnat nytårsnat, dansk tid (UTC+1).
export const REVEAL_AT = "2027-01-01T00:00:00+01:00";

export const MISSIONS = {
  ina: {
    code: "7236",
    title: "Agenten fra Riviera",
    text: "Overbevis mindst én gæst om, at du tilbragte sommeren 1925 på Den Franske Riviera sammen med Gatsby. Du har vundet, når de har stillet dig tre opfølgende spørgsmål om rejsen.",
  },
  mark: {
    code: "4571",
    title: "Luftskibet",
    text: "Du elsker absurde spørgsmål, så nu skal du stille dem: stil tre forskellige gæster et helt absurd spørgsmål under middagen, hvor ordet “zeppelin” indgår. Ingen må gennemskue, at det er en mission.",
  },
  peter: {
    code: "1647",
    title: "Professoren",
    text: "Del tre fuldstændig opdigtede “fakta” om 1920'erne ved bordet, fx om forbudstiden eller jazzens opfindelse. Du har klaret den, når mindst én gæst siger “det vidste jeg ikke!”.",
  },
  tenna: {
    code: "3484",
    title: "Skålmesteren",
    text: "Få hele bordet til at skåle fem gange, før desserten bliver serveret. Hver skål skal have en ny, og gerne absurd, grund.",
  },
  katrine: {
    code: "6672",
    title: "Danselæreren",
    text: "Lær en anden gæst et Charleston-trin før kl. 22, og afslut med en ægte cheerleader-finale. I skal vise det frem foran mindst tre tilskuere.",
  },
  martin: {
    code: "6586",
    title: "Stats-rekorden",
    text: "Få en gæst til at tage Ross Gellers udfordring: nævn så mange amerikanske stater som muligt på ét minut. Slå dem bagefter med stil, og lad som om, du aldrig har prøvet før.",
  },
  pernille: {
    code: "8655",
    title: "Det skjulte talent",
    text: "Få mindst to gæster til at gætte på dit skjulte talent, og bekræft det mest absurde gæt med et helt alvorligt ansigt. Hold fast i historien resten af aftenen.",
  },
  casper: {
    code: "1745",
    title: "Skyggeskålen",
    text: "Få to gæster til at skåle med hinanden, uden at de opdager, at det var dig, der stod bag. Undervejs skal du hilse på mindst tre gæster med et Joey-agtigt “How you doin'?”.",
  },
  jeppe: {
    code: "9057",
    title: "Den hemmelige bartender",
    text: "Opfind aftenens hemmelige drink, giv den et navn fra 1920'erne og få mindst tre gæster til at bestille den ved navn.",
  },
  victor: {
    code: "5343",
    title: "Dandyen",
    text: "Få et kompliment for dit tøj før desserten, uden at fiske efter det. Bonus: få nogen til at skrive dit nummer på en serviet.",
  },
  christian: {
    code: "4738",
    title: "Talen",
    text: "Hold en uventet tale før kl. 22: rejs dig, slå på glasset og hold en kort, rørende skåltale for Victor, din gamle pædagog.",
  },
};
