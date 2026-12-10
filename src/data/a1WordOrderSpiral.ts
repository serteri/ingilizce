// A1 Unit 1 "Sentence Order" (a1-word-order): English word order in four spiral nodes.
// Node 1: Subject + Verb + Object. Node 2: + Place + Time. Node 3: time in front,
// frequency adverbs, mistake hunt. Node 4: Mastery Check.

import { ch, fl, bd, ls, sl, tf, type A1Question, type MicroRule, type SpiralNode } from "./a1Types";

const WHY = "Keep the English order: who, what they do, what, where, when.";
const WHY_TR = "İngilizce sırayı koru: kim, ne yapar, neyi, nerede, ne zaman.";

const spotQ = (wrong: string, answer: string, why: string, whyTr: string): A1Question => ({
  kind: "spot",
  prompt: "Find the mistake and fix it",
  wrong,
  answer,
  why,
  whyTr,
});

const svo: MicroRule = {
  id: "wo-svo",
  focusTag: "svo_core",
  titleEn: "Subject + Verb + Object",
  logicEn:
    "An English sentence has a fixed skeleton: who does it (the subject), what they do (the verb), and what it happens to (the object). The order is always Subject, then Verb, then Object. " +
    "Turkish puts the verb at the very end (\"Ben e-postalarımı kontrol ederim\"), because the endings on the words show who does what. English words have no such endings, so the position of the word is the only thing that tells the listener its job. " +
    "If you move the words, the meaning breaks or the sentence sounds wrong. That is why the verb must come right after the subject, and the object comes after the verb.",
  logicTr:
    "İngilizce cümlenin sabit bir iskeleti vardır: işi kim yapıyor (özne), ne yapıyor (fiil), neye yapıyor (nesne). Sıra her zaman Özne, sonra Fiil, sonra Nesne'dir. " +
    "Türkçede fiil en sonda durur (“Ben e-postalarımı kontrol ederim”), çünkü kelimelerin üzerindeki ekler kimin neyi yaptığını gösterir. İngilizce kelimelerde bu ekler yoktur; dinleyiciye kelimenin görevini gösteren tek şey yeridir. " +
    "Kelimelerin yerini değiştirirsen anlam bozulur ya da cümle yanlış duyulur. Bu yüzden fiil hemen özneden sonra, nesne ise fiilden sonra gelir.",
  summaryEn: ["Subject + Verb + Object.", "The verb comes right after the subject.", "The object comes after the verb, never before it."],
  blocks: sl(
    "Who + does what + to what",
    [
      ["Subject", "blue"],
      ["Verb", "rose"],
      ["Object", "emerald"],
    ],
    [
      ["I", "check", "my emails"],
      ["She", "pays", "the bill"],
      ["We", "book", "a table"],
    ],
    "Three blocks, always in this order.",
    "Üç blok her zaman bu sırada.",
  ),
  examples: [
    { en: "I check my emails.", tr: "E-postalarımı kontrol ederim." },
    { en: "She pays the bill.", tr: "O hesabı öder." },
    { en: "We book a table.", tr: "Masa ayırtırız." },
    { en: "My colleague sends the report.", tr: "İş arkadaşım raporu gönderir." },
  ],
  mistake: {
    wrong: "I my emails check.",
    right: "I check my emails.",
    why: "In English the verb comes before the object, not at the end.",
    whyTr: "İngilizcede fiil nesneden önce gelir, sonda durmaz.",
  },
};

