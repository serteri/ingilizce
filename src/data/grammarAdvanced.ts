import type { BaseTopic, Snippet } from "./grammar";
import { fill, fix, pick, type Question } from "./questions";

type Compact = {
  id: string;
  title: string;
  summary: string;
  focus: string;
  /** "Heading" followed by bilingual points "English → Türkçe". */
  sections: [string, ...string[]][];
  /** EN|TR */
  phrases: string[];
  /** EN|TR|note */
  examples: string[];
  /** wrong|right|why */
  mistakes: string[];
  snippet: Snippet;
  questions: Question[];
};

function topic(c: Compact): BaseTopic {
  const split = (row: string) => row.split("|");
  return {
    id: c.id,
    title: c.title,
    level: "",
    summary: c.summary,
    focus: c.focus,
    sections: c.sections.map(([title, ...points]) => ({ title, points })),
    phrases: c.phrases.map(split).map(([en, tr]) => ({ en, tr })),
    examples: c.examples.map(split).map(([en, tr, note]) => ({ en, tr, note })),
    mistakes: c.mistakes.map(split).map(([wrong, right, why]) => ({ wrong, right, why })),
    snippet: c.snippet,
    questions: c.questions,
  };
}

const chat = (title: string, explanation: string, rows: string[]): Snippet => ({
  title,
  explanation,
  lines: rows.map((r) => {
    const [who, text, tr] = r.split("|");
    return { who, text, tr };
  }),
});

