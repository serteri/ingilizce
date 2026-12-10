// A1 Unit 2 "The Verb Be": the golden reference for the gradual spiral method.
// Node 1: only I am / I'm. Node 2: he/she/it is + review. Node 3: you/we/they are,
// short forms, mixed review. Node 4: mastery with sentences never met before.

import { ch, fl, bd, ls, sl, tf, type A1Question, type MicroRule, type SpiralNode } from "./a1Types";

const WHY = "Look at the verb that goes with the subject.";
const WHY_TR = "Özneye uyan fiili seç.";

const spotQ = (wrong: string, answer: string, why: string, whyTr: string): A1Question => ({
  kind: "spot",
  prompt: "Find the mistake and fix it",
  wrong,
  answer,
  why,
  whyTr,
});

const iAm: MicroRule = {
  id: "be-i-am",
  focusTag: "be_i",
  logicEn:
    "In Turkish, \"Ben öğretmenim\" has no separate verb: the ending -im does the job. English has no such ending. It uses a separate word instead: am. So an English sentence is built from three parts: who (I) + am + what or how. \"I am ready\" means \"Ben hazırım\". With I you always use am; there is no other choice. When people speak, I am becomes I'm. The two forms mean exactly the same.",
  titleEn: "I am / I'm",
  logicTr:
    "Türkçede “Ben öğretmenim” derken fiil yoktur; “-im” eki işi yapar. İngilizcede ek yok, onun yerine ayrı bir kelime vardır: am. " +
    "Yani İngilizce cümle şu üç parçadan kurulur: kim (I) + am + ne/nasıl. “Ben hazırım” = I am ready. " +
    "“I” ile her zaman “am” kullanılır, başka seçenek yok. Konuşurken I am hemen kısalır: I'm. Bu ikisi tamamen aynı anlama gelir.",
  summaryEn: ["I + am + a job / a feeling / a place.", "I am = I'm. In speech, say I'm.", "With I, always am."],
  blocks: sl(
    "Who + am + what",
    [
      ["Who", "blue"],
      ["Verb", "rose"],
      ["What", "emerald"],
    ],
    [
      ["I", "am", "a software developer"],
      ["I", "am", "ready"],
      ["I", "am", "at work"],
    ],
    "Three blocks, always in this order.",
    "Üç blok: kim + am + ne.",
  ),
  examples: [
    { en: "I am a project manager.", tr: "Ben bir proje yöneticisiyim." },
    { en: "I'm ready for the meeting.", tr: "Toplantıya hazırım." },
    { en: "I'm at the airport.", tr: "Havalimanındayım." },
    { en: "I'm sorry, I'm late.", tr: "Üzgünüm, geç kaldım." },
  ],
  mistake: {
    wrong: "I ready for the meeting.",
    right: "I am ready for the meeting.",
    why: "English needs am between I and ready.",
    whyTr: "İngilizcede I ile ready arasında am gerekir; Türkçedeki “-im” eki yok.",
  },
};

const heSheIt: MicroRule = {
  id: "be-he-she-it",
  focusTag: "be_3sg",
  logicEn:
    "In Turkish, one word, \"o\", covers everybody: a man, a woman, a thing. English splits it into three: he (a man), she (a woman) and it (a thing, an animal or a situation). All three use the same verb: is. \"He is busy\", \"She is busy\", \"It is busy\". The short forms are he's, she's, it's. In this step we use is only for ONE person or ONE thing.",
  titleEn: "he / she / it + is",
  logicTr:
    "Türkçede “o” kelimesi her şeyi anlatır: erkek, kadın, nesne. İngilizce bunu üçe ayırır: he (erkek), she (kadın), it (nesne, hayvan, durum). " +
    "Üçü için de aynı kelime kullanılır: is. “O meşgul” = He is busy / She is busy / It is busy. " +
    "Kısa söylenişi: he's, she's, it's. Bu bölümde sadece tek kişi veya tek şey için is kullandığımıza dikkat et.",
  summaryEn: ["he / she / it + is.", "One person or one thing: is.", "He is = He's. She is = She's. It is = It's."],
  blocks: sl(
    "he / she / it + is",
    [
      ["Who", "blue"],
      ["Verb", "rose"],
      ["What", "emerald"],
    ],
    [
      ["He", "is", "available today"],
      ["She", "is", "in a meeting"],
      ["It", "is", "on time"],
    ],
    "Same verb for all three: is.",
    "Üçü için aynı fiil: is.",
  ),
  examples: [
    { en: "He is available today.", tr: "O bugün müsait." },
    { en: "She's in a meeting.", tr: "O bir toplantıda." },
    { en: "It's on time.", tr: "O zamanında." },
    { en: "My manager is free at three.", tr: "Müdürüm üçte boş." },
  ],
  mistake: {
    wrong: "She are in a meeting.",
    right: "She is in a meeting.",
    why: "She is one person, so the verb is is, not are.",
    whyTr: "She tek kişidir; fiil is olur, are değil.",
  },
};