const placeTime: MicroRule = {
  id: "wo-place-time",
  focusTag: "place_before_time",
  titleEn: "Place before Time",
  logicEn:
    "Now we add two more blocks after the object: the place (where) and the time (when). The usual order is Subject, Verb, Object, Place, Time. " +
    "Think of it as walking from the centre outwards: first the action, then the place where it happens, and finally the moment when it happens. " +
    "\"I check my emails in the office every morning.\" Place (in the office) comes first, time (every morning) comes last. In Turkish the time often comes first and the order is freer, so be careful: in English, keep the place before the time.",
  logicTr:
    "Şimdi nesneden sonra iki blok daha ekliyoruz: yer (nerede) ve zaman (ne zaman). Olağan sıra Özne, Fiil, Nesne, Yer, Zaman'dır. " +
    "Merkezden dışarı yürümek gibi düşün: önce eylem, sonra eylemin gerçekleştiği yer, en sonda da zaman. " +
    "“I check my emails in the office every morning.” Yer (in the office) önce, zaman (every morning) en sonda gelir. Türkçede zaman çoğu kez başta durur ve sıra daha serbesttir; bu yüzden dikkat: İngilizcede yer, zamandan önce gelir.",
  summaryEn: ["Subject + Verb + Object + Place + Time.", "Place first, time last.", "Place answers 'where?', time answers 'when?'."],
  blocks: sl(
    "Add the place, then the time",
    [
      ["Subject", "blue"],
      ["Verb", "rose"],
      ["Object", "emerald"],
      ["Place", "amber"],
      ["Time", "cyan"],
    ],
    [
      ["I", "check", "my emails", "in the office", "every morning"],
      ["She", "pays", "the bill", "at the counter", "on Friday"],
      ["We", "book", "a table", "at a restaurant", "on Saturday"],
    ],
    "Place comes before time.",
    "Yer, zamandan önce gelir.",
  ),
  examples: [
    { en: "I check my emails in the office every morning.", tr: "Her sabah ofiste e-postalarımı kontrol ederim." },
    { en: "She pays the bill at the counter on Friday.", tr: "Cuma günü hesabı kasada öder." },
    { en: "We book a table at a restaurant on Saturday.", tr: "Cumartesi için bir restoranda masa ayırtırız." },
    { en: "He parks his car near the station every day.", tr: "Her gün arabasını istasyonun yakınına park eder." },
  ],
  mistake: {
    wrong: "I check my emails every morning in the office.",
    right: "I check my emails in the office every morning.",
    why: "Time goes last, after the place.",
    whyTr: "Zaman en sona gelir, yerden sonra.",
  },
};

const timeFront: MicroRule = {
  id: "wo-time-front",
  focusTag: "time_front",
  titleEn: "Time at the front or at the end",
  logicEn:
    "A time expression is flexible, but only in two places: at the very end of the sentence, or at the very beginning, followed by a comma. \"I drink coffee every morning.\" and \"Every morning, I drink coffee.\" mean the same. " +
    "Moving the time to the front puts it in the spotlight: you say WHEN first. What you must never do is push the time into the middle, between the verb and its object. The verb and the object stay together, like a pair.",
  logicTr:
    "Zaman ifadesi esnektir ama yalnızca iki yerde durabilir: cümlenin en sonunda ya da en başında (ardından virgülle). “I drink coffee every morning.” ile “Every morning, I drink coffee.” aynı anlama gelir. " +
    "Zamanı başa almak onu öne çıkarır: önce NE ZAMAN olduğunu söylersin. Asla yapmaman gereken şey zamanı ortaya, fiil ile nesnenin arasına sıkıştırmaktır. Fiil ve nesne bir çift gibi yan yana kalır.",
  summaryEn: ["Time goes at the end, or at the front with a comma.", "Never between the verb and the object.", "Every morning, I … = I … every morning."],
  blocks: tf(
    "Move the time to the front",
    [
      ["I check my emails every morning.", "Every morning, I check my emails.", "time jumps to the front, add a comma"],
      ["She calls clients on Monday.", "On Monday, she calls clients.", "same idea, different spotlight"],
      ["We have a meeting at nine.", "At nine, we have a meeting.", "short time phrases move too"],
    ],
    "The sentence skeleton does not change.",
    "Cümle iskeleti değişmez.",
  ),
  examples: [
    { en: "Every morning, I check my emails.", tr: "Her sabah e-postalarımı kontrol ederim." },
    { en: "On Friday, we pay the rent.", tr: "Cuma günü kirayı öderiz." },
    { en: "At nine, she calls the clients.", tr: "Dokuzda müşterileri arar." },
    { en: "I drink coffee every morning.", tr: "Her sabah kahve içerim." },
  ],
  mistake: {
    wrong: "I drink every morning coffee.",
    right: "I drink coffee every morning.",
    why: "Do not put the time between the verb and the object.",
    whyTr: "Zamanı fiil ile nesnenin arasına koyma.",
  },
};