export const ADVANCED_TOPICS: BaseTopic[] = [
  topic({
    id: "comparatives",
    title: "Comparatives & Superlatives",
    summary: "Karşılaştırma ve en üstünlük",
    focus: "Comparative and superlative adjectives with than and the; as ... as",
    sections: [
      [
        "Form / Yapı",
        "Short adjectives add -er / -est: cheap, cheaper, the cheapest. → Kısa sıfatlar -er / -est alır.",
        "Long adjectives use more / the most: more expensive. → Uzun sıfatlarda more / the most kullanılır.",
        "Irregular: good, better, the best; bad, worse, the worst. → Düzensiz sıfatlar ezberlenir.",
        "Equality: as tall as; not as tall as. → Eşitlik as ... as ile kurulur.",
      ],
    ],
    phrases: ["much better than|-den çok daha iyi", "not as good as|... kadar iyi değil", "the best in town|şehirdeki en iyisi"],
    examples: [
      "This bag is cheaper than that one.|Bu çanta ötekinden daha ucuz.|than = -den",
      "She is the tallest student in the class.|O sınıftaki en uzun öğrenci.|the + -est",
      "The train is more comfortable than the bus.|Tren otobüsten daha rahat.|uzun sıfat: more",
      "Today is not as cold as yesterday.|Bugün dün kadar soğuk değil.|not as ... as",
    ],
    mistakes: [
      "He is more tall than me.|He is taller than me.|Kısa sıfatta more değil -er kullanılır.",
      "This is the most good café.|This is the best café.|good düzensizdir: better, the best.",
      "My car is faster that yours.|My car is faster than yours.|Karşılaştırmada than gelir.",
    ],
    snippet: chat("Telefon seçimi", "-er / more ... than iki şeyi, the -est / the most bir gruptaki en üstünü anlatır.", [
      "A|Which phone is better?|Hangi telefon daha iyi?",
      "B|The black one is cheaper than the white one.|Siyah olan beyazdan daha ucuz.",
      "A|But the white one has a better camera.|Ama beyazın kamerası daha iyi.",
      "B|It is also the most expensive one here.|Aynı zamanda buradaki en pahalısı.",
    ]),
    questions: [
      pick("Istanbul is ___ than Ankara.", ["bigger", "more big", "biggest"], "bigger", "Tek heceli sıfat: bigger."),
      fix("She is more happy today.", "She is happier today", "happy → happier."),
      fill("This is the ___ (bad) film I know.", "worst", "bad → worst."),
      fill("Gold is ___ (expensive) than silver.", "more expensive", "Uzun sıfat: more."),
      pick("He isn't as fast ___ you.", ["than", "as", "like"], "as", "as ... as kalıbı."),
      fill("My sister is ___ (young) than me.", "younger"),
    ],
  }),
  topic({
    id: "passive-voice",
    title: "Passive Voice",
    summary: "Edilgen yapı: işi kimin yaptığı değil, ne olduğu",
    focus: "Passive voice: be + past participle in present simple, past simple, present perfect and with modals",
    sections: [
      [
        "Form / Yapı",
        "Passive = be + past participle: The room is cleaned. → Edilgen: be + üçüncü hal.",
        "The tense is shown by be: is made, was made, has been made. → Zamanı be fiili gösterir.",
        "Use by for the doer when it matters: written by Orwell. → Yapan önemliyse by ile belirtilir.",
        "Modals: must be done, can be seen. → Modal sonrası be + V3.",
      ],
    ],
    phrases: ["It is said that...|...olduğu söylenir", "made in Turkey|Türkiye'de üretilmiş", "has been cancelled|iptal edildi"],
    examples: [
      "The office is cleaned every evening.|Ofis her akşam temizlenir.|is + V3",
      "This bridge was built in 1973.|Bu köprü 1973'te yapıldı.|was + V3",
      "Your order has been sent.|Siparişiniz gönderildi.|has been + V3",
      "The form must be signed today.|Form bugün imzalanmalı.|must be + V3",
    ],
    mistakes: [
      "The cake was make by my mother.|The cake was made by my mother.|be'den sonra üçüncü hal gelir.",
      "The room is clean every day by staff.|The room is cleaned every day by staff.|Edilgende fiil V3 olmalı.",
      "It was happened yesterday.|It happened yesterday.|happen nesne almaz; edilgen yapılamaz.",
    ],
    snippet: chat("Kargo sorusu", "Gönderiyi kimin yaptığı önemsiz olduğu için edilgen yapı kullanılıyor.", [
      "A|Has my package been sent?|Paketim gönderildi mi?",
      "B|Yes, it was shipped this morning.|Evet, bu sabah yollandı.",
      "A|When will it be delivered?|Ne zaman teslim edilecek?",
      "B|It should be delivered by Friday.|Cumaya kadar teslim edilmesi gerekir.",
    ]),
    questions: [
      pick("English ___ all over the world.", ["is spoken", "speaks", "is speaking"], "is spoken", "Genel durum: is + V3."),
      fill("The windows ___ (clean) yesterday.", "were cleaned", "Geçmiş: were + V3."),
      fix("The letter was wrote by Ali.", "The letter was written by Ali", "write → written."),
      fill("My bike has ___ (steal).", "been stolen", "has been + V3."),
      pick("This must ___ today.", ["be finished", "finish", "been finished"], "be finished", "modal + be + V3."),
      fill("Coffee ___ (grow) in Brazil.", "is grown"),
    ],
  }),
  topic({
    id: "conditionals",
    title: "Second & Third Conditionals",
    summary: "Hayali şimdi ve geçmiş koşullar",
    focus: "Second conditional (if + past, would) and third conditional (if + past perfect, would have)",
    sections: [
      [
        "Second / Hayali şimdi",
        "If + past simple, would + verb: If I had time, I would help. → Şu an gerçek olmayan durum.",
        "If I were you... is used for advice. → Tavsiye verirken If I were you denir.",
      ],
      [
        "Third / Gerçekleşmemiş geçmiş",
        "If + past perfect, would have + V3: If I had left earlier, I would have caught it. → Geçmişte olmamış bir şeyi hayal eder.",
        "Do not use would after if. → if'ten sonra would gelmez.",
      ],
    ],
    phrases: ["If I were you,|Yerinde olsam,", "I would have called|arardım (ama aramadım)", "What would you do?|Sen ne yapardın?"],
    examples: [
      "If I had a car, I would drive to work.|Arabam olsaydı işe onunla giderdim.|second",
      "If I were you, I would accept the offer.|Yerinde olsam teklifi kabul ederdim.|tavsiye",
      "If we had left earlier, we would have arrived on time.|Daha erken çıksaydık vaktinde varırdık.|third",
      "She would have passed if she had studied.|Çalışsaydı geçerdi.|sonuç başta da olabilir",
    ],
    mistakes: [
      "If I would have money, I would travel.|If I had money, I would travel.|if'ten sonra would gelmez.",
      "If I had known, I would told you.|If I had known, I would have told you.|Third: would have + V3.",
      "If I studied yesterday, I would pass.|If I had studied yesterday, I would have passed.|Geçmiş için past perfect gerekir.",
    ],
    snippet: chat("Kaçan fırsat", "had + V3 ve would have gerçekleşmemiş geçmişi; would ise şimdiki hayali sonucu anlatır.", [
      "A|Did you apply for that job?|O işe başvurdun mu?",
      "B|No. If I had seen the advert, I would have applied.|Hayır. İlanı görseydim başvururdum.",
      "A|There is another opening now.|Şimdi başka bir açık var.",
      "B|If the salary were better, I would consider it.|Maaş daha iyi olsa düşünürdüm.",
    ]),
    questions: [
      fill("If I ___ (win) the lottery, I would buy a house.", "won", "Second: if + past."),
      pick("If she had asked, I ___ her.", ["would help", "would have helped", "will help"], "would have helped", "Third: would have + V3."),
      fix("If I would know her number, I would call.", "If I knew her number, I would call", "if + past simple."),
      fill("If we had taken a taxi, we ___ (not / miss) the flight.", "wouldn't have missed", "wouldn't have + V3."),
      pick("If I ___ you, I'd rest.", ["were", "am", "would be"], "were", "Tavsiye kalıbı."),
      fill("If he ___ (leave) earlier, he would have seen us.", "had left"),
    ],
  }),
  topic({
    id: "reported-speech",
    title: "Reported Speech",
    summary: "Söylenenleri aktarma",
    focus: "Reported statements and questions with backshift of tenses; say and tell",
    sections: [
      [
        "Backshift / Zaman kayması",
        "present → past: 'I am busy' → She said she was busy. → Şimdiki zaman bir geri gider.",
        "will → would, can → could. → Modallar da geriye kayar.",
        "tell needs a person: He told me. say does not: He said that. → tell kişi ister.",
        "Reported questions use statement order: She asked where I lived. → Aktarılan soruda düz cümle sırası.",
      ],
    ],
    phrases: ["He told me that...|Bana ...olduğunu söyledi", "She asked if...|...olup olmadığını sordu", "the next day|ertesi gün"],
    examples: [
      "He said he was tired.|Yorgun olduğunu söyledi.|am → was",
      "She told me she would call.|Bana arayacağını söyledi.|will → would",
      "They asked where we lived.|Nerede oturduğumuzu sordular.|düz sıra",
      "I asked if he could help.|Yardım edip edemeyeceğini sordum.|if",
    ],
    mistakes: [
      "He said me he was busy.|He told me he was busy.|Kişiyle tell kullanılır.",
      "She asked where did I live.|She asked where I lived.|Aktarılan soruda did kullanılmaz.",
      "He told that he is coming yesterday.|He said that he was coming.|tell kişi ister; zaman geri kayar.",
    ],
    snippet: chat("Toplantı notu", "Başkasının sözü aktarılırken zaman bir adım geri kayar.", [
      "A|What did the manager say?|Müdür ne dedi?",
      "B|She said the meeting was cancelled.|Toplantının iptal edildiğini söyledi.",
      "A|Did she mention a new date?|Yeni bir tarih verdi mi?",
      "B|She told us she would email it tonight.|Bu gece e-postayla yollayacağını söyledi.",
    ]),
    questions: [
      fill("'I am hungry.' → He said he ___ hungry.", "was", "am → was."),
      pick("She ___ me the news.", ["said", "told", "spoke"], "told", "tell + kişi."),
      fill("'I will help.' → She said she ___ help.", "would", "will → would."),
      fix("He asked where was the station.", "He asked where the station was", "Düz cümle sırası."),
      fill("'Can you swim?' → He asked if I ___ swim.", "could", "can → could."),
      pick("They asked ___ we were ready.", ["if", "that", "do"], "if", "Evet/hayır sorusu: if."),
    ],
  }),
  topic({
    id: "inversion",
    title: "Inversion for Emphasis",
    summary: "Vurgu için devrik yapı",
    focus: "Inversion after negative adverbials: never, rarely, not only, no sooner, only then",
    sections: [
      [
        "Negative openers / Olumsuz başlangıçlar",
        "Never, rarely, seldom at the start need question order: Never have I seen this. → Başa gelirse soru sırası kullanılır.",
        "Not only did he lie, but he also stole. → Not only sonrası yardımcı fiil öne geçer.",
        "No sooner had we sat down than the phone rang. → ...-er ...-mez anlamı verir.",
        "Only then did I understand. → Ancak o zaman anladım.",
      ],
    ],
    phrases: ["Not only... but also|yalnızca ... değil, aynı zamanda", "Under no circumstances|hiçbir koşulda", "Little did I know|nereden bilebilirdim"],
    examples: [
      "Never have I seen such a view.|Hiç böyle bir manzara görmedim.|have I",
      "Not only is she smart, but she is also kind.|Yalnızca zeki değil, aynı zamanda nazik.|is she",
      "Rarely do we get such a chance.|Böyle bir fırsat nadiren çıkar.|do we",
      "Only later did he admit the mistake.|Hatayı ancak sonradan kabul etti.|did he",
    ],
    mistakes: [
      "Never I have felt so calm.|Never have I felt so calm.|Yardımcı fiil özneden önce gelir.",
      "Not only he sings, but he also dances.|Not only does he sing, but he also dances.|Do-support gerekir.",
      "No sooner had we left when it rained.|No sooner had we left than it rained.|No sooner ... than.",
    ],
    snippet: chat("Sunum sonrası", "Devrik yapı resmi ve vurgulu bir ton verir.", [
      "A|How did the presentation go?|Sunum nasıl geçti?",
      "B|Rarely have I seen the board so interested.|Yönetimi nadiren bu kadar ilgili gördüm.",
      "A|So they approved the budget?|Yani bütçeyi onayladılar mı?",
      "B|Not only did they approve it, but they increased it.|Yalnızca onaylamadılar, artırdılar da.",
    ]),
    questions: [
      pick("Never ___ such nonsense.", ["I have heard", "have I heard", "I heard"], "have I heard", "Devrik yapı."),
      fix("Rarely we see him.", "Rarely do we see him", "do + özne."),
      fill("Not only ___ he rude, but he was also late.", "was", "was he."),
      pick("No sooner had I arrived ___ they left.", ["when", "than", "that"], "than", "No sooner ... than."),
      fill("Only then ___ I realise the truth.", "did", "did + özne."),
      fill("Under no circumstances ___ you open this door.", "should", undefined, ["must"]),
    ],
  }),
  topic({
    id: "mixed-cleft",
    title: "Mixed Conditionals & Cleft Sentences",
    summary: "Karma koşullar ve ayrık cümleler",
    focus: "Mixed conditionals and cleft sentences with it is ... that and what ... is",
    sections: [
      [
        "Mixed conditionals / Karma koşul",
        "Past condition, present result: If I had slept, I would feel better now. → Geçmiş koşul, şimdiki sonuç.",
        "Present condition, past result: If I were careful, I wouldn't have lost it. → Genel özellik, geçmiş sonuç.",
      ],
      [
        "Cleft sentences / Ayrık cümle",
        "It was Ali who called. → Arayan Ali'ydi (özneyi vurgular).",
        "What I need is a break. → İhtiyacım olan şey bir mola.",
      ],
    ],
    phrases: ["What I mean is...|Demek istediğim...", "It's the timing that matters|Önemli olan zamanlama", "If I hadn't..., I'd be...|...masaydım şimdi ...olurdum"],
    examples: [
      "If I had accepted the job, I would live in London now.|İşi kabul etseydim şimdi Londra'da yaşardım.|karma",
      "It was the price that put me off.|Beni vazgeçiren fiyattı.|It ... that",
      "What we need is more time.|İhtiyacımız olan daha fazla zaman.|What ... is",
      "If she were more patient, she wouldn't have quit.|Daha sabırlı olsaydı bırakmazdı.|karma",
    ],
    mistakes: [
      "What I need it is a rest.|What I need is a rest.|Fazladan it kullanılmaz.",
      "If I had studied law, I will be a lawyer now.|If I had studied law, I would be a lawyer now.|Sonuç would ile kurulur.",
      "It was Ali which called.|It was Ali who called.|Kişi için who.",
    ],
    snippet: chat("Kariyer muhasebesi", "Karma koşul geçmiş seçimi bugüne bağlar; cleft yapı vurguyu seçer.", [
      "A|Do you regret leaving the company?|Şirketten ayrıldığına pişman mısın?",
      "B|If I had stayed, I would be a manager now.|Kalsaydım şimdi yönetici olurdum.",
      "A|So why did you go?|Peki neden gittin?",
      "B|What I wanted was more freedom.|İstediğim daha fazla özgürlüktü.",
    ]),
    questions: [
      fill("If I had saved money, I ___ (be) rich now.", "would be", "Şimdiki sonuç."),
      pick("It was my sister ___ found it.", ["who", "which", "what"], "who", "Kişi: who."),
      fix("What I like it is the silence.", "What I like is the silence", "it fazladan."),
      fill("___ I need is a coffee.", "What", "What ... is."),
      pick("If he were organised, he ___ the keys yesterday.", ["wouldn't have lost", "won't lose", "didn't lose"], "wouldn't have lost", "Geçmiş sonuç."),
      fill("It is practice ___ makes the difference.", "that", undefined, ["which"]),
    ],
  }),
];