const youWeThey: MicroRule = {
  id: "be-you-we-they",
  focusTag: "be_pl",
  logicEn:
    "Three more subjects: you, we and they. All three use the same verb: are. \"You are ready\" means \"Sen hazırsın\". \"We are late\" means \"Biz geç kaldık\". \"They are at the airport\" means \"Onlar havalimanında\". Short forms: you're, we're, they're. A simple memory rule: I → am, he / she / it → is, everybody else → are.",
  titleEn: "you / we / they + are",
  logicTr:
    "Üç kelime daha var: you (sen / siz), we (biz), they (onlar). Bunların üçü için de aynı kelime kullanılır: are. " +
    "“Sen hazırsın” = You are ready. “Biz geç kaldık” = We are late. “Onlar havalimanında” = They are at the airport. " +
    "Kısa söylenişi: you're, we're, they're. Hatırlama kuralı: I → am, he/she/it → is, geri kalan herkes → are.",
  summaryEn: ["you / we / they + are.", "More than one person, or you: are.", "You're, we're, they're."],
  blocks: sl(
    "you / we / they + are",
    [
      ["Who", "blue"],
      ["Verb", "rose"],
      ["What", "emerald"],
    ],
    [
      ["You", "are", "on time"],
      ["We", "are", "ready"],
      ["They", "are", "at the airport"],
    ],
    "One verb for the whole group: are.",
    "Tüm grup için tek fiil: are.",
  ),
  examples: [
    { en: "You are on time.", tr: "Zamanında geldin." },
    { en: "We are ready to start.", tr: "Başlamaya hazırız." },
    { en: "They are at the airport.", tr: "Onlar havalimanında." },
    { en: "You're right, we're late.", tr: "Haklısın, geç kaldık." },
  ],
  mistake: {
    wrong: "They is at the airport.",
    right: "They are at the airport.",
    why: "They is a group, so the verb is are.",
    whyTr: "They birden fazla kişidir; fiil are olur.",
  },
};

const shortForms: MicroRule = {
  id: "be-short-forms",
  focusTag: "be_short",
  logicEn:
    "When people speak English they join am, is and are to the word before. The mark of the join is an apostrophe ('). I am → I'm, you are → you're, he is → he's, she is → she's, it is → it's, we are → we're, they are → they're. The meaning does not change; it just sounds faster and more natural. In writing, never forget the apostrophe: \"were\" is a different word, \"we're\" is the one you want.",
  titleEn: "Short forms: I'm, you're, he's, we're",
  logicTr:
    "Konuşurken İngilizce konuşanlar am, is, are kelimelerini öndeki kelimeyle birleştirir. Bu birleşmenin işareti kesme işaretidir ('). " +
    "I am → I'm, you are → you're, he is → he's, she is → she's, it is → it's, we are → we're, they are → they're. " +
    "Anlam değişmez; sadece daha doğal ve daha hızlı. Yazarken kesme işaretini unutma: “were” başka bir kelimedir, “we're” doğru olan.",
  summaryEn: ["I am → I'm.   you are → you're.", "he is → he's.   they are → they're.", "The apostrophe (') takes the place of a letter."],
  blocks: tf(
    "Two words become one",
    [
      ["I am ready.", "I'm ready.", "am → 'm"],
      ["She is in a meeting.", "She's in a meeting.", "is → 's"],
      ["We are on time.", "We're on time.", "are → 're"],
    ],
    "Same meaning, faster speech.",
    "Anlam aynı; konuşma daha hızlı.",
  ),
  examples: [
    { en: "I'm at work.", tr: "İşteyim." },
    { en: "He's polite and calm.", tr: "O kibar ve sakin." },
    { en: "We're on time.", tr: "Zamanındayız." },
    { en: "They're in the lobby.", tr: "Onlar lobide." },
  ],
  mistake: {
    wrong: "Were late.",
    right: "We're late.",
    why: "Without the apostrophe, were is a different word.",
    whyTr: "Kesme işareti olmazsa “were” başka bir kelime olur; “we're” yaz.",
  },
};

