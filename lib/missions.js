// Hemmelige missioner. Ligger kun på serveren (lib/ serveres ikke).
// Hver gæst ser sin egen mission efter at have tastet sin kode.
// Ved midnat afsløres alle missioner for alle gæster.

// Midnat nytårsnat, dansk tid (UTC+1).
export const REVEAL_AT = "2027-01-01T00:00:00+01:00";

export const MISSIONS = {
  ina: {
    code: "7236",
    title: "Rejsebureauet",
    text: "Overbevis mindst én gæst om, at du har booket en hemmelig rejse til et helt absurd sted, fx et fyrtårn på Færøerne eller en kamelfarm i Jylland. Du har vundet, når de har stillet dig tre opfølgende spørgsmål om turen.",
  },
  mark: {
    code: "4571",
    title: "Ananas-agenten",
    text: "Du elsker absurde spørgsmål, så nu skal du stille dem: stil tre forskellige gæster et helt absurd spørgsmål under middagen, hvor ordet “ananas” indgår. Hold masken, ingen må gennemskue, at det er en mission.",
  },
  peter: {
    code: "1647",
    title: "Professoren",
    text: "Del tre fuldstændig opdigtede “fakta” ved bordet, fx om champagne, nytårstraditioner eller kransekage. Du har klaret den, når mindst én gæst siger “det vidste jeg ikke!”.",
  },
  tenna: {
    code: "3484",
    title: "Skålmesteren",
    text: "Skål med fem forskellige gæster før desserten, gerne nogle du ikke kender i forvejen. Ved hver skål skal du finde ud af, hvad de skåler for i 2027.",
  },
  katrine: {
    code: "6672",
    title: "Danselæreren",
    text: "Lær en anden gæst et nyt dansetrin før kl. 22, og afslut med en ægte cheerleader-finale. I skal vise det frem foran mindst tre tilskuere.",
  },
  martin: {
    code: "6586",
    title: "Stats-rekorden",
    text: "Udfordr en gæst til at nævne så mange amerikanske stater som muligt på ét minut. Slå dem bagefter med stil, og lad som om, du aldrig har prøvet før.",
  },
  pernille: {
    code: "8655",
    title: "Det skjulte talent",
    text: "Få mindst to gæster til at gætte på dit skjulte talent, og bekræft det mest absurde gæt med et helt alvorligt ansigt. Hold fast i historien resten af aftenen.",
  },
  casper: {
    code: "1745",
    title: "Skyggeskålen",
    text: "Få to gæster til at skåle med hinanden, uden at de opdager, at det var dig, der stod bag. Undervejs skal du få mindst tre gæster til at grine af den samme dårlige joke.",
  },
  jeppe: {
    code: "9057",
    title: "Den hemmelige bartender",
    text: "Opfind aftenens hemmelige drink, giv den et fjollet navn og få mindst tre gæster til at bestille den ved navn.",
  },
  victor: {
    code: "5343",
    title: "Komplimentjægeren",
    text: "Få et kompliment for dit tøj før desserten, uden at fiske efter det. Bonus: få nogen til at skrive dit nummer på en serviet.",
  },
  christian: {
    code: "4738",
    title: "Talentspejderen",
    text: "Find tre gæster, du ikke kendte før i aften, og få hver af dem til at afsløre deres skjulte talent. Når du har alle tre, må du gerne vise dit eget med mariekiksene.",
  },
  cristina: {
    code: "2918",
    title: "Nytårsjournalisten",
    text: "Få tre forskellige gæster til at fortælle dig deres bedste eller vildeste nytårsminde. Kår den bedste historie i dit stille sind, og giv fortælleren et ekstra skål kl. 24.",
  },
};