/** SVOMPT rows for the sentence builder: S|V|O|M|P|T|Turkish without subject */
export const ADVANCED_SENTENCES: Record<string, string[]> = {
  comparatives: [
    "She|is|taller than me||||benden uzun.",
    "This bag|is|cheaper than that one||||ötekinden ucuz.",
    "He|runs|the race|faster than Ali|||yarışı Ali'den hızlı koşar.",
    "I|am|busier than usual|||today|bugün her zamankinden meşgulüm.",
    "This café|is|the best||in town||şehirdeki en iyisi.",
    "We|play|chess|better than them|||satrancı onlardan iyi oynarız.",
    "The train|is|more comfortable than the bus||||otobüsten rahat.",
    "My friend|is|the funniest person||in our class||sınıfımızdaki en komik kişi.",
    "Today|is|colder than yesterday||||dünden soğuk.",
    "They|work||harder than before||this year|bu yıl eskisinden çok çalışıyor.",
    "Ali|is|as tall as his father||||babası kadar uzun.",
    "Summer|is|the hottest season||here||burada en sıcak mevsim.",
    "You|speak|English|more clearly||now|artık İngilizceyi daha net konuşuyorsun.",
    "This film|is|less interesting than the book||||kitaptan daha az ilginç.",
    "She|arrived||earlier than me||this morning|bu sabah benden erken vardı.",
  ],
  "passive-voice": [
    "The office|is cleaned||carefully||every evening|her akşam dikkatle temizlenir.",
    "This bridge|was built||||in 1973|1973'te yapıldı.",
    "The letters|are delivered||||every morning|her sabah dağıtılır.",
    "My bike|was stolen|||outside the shop|last night|dün gece dükkânın önünden çalındı.",
    "Coffee|is grown|||in Brazil||Brezilya'da yetiştirilir.",
    "The report|has been sent||||already|çoktan gönderildi.",
    "The meeting|was cancelled||suddenly||yesterday|dün aniden iptal edildi.",
    "English|is spoken||widely|in this hotel||bu otelde yaygın olarak konuşulur.",
    "The house|is being painted||||this week|bu hafta boyanıyor.",
    "Dinner|will be served|||in the garden|at eight|saat sekizde bahçede servis edilecek.",
    "The road|was closed|||near the school|this morning|bu sabah okulun yanında kapatıldı.",
    "These phones|are made|||in China||Çin'de üretilir.",
    "The tickets|were sold||quickly||last week|geçen hafta hızla satıldı.",
    "The windows|must be locked||||at night|geceleri kilitlenmeli.",
    "A new school|will be opened|||in our town|next year|gelecek yıl kasabamızda açılacak.",
  ],
  conditionals: [
    "I|would travel||more||if I had time|vaktim olsa daha çok seyahat ederdim.",
    "She|would buy|a house|||if she earned more|daha çok kazansa bir ev alırdı.",
    "We|would walk|||in the park|if it stopped raining|yağmur dinse parkta yürürdük.",
    "He|would have passed|the exam|easily||if he had studied|çalışsaydı sınavı kolayca geçerdi.",
    "I|would have called|you|||if I had known|bilseydim seni arardım.",
    "They|would have caught|the train|||if they had run|koşsalardı treni yakalarlardı.",
    "You|would feel|||at home|if you stayed longer|daha uzun kalsan evinde hissederdin.",
    "Ali|would help|us|gladly||if he were here|burada olsa bize seve seve yardım ederdi.",
    "I|wouldn't eat|that|||if I were you|yerinde olsam onu yemezdim.",
    "She|would have taken|a taxi|||if it had rained|yağmur yağsaydı taksiye binerdi.",
    "We|would have booked|a room|earlier||if we had checked|kontrol etseydik odayı daha erken ayırtırdık.",
    "My friend|would cook|dinner|||if there were food|yemek malzemesi olsa akşam yemeği pişirirdi.",
    "He|would have bought|the ticket|||if he had remembered|hatırlasaydı bileti alırdı.",
    "I|would learn|Italian|||if I lived there|orada yaşasam İtalyanca öğrenirdim.",
    "They|wouldn't have been|late|||if they had left earlier|daha erken çıksalar geç kalmazlardı.",
  ],
  "reported-speech": [
    "She|said|that she was tired|||yesterday|dün yorgun olduğunu söyledi.",
    "He|told|me the news|quietly|at work||işte bana haberi sessizce anlattı.",
    "They|asked|where we lived||||nerede oturduğumuzu sordu.",
    "I|asked|if he could help||||yardım edip edemeyeceğini sordum.",
    "Ali|said|that he would come|||last night|dün gece geleceğini söyledi.",
    "My mother|told|us to wait||outside||bize dışarıda beklememizi söyledi.",
    "The teacher|explained|the rule|patiently|in class||sınıfta kuralı sabırla açıkladı.",
    "She|asked|me to call her|||this morning|bu sabah onu aramamı istedi.",
    "He|said|that he had finished||||bitirdiğini söyledi.",
    "We|told|them the truth|||on Monday|pazartesi onlara gerçeği söyledik.",
    "The doctor|advised|me to rest||at home||evde dinlenmemi tavsiye etti.",
    "I|promised|to be careful||||dikkatli olacağıma söz verdim.",
    "They|said|that the shop was closed|||an hour ago|bir saat önce dükkânın kapalı olduğunu söyledi.",
    "My friend|asked|why I was smiling||||neden gülümsediğimi sordu.",
    "She|reminded|me to lock the door|||before leaving|çıkmadan önce kapıyı kilitlememi hatırlattı.",
  ],
  inversion: [
    "Never|have I seen|such a view||||Hiç böyle bir manzara görmedim.",
    "Rarely|do we get|such a chance||||Böyle bir fırsatı nadiren buluruz.",
    "Seldom|does he arrive||late|||Nadiren geç gelir.",
    "Only then|did I understand|the problem||||Sorunu ancak o zaman anladım.",
    "Not only|is she|smart but also kind||||Yalnızca zeki değil, aynı zamanda nazik.",
    "Never before|had we worked||so hard|||Daha önce hiç bu kadar sıkı çalışmamıştık.",
    "Little|did he know|the truth|||at that time|O sırada gerçeği pek bilmiyordu.",
    "Under no circumstances|should you open|this door||||Hiçbir koşulda bu kapıyı açmamalısın.",
    "Only later|did she admit|her mistake||||Hatasını ancak sonradan kabul etti.",
    "At no time|was the public|in danger||||Halk hiçbir zaman tehlikede değildi.",
    "Hardly ever|do I watch|TV|||on weekdays|Hafta içi neredeyse hiç televizyon izlemem.",
    "Not once|did they complain||||during the trip|Yolculuk boyunca bir kez bile şikâyet etmediler.",
    "Nowhere|will you find|better food|||this summer|Bu yaz hiçbir yerde daha iyi yemek bulamazsın.",
    "So fast|did he speak||||that day|O gün öyle hızlı konuştu ki.",
    "Only by practising|can you improve|your accent||||Aksanını ancak pratik yaparak geliştirebilirsin.",
  ],
  "mixed-cleft": [
    "I|would be|a doctor|||now if I had studied|çalışsaydım şimdi doktor olurdum.",
    "She|would live|||in Paris|now if she had accepted|kabul etseydi şimdi Paris'te yaşardı.",
    "What I need|is|a short break|||today|Bugün ihtiyacım olan kısa bir mola.",
    "It|was Ali who called|||at midnight||Gece yarısı arayan Ali'ydi.",
    "What we want|is|more freedom||at work||İşte istediğimiz daha fazla özgürlük.",
    "He|would feel|better||||now if he had slept|uyusaydı şimdi daha iyi hissederdi.",
    "It|is practice that makes|the difference||||Farkı yaratan pratiktir.",
    "What surprised me|was|the price|||yesterday|Dün beni şaşırtan fiyattı.",
    "They|would have known|the answer|||if they were more careful|daha dikkatli olsalar cevabı bilirlerdi.",
    "All I did|was|ask a question|politely|||Tek yaptığım kibarca bir soru sormaktı.",
    "It|was in Rome that we met||||in 2019|2019'da Roma'da tanıştık.",
    "We|wouldn't be|tired|||today if we had rested|dinlenseydik bugün yorgun olmazdık.",
    "The thing I miss|is|the sea|||every winter|Her kış özlediğim şey deniz.",
    "What he does|is|design websites|||for a living|Geçimini web sitesi tasarlayarak sağlıyor.",
    "I|would have joined|you|gladly||if I weren't so busy|bu kadar meşgul olmasam size seve seve katılırdım.",
  ],
};