const adverbs: MicroRule = {
  id: "wo-adverbs",
  focusTag: "adverb_position",
  titleEn: "Frequency adverbs: before the verb",
  logicEn:
    "Frequency adverbs (always, usually, often, sometimes, never) say how often something happens. With a normal verb they go in the middle: Subject + adverb + verb. \"I always check my emails.\" " +
    "They do not go between the verb and its object. There is one exception to remember: with the verb be (am, is, are) the adverb comes AFTER be: \"She is always on time.\"",
  logicTr:
    "Sıklık zarfları (always, usually, often, sometimes, never) bir şeyin ne sıklıkta olduğunu söyler. Normal bir fiille ortada dururlar: Özne + zarf + fiil. “I always check my emails.” " +
    "Fiil ile nesnenin arasına girmezler. Hatırlanacak bir istisna var: be fiiliyle (am, is, are) zarf be'den SONRA gelir: “She is always on time.”",
  summaryEn: ["Subject + adverb + verb + object.", "always · usually · often · sometimes · never.", "Exception: after be → She is always on time."],
  blocks: sl(
    "The adverb sits before the verb",
    [
      ["Subject", "blue"],
      ["Adverb", "amber"],
      ["Verb", "rose"],
      ["Object", "emerald"],
    ],
    [
      ["I", "always", "check", "my emails"],
      ["She", "usually", "pays", "the bill"],
      ["We", "sometimes", "book", "a table"],
    ],
    "Adverb in the middle, before the verb.",
    "Zarf ortada, fiilin önünde.",
  ),
  examples: [
    { en: "I always check my emails.", tr: "E-postalarımı her zaman kontrol ederim." },
    { en: "She usually pays the bill.", tr: "O genellikle hesabı öder." },
    { en: "We sometimes book a table.", tr: "Bazen masa ayırtırız." },
    { en: "He is never late.", tr: "O asla geç kalmaz." },
  ],
  mistake: {
    wrong: "I check always my emails.",
    right: "I always check my emails.",
    why: "The adverb goes before the verb.",
    whyTr: "Zarf fiilden önce gelir.",
  },
};