export const BE_SPIRAL: SpiralNode[] = [
  {
    name: "I am",
    icon: "🙋",
    micro: [
      {
        rule: iAm,
        check: [
          ch("Choose the correct sentence.", "I am ready.", ["I ready.", "I is ready.", "I are ready."], WHY, WHY_TR),
          fl("I ___ nervous today.", "am", "With I, the verb is am.", "I ile fiil am olur.", ["'m"]),
        ],
      },
    ],
    words: ["nervous", "ready", "late"],
    review: [bd("Ben geç kaldım.", "I am late.", "I + am + late.", "Kim + am + nasıl.", ["is", "are"])],
    fix: [{ wrong: "I nervous today.", right: "I am nervous today.", why: "Do not forget am.", whyTr: "am'ı unutma." }],
    pronounce: [{ text: "I'm ready.", ipa: "aɪm ˈrɛdi" }],
    dialogue: {
      title: "Mini-Dialogue 1 · Meeting someone",
      lines: [
        { who: "A", text: "Hello. I'm Daniel.", tr: "Merhaba. Ben Daniel." },
        { who: "B", text: "Hi, Daniel. I'm Elif.", tr: "Selam Daniel. Ben Elif." },
        { who: "A", text: "Nice to meet you. I'm a software developer.", tr: "Tanıştığımıza memnun oldum. Ben yazılım geliştiricisiyim." },
        { who: "B", text: "Nice to meet you. I'm a nurse.", tr: "Ben de memnun oldum. Ben hemşireyim." },
        { who: "A", text: "I'm a little nervous today.", tr: "Bugün biraz gerginim." },
        { who: "B", text: "Don't worry. I'm ready to help.", tr: "Merak etme. Yardım etmeye hazırım." },
      ],
      stops: [
        { before: 3, options: ["Nice to meet you. I'm a nurse.", "Nice to meet you. I a nurse.", "Nice to meet you. Am nurse."], why: "I'm = I am, then the job." },
        { before: 5, options: ["Don't worry. I'm ready to help.", "Don't worry. I ready to help.", "Don't worry. I is ready to help."], why: "With I, always am or 'm." },
      ],
    },
    db: { tags: ["be_i"], count: 4 },
    fallback: [
      ls("I am late.", ["I are late.", "I is late.", "He is late."], "Listen for am after I.", "I'dan sonra am'ı dinle."),
      bd("Ben hazırım.", "I am ready.", "I + am + ready.", "Kim + am + nasıl.", ["is"]),
    ],
  },
  {
    name: "he / she / it",
    icon: "👥",
    micro: [
      {
        rule: heSheIt,
        check: [
          ch("Choose the correct sentence.", "She is in a meeting.", ["She am in a meeting.", "She are in a meeting.", "She in a meeting."], WHY, WHY_TR),
          fl("He ___ at work.", "is", "He is one person: is.", "He tek kişi: is.", ["'s"]),
        ],
      },
    ],
    words: ["free", "at work", "in a meeting"],
    review: [
      ch("Choose the correct sentence.", "I am free today.", ["I is free today.", "I are free today.", "I free today."], WHY, WHY_TR),
      bd("O hazır.", "She is ready.", "She + is + ready.", "Kim + is + nasıl.", ["am", "are"]),
    ],
    fix: [{ wrong: "It are late.", right: "It is late.", why: "It is one thing: is.", whyTr: "It tek şeydir: is." }],
    pronounce: [{ text: "She's in a meeting.", ipa: "ʃiːz ɪn ə ˈmiːtɪŋ" }],
    dialogue: {
      title: "Mini-Dialogue 2 · At the office",
      lines: [
        { who: "A", text: "I'm at the office now.", tr: "Şu an ofisteyim." },
        { who: "B", text: "Good. My boss is in a meeting.", tr: "İyi. Patronum toplantıda." },
        { who: "A", text: "She is always busy on Monday.", tr: "Pazartesileri hep meşgul." },
        { who: "B", text: "Yes, but she's free at three.", tr: "Evet ama üçte boş." },
        { who: "A", text: "Great. I'm free at three too.", tr: "Harika. Ben de üçte boşum." },
        { who: "B", text: "Perfect. It's a short meeting.", tr: "Mükemmel. Kısa bir toplantı." },
      ],
      stops: [
        { before: 3, options: ["Yes, but she's free at three.", "Yes, but she free at three.", "Yes, but she are free at three."], why: "She + is: she's." },
        { before: 5, options: ["Perfect. It's a short meeting.", "Perfect. It are a short meeting.", "Perfect. Is a short meeting."], why: "It + is: it's." },
      ],
    },
    db: { tags: ["be_3sg", "be_i"], count: 5 },
    fallback: [
      ls("She is at work.", ["She are at work.", "She am at work.", "He is at work."], "Listen for is after she.", "She'den sonra is'i dinle."),
      bd("O toplantıda.", "He is in a meeting.", "He + is + place.", "Kim + is + yer.", ["are", "am"]),
    ],
  },
  {
    name: "you / we / they",
    icon: "🌍",
    micro: [
      {
        rule: youWeThey,
        check: [
          ch("Choose the correct sentence.", "They are late.", ["They is late.", "They am late.", "They late."], WHY, WHY_TR),
          fl("We ___ ready.", "are", "We is a group: are.", "We birden fazla: are.", ["'re"]),
        ],
      },
      {
        rule: shortForms,
        check: [
          ch("Which short form is correct?", "We're on time.", ["Were on time.", "We'r on time.", "Wer'e on time."], "The apostrophe goes between e and r.", "Kesme işareti e ile r arasına gelir."),
          ch("Which short form is correct?", "She's in a meeting.", ["Shes in a meeting.", "She'is in a meeting.", "Sh's in a meeting."], "She is → she's.", "She is → she's."),
        ],
      },
    ],
    words: ["on time", "sorry", "at the airport"],
    review: [
      fl("I ___ sorry.", "am", "I → am.", "I → am.", ["'m"]),
      ch("He ___ on time.", "is", ["am", "are", "be"], WHY, WHY_TR),
      ch("You ___ right.", "are", ["is", "am", "be"], WHY, WHY_TR),
    ],
    fix: [
      { wrong: "They is at the airport.", right: "They are at the airport.", why: "They is a group: are.", whyTr: "They grup: are." },
      { wrong: "We is ready.", right: "We are ready.", why: "We goes with are.", whyTr: "We ile are kullanılır." },
    ],
    pronounce: [
      { text: "We're on time.", ipa: "wɪr ɒn taɪm" },
      { text: "They're at the airport.", ipa: "ðɛr æt ði ˈɛrpɔːrt" },
    ],
    dialogue: {
      title: "Mini-Dialogue 3 · Before a meeting",
      lines: [
        { who: "A", text: "Hi, Tom. You're on time today.", tr: "Selam Tom. Bugün zamanındasın." },
        { who: "B", text: "Yes, I'm ready for the meeting.", tr: "Evet, toplantıya hazırım." },
        { who: "A", text: "Anna and Leo are at the airport.", tr: "Anna ve Leo havalimanında." },
        { who: "B", text: "Oh no. They're late.", tr: "Olamaz. Geç kalmışlar." },
        { who: "A", text: "Yes, but we're ready.", tr: "Evet ama biz hazırız." },
        { who: "B", text: "Good. We are a strong team.", tr: "İyi. Güçlü bir takımız." },
      ],
      stops: [
        { before: 3, options: ["Oh no. They're late.", "Oh no. They is late.", "Oh no. Them are late."], why: "They + are: they're." },
        { before: 5, options: ["Good. We are a strong team.", "Good. We is a strong team.", "Good. We am a strong team."], why: "We + are." },
      ],
    },
    db: { tags: ["be_pl", "be_i", "be_3sg"], count: 6 },
    fallback: [
      ls("They are in the lobby.", ["They is in the lobby.", "He is in the lobby.", "They are in the lift."], "Listen for are after they.", "They'den sonra are'i dinle."),
      bd("Biz zamanındayız.", "We are on time.", "We + are + on time.", "Biz + are + zamanında.", ["is", "am"]),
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
    db: { tags: ["be_mix"], count: 6 },
    fallback: [
      ch("Choose the correct sentence.", "They are in the lobby.", ["They is in the lobby.", "They am in the lobby.", "They in the lobby."], WHY, WHY_TR),
      fl("The managers ___ at the airport.", "are", "Managers is a group: are.", "Managers birden fazla: are.", ["'re"]),
      bd("Biz hazırız.", "We are ready.", "We + are + ready.", "Biz + are + hazır.", ["is", "am"]),
      ls("She is at work.", ["She are at work.", "He is at work.", "She is in a meeting."], "Listen for is after she.", "She'den sonra is'i dinle."),
      spotQ("He are late.", "He is late.", "He is one person: is.", "He tek kişi: is."),
      fl("You ___ right.", "are", "You → are.", "You → are.", ["'re"]),
    ],
  },
];