export const WORD_ORDER_SPIRAL: SpiralNode[] = [
  {
    name: "Subject · Verb · Object",
    icon: "🧩",
    micro: [
      {
        rule: svo,
        check: [
          ch("Choose the correct sentence.", "She pays the bill.", ["She the bill pays.", "Pays she the bill.", "The bill she pays."], WHY, WHY_TR),
          fl("We ___ a table.", "book", "The verb comes right after the subject.", "Fiil hemen özneden sonra gelir.", ["books"]),
        ],
      },
    ],
    words: ["colleague", "receipt", "appointment"],
    review: [bd("Faturayı öderim.", "I pay the bill.", "Subject + verb + object.", "Özne + fiil + nesne.", [])],
    fix: [{ wrong: "She the bill pays.", right: "She pays the bill.", why: "Verb before object.", whyTr: "Fiil nesneden önce." }],
    pronounce: [{ text: "I check my emails.", ipa: "aɪ ˈtʃɛk maɪ ˈiːmeɪlz" }],
    dialogue: {
      title: "Mini-Dialogue 1 · Monday at work",
      lines: [
        { who: "A", text: "Hi, Sam. I check my emails.", tr: "Selam Sam. E-postalarımı kontrol ediyorum." },
        { who: "B", text: "Hi, Ana. I answer my messages.", tr: "Selam Ana. Mesajlarımı yanıtlıyorum." },
        { who: "A", text: "My colleague sends the report.", tr: "İş arkadaşım raporu gönderiyor." },
        { who: "B", text: "Good. I read the report.", tr: "İyi. Ben de raporu okuyorum." },
        { who: "A", text: "Then we book a table.", tr: "Sonra masa ayırtıyoruz." },
        { who: "B", text: "Nice. I pay the bill.", tr: "Güzel. Hesabı ben ödüyorum." },
      ],
      stops: [
        { before: 3, options: ["Good. I read the report.", "Good. I the report read.", "Good. Read I the report."], why: "Subject, verb, object." },
        { before: 5, options: ["Nice. I pay the bill.", "Nice. I the bill pay.", "Nice. The bill I pay."], why: "The verb stays before the object." },
      ],
    },
    db: { tags: ["svo_core"], count: 4 },
    fallback: [
      ls("My colleague sends the report.", ["My colleague the report sends.", "Sends my colleague the report.", "The report my colleague sends."], "Listen for the order.", "Sıraya kulak ver."),
      bd("İş arkadaşım raporu gönderir.", "My colleague sends the report.", "Subject + verb + object.", "Özne + fiil + nesne.", []),
    ],
  },
  {
    name: "Place · Time",
    icon: "📍",
    micro: [
      {
        rule: placeTime,
        check: [
          ch("Choose the correct sentence.", "We book a table at a restaurant on Saturday.", ["We book a table on Saturday at a restaurant.", "We on Saturday book a table at a restaurant.", "We at a restaurant book a table on Saturday."], WHY, WHY_TR),
          fl("She pays the bill ___ Friday.", "on", "Use on with a day.", "Gün adıyla on kullan.", []),
        ],
      },
    ],
    words: ["every morning", "local market", "quiet office"],
    review: [
      ch("Choose the correct sentence.", "She pays the bill.", ["She the bill pays.", "Pays she the bill.", "She pays bill the."], WHY, WHY_TR),
      bd("Her sabah ofiste e-postalarımı kontrol ederim.", "I check my emails in the office every morning.", "Place before time.", "Yer zamandan önce.", []),
    ],
    fix: [{ wrong: "She pays the bill on Friday at the counter.", right: "She pays the bill at the counter on Friday.", why: "Place first, time last.", whyTr: "Önce yer, en sonda zaman." }],
    pronounce: [{ text: "I check my emails in the office every morning.", ipa: "aɪ ˈtʃɛk maɪ ˈiːmeɪlz ɪn ði ˈɔːfɪs ˈevri ˈmɔːrnɪŋ" }],
    dialogue: {
      title: "Mini-Dialogue 2 · Planning the week",
      lines: [
        { who: "A", text: "I check my emails in the office every morning.", tr: "Her sabah ofiste e-postalarımı kontrol ederim." },
        { who: "B", text: "I buy vegetables at the local market on Saturday.", tr: "Cumartesi yerel pazardan sebze alırım." },
        { who: "A", text: "We book a table at a restaurant on Friday.", tr: "Cuma günü bir restoranda masa ayırtırız." },
        { who: "B", text: "Good. I pay the bill at the counter.", tr: "İyi. Hesabı kasada ben öderim." },
        { who: "A", text: "My colleague works in a quiet office on Monday.", tr: "İş arkadaşım pazartesi sessiz bir ofiste çalışır." },
      ],
      stops: [
        { before: 1, options: ["I buy vegetables at the local market on Saturday.", "I buy vegetables on Saturday at the local market.", "I vegetables buy at the local market on Saturday."], why: "Place before time." },
        { before: 3, options: ["Good. I pay the bill at the counter.", "Good. I pay at the counter the bill.", "Good. I the bill pay at the counter."], why: "Verb, object, then place." },
      ],
    },
    db: { tags: ["place_before_time", "svo_core"], count: 5 },
    fallback: [
      ls("He parks his car near the station every day.", ["He parks his car every day near the station.", "He every day parks his car near the station.", "He parks near the station his car every day."], "Listen for place, then time.", "Önce yeri, sonra zamanı dinle."),
      bd("Cuma günü hesabı kasada öder.", "She pays the bill at the counter on Friday.", "Place before time.", "Yer zamandan önce.", []),
    ],
  },
  {
    name: "Time in front · Adverbs",
    icon: "⏰",
    micro: [
      {
        rule: timeFront,
        check: [
          ch("Choose the correct sentence.", "Every morning, I check my emails.", ["I every morning check my emails.", "I check every morning my emails.", "Every morning I my emails check."], WHY, WHY_TR),
          ch("Which sentence is correct?", "I drink coffee every morning.", ["I drink every morning coffee.", "Every morning I drink, coffee.", "I every morning drink coffee."], WHY, WHY_TR),
        ],
      },
      {
        rule: adverbs,
        check: [
          ch("Choose the correct sentence.", "I always check my emails.", ["I check always my emails.", "I my emails always check.", "Always I my emails check."], WHY, WHY_TR),
          fl("She ___ pays the bill. (usually)", "usually", "The adverb sits before the verb.", "Zarf fiilden önce durur.", []),
        ],
      },
    ],
    words: ["busy schedule", "heavy traffic", "quick break"],
    review: [
      ch("Choose the correct sentence.", "We book a table at a restaurant on Saturday.", ["We on Saturday book a table at a restaurant.", "We book on Saturday a table at a restaurant.", "We at a restaurant on Saturday book a table."], WHY, WHY_TR),
      bd("Her sabah e-postalarımı kontrol ederim.", "Every morning, I check my emails.", "Time can go first.", "Zaman başa gelebilir.", []),
    ],
    fix: [
      { wrong: "I drink every morning coffee.", right: "I drink coffee every morning.", why: "Time is not between verb and object.", whyTr: "Zaman fiil ile nesnenin arasına girmez." },
      { wrong: "I check always my emails.", right: "I always check my emails.", why: "Adverb before the verb.", whyTr: "Zarf fiilden önce." },
    ],
    pronounce: [
      { text: "Every morning, I check my emails.", ipa: "ˈevri ˈmɔːrnɪŋ aɪ ˈtʃɛk maɪ ˈiːmeɪlz" },
      { text: "I always check my emails.", ipa: "aɪ ˈɔːlweɪz ˈtʃɛk maɪ ˈiːmeɪlz" },
    ],
    dialogue: {
      title: "Mini-Dialogue 3 · A busy day",
      lines: [
        { who: "A", text: "Every morning, I check my emails.", tr: "Her sabah e-postalarımı kontrol ederim." },
        { who: "B", text: "I always have a busy schedule.", tr: "Benim programım hep yoğun." },
        { who: "A", text: "On Friday, we usually book a table.", tr: "Cuma günü genellikle masa ayırtırız." },
        { who: "B", text: "I sometimes take a quick break at eleven.", tr: "Bazen on birde kısa bir mola veririm." },
        { who: "A", text: "I never drive in heavy traffic.", tr: "Yoğun trafikte asla araba sürmem." },
        { who: "B", text: "Smart. I always take the train.", tr: "Akıllıca. Ben her zaman trene binerim." },
      ],
      stops: [
        { before: 1, options: ["I always have a busy schedule.", "I have always a busy schedule.", "I have a busy schedule always, the."], why: "Adverb before the verb." },
        { before: 5, options: ["Smart. I always take the train.", "Smart. I take always the train.", "Smart. Always I the train take."], why: "Always goes before take." },
      ],
    },
    db: { tags: ["time_front", "adverb_position", "place_before_time"], count: 6 },
    fallback: [
      ls("We sometimes book a table.", ["We book sometimes a table.", "We book a sometimes table.", "Sometimes we a table book."], "Listen for where sometimes sits.", "Sometimes'ın yerini dinle."),
      bd("Cuma günü kirayı öderiz.", "On Friday, we pay the rent.", "Time can start the sentence.", "Zaman cümleye başlayabilir.", []),
    ],
  },
  {
    name: "Mastery Check",
    icon: "🏆",
    mastery: true,
    micro: [],
    words: [],
    review: [],
    fix: [],
    pronounce: [],
    db: { tags: ["wo_mix"], count: 6 },
    fallback: [
      ch("Choose the correct sentence.", "We book a table at a restaurant on Saturday.", ["We book a table on Saturday at a restaurant.", "We on Saturday book a table at a restaurant.", "We a table book at a restaurant on Saturday."], WHY, WHY_TR),
      ch("Which sentence is correct?", "I always check my emails.", ["I check always my emails.", "I my emails always check.", "Always I my emails check."], WHY, WHY_TR),
      bd("Cuma günü hesabı kasada öder.", "She pays the bill at the counter on Friday.", "Place before time.", "Yer zamandan önce.", []),
      ls("Every morning, I check my emails.", ["I every morning check my emails.", "I check every morning my emails.", "Every morning I my emails check."], "Time can come first.", "Zaman başta olabilir."),
      spotQ("I drink every morning coffee.", "I drink coffee every morning.", "Time is not between verb and object.", "Zaman fiil ile nesnenin arasına girmez."),
      spotQ("She pays the bill on Friday at the counter.", "She pays the bill at the counter on Friday.", "Place first, time last.", "Önce yer, sonra zaman."),
    ],
  },
];
