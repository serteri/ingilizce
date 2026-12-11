// A1 Unit 2 "The Verb Be" (a1-be): four spiral nodes.
// Node 1: I am / I'm / I'm not. Node 2: he / she / it is / isn't. Node 3: you / we / they
// are / aren't and Be questions. Node 4: Mastery Check with sentences never met before.
// Focus tags: be_i, be_3sg, be_plural, be_neg_question (shared with the seed sentences).

import { ch, fl, bd, ls, sl, type A1Question, type MicroRule, type SpiralNode } from "./a1Types";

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
  titleEn: "I am / I'm",
  logicEn:
    "In Turkish, \"Ben öğretmenim\" has no separate verb: the ending -im does the job. English has no such ending. It uses a separate word instead: am. So an English sentence is built from three parts: who (I) + am + what or how. \"I am ready\" means \"Ben hazırım\". " +
    "With I you always use am; there is no other choice. When people speak, I am becomes I'm. The two forms mean exactly the same, and the short form is the normal one in conversation. " +
    "Be careful with age: English says \"I am thirty\", not \"I have thirty years\".",
  logicTr:
    "Türkçede “Ben öğretmenim” derken ayrı bir fiil yoktur; “-im” eki işi yapar. İngilizcede böyle bir ek yok, onun yerine ayrı bir kelime kullanılır: am. İngilizce cümle üç parçadan kurulur: kim (I) + am + ne / nasıl. “I am ready” = “Ben hazırım”. " +
    "I ile her zaman am kullanılır, başka seçenek yok. Konuşurken I am hemen I'm olur. İkisi tamamen aynı anlama gelir; konuşmada kısa hali normaldir. " +
    "Yaşta dikkat: İngilizcede “I am thirty” denir, “I have thirty years” denmez.",
  summaryEn: ["I + am + a job / a feeling / a place.", "I am = I'm. In speech, say I'm.", "With I, always am. Age: I am thirty."],
  blocks: sl(
    "Who + am + what",
    [
      ["Who", "blue"],
      ["Verb", "rose"],
      ["What", "emerald"],
    ],
    [
      ["I", "am", "a project manager"],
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

const imNot: MicroRule = {
  id: "be-i-not",
  focusTag: "be_neg_question",
  titleEn: "I am not / I'm not",
  logicEn:
    "To say no with be, put not right after the verb: I am not ready. In Turkish you add \"değil\" at the end (\"Ben hazır değilim\"); in English not sits next to am, in the middle. " +
    "The short form is I'm not. There is no \"I amn't\", and you never need do or don't with be: \"I don't am ready\" is wrong. " +
    "One more point: use not, not no. \"I am no ready\" is a common mistake because Turkish speakers think of \"yok\".",
  logicTr:
    "be ile olumsuz yapmak için not'u fiilin hemen arkasına koy: I am not ready. Türkçede sonuna “değil” eklersin (“Ben hazır değilim”); İngilizcede not, am'ın yanında, ortada durur. " +
    "Kısa hali I'm not. “I amn't” diye bir şey yoktur ve be ile do / don't gerekmez: “I don't am ready” yanlıştır. " +
    "Bir nokta daha: no değil, not kullan. “I am no ready” sık görülen bir hatadır, çünkü Türkçedeki “yok” akla gelir.",
  summaryEn: ["I am not = I'm not.", "not comes right after am.", "Never: I amn't, I don't am, I am no."],
  blocks: sl(
    "Who + am + not + what",
    [
      ["Who", "blue"],
      ["Verb", "rose"],
      ["Not", "amber"],
      ["What", "emerald"],
    ],
    [
      ["I", "am", "not", "ready"],
      ["I", "am", "not", "nervous"],
      ["I", "am", "not", "late"],
    ],
    "The small word not goes after am.",
    "Küçük kelime not, am'dan sonra gelir.",
  ),
  examples: [
    { en: "I'm not nervous.", tr: "Gergin değilim." },
    { en: "I am not late.", tr: "Geç kalmadım." },
    { en: "I'm not at work today.", tr: "Bugün işte değilim." },
    { en: "I'm not free on Friday.", tr: "Cuma günü müsait değilim." },
  ],
  mistake: {
    wrong: "I am no ready.",
    right: "I am not ready.",
    why: "Use not after the verb, not no.",
    whyTr: "Fiilden sonra no değil not kullan.",
  },
};

const heSheIt: MicroRule = {
  id: "be-he-she-it",
  focusTag: "be_3sg",
  titleEn: "he / she / it + is",
  logicEn:
    "In Turkish, one word, \"o\", covers everybody: a man, a woman, a thing. English splits it into three: he (a man), she (a woman) and it (a thing, an animal, the weather, the time or a situation). " +
    "All three use the same verb: is. \"He is busy\", \"She is busy\", \"It is busy\". The short forms are he's, she's, it's. " +
    "It is also the subject for weather and time: \"It is cold. It is ten o'clock.\" A single noun works the same way: \"My manager is free at three.\" In this step we use is only for ONE person or ONE thing.",
  logicTr:
    "Türkçede tek bir kelime, “o”, herkesi anlatır: erkek, kadın, nesne. İngilizce bunu üçe ayırır: he (erkek), she (kadın), it (nesne, hayvan, hava durumu, saat veya bir durum). " +
    "Üçü için de aynı fiil kullanılır: is. “He is busy”, “She is busy”, “It is busy”. Kısa halleri he's, she's, it's. " +
    "Hava ve saat için de özne it'tir: “It is cold. It is ten o'clock.” Tek bir isim de aynı çalışır: “My manager is free at three.” Bu adımda is'i sadece TEK kişi veya TEK şey için kullanıyoruz.",
  summaryEn: ["he / she / it + is.", "One person or one thing: is.", "He's, she's, it's. Weather and time use it."],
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

const isnt: MicroRule = {
  id: "be-isnt",
  focusTag: "be_neg_question",
  titleEn: "he / she / it + isn't",
  logicEn:
    "The negative of is is is not, and in speech it becomes isn't. \"He isn't busy.\" \"It isn't late.\" You can also say he's not, she's not, it's not; both ways are correct and mean the same. " +
    "As with I'm not, there is no do or does with be: \"He doesn't is busy\" is wrong. Just put not (or the short form n't) after is.",
  logicTr:
    "is'in olumsuzu is not'tur; konuşmada isn't olur. “He isn't busy.” “It isn't late.” He's not, she's not, it's not da diyebilirsin; ikisi de doğrudur ve aynı anlama gelir. " +
    "I'm not'ta olduğu gibi be ile do / does kullanılmaz: “He doesn't is busy” yanlıştır. Sadece is'ten sonra not (veya kısa n't) koy.",
  summaryEn: ["is + not = isn't.", "He isn't = he's not.", "Never: doesn't is."],
  blocks: sl(
    "he / she / it + isn't",
    [
      ["Who", "blue"],
      ["Verb", "rose"],
      ["What", "emerald"],
    ],
    [
      ["He", "isn't", "busy"],
      ["She", "isn't", "in a meeting"],
      ["It", "isn't", "on time"],
    ],
    "isn't is the short form of is not.",
    "isn't, is not'un kısa hali.",
  ),
  examples: [
    { en: "He isn't available today.", tr: "O bugün müsait değil." },
    { en: "She's not in a meeting.", tr: "O toplantıda değil." },
    { en: "It isn't late.", tr: "Geç değil." },
    { en: "My manager isn't free at three.", tr: "Müdürüm üçte boş değil." },
  ],
  mistake: {
    wrong: "He doesn't is free.",
    right: "He isn't free.",
    why: "With be there is no doesn't: use isn't.",
    whyTr: "be ile doesn't kullanılmaz: isn't kullan.",
  },
};

const youWeThey: MicroRule = {
  id: "be-you-we-they",
  focusTag: "be_plural",
  titleEn: "you / we / they + are / aren't",
  logicEn:
    "Three more subjects: you, we and they. All three use the same verb: are. \"You are ready\" means \"Sen hazırsın\". \"We are late\" means \"Biz geç kaldık\". \"They are at the airport\" means \"Onlar havalimanında\". " +
    "Several things also take are: \"The keys are on the table.\" The negative is are not, short form aren't: \"They aren't late.\" \"We aren't ready.\" You can also say you're not, we're not, they're not. " +
    "A simple memory rule: I → am, he / she / it → is, everybody else → are. Exception: you is always are, even for one person.",
  logicTr:
    "Üç özne daha var: you, we ve they. Üçü için de aynı fiil: are. “You are ready” = “Sen hazırsın”. “We are late” = “Biz geç kaldık”. “They are at the airport” = “Onlar havalimanında”. " +
    "Birden fazla şey de are alır: “The keys are on the table.” Olumsuzu are not, kısa hali aren't: “They aren't late.” “We aren't ready.” You're not, we're not, they're not da denir. " +
    "Hatırlama kuralı: I → am, he / she / it → is, geri kalan herkes → are. İstisna: you tek kişi için bile hep are alır.",
  summaryEn: ["you / we / they + are.", "Negative: aren't (or you're not).", "I → am, he / she / it → is, everybody else → are."],
  blocks: sl(
    "you / we / they + are",
    [
      ["Who", "blue"],
      ["Verb", "rose"],
      ["What", "emerald"],
    ],
    [
      ["You", "are", "on time"],
      ["We", "aren't", "ready"],
      ["They", "are", "at the airport"],
    ],
    "One verb for the whole group: are. Negative: aren't.",
    "Tüm grup için tek fiil: are. Olumsuz: aren't.",
  ),
  examples: [
    { en: "You are on time.", tr: "Zamanında geldin." },
    { en: "We aren't ready to start.", tr: "Başlamaya hazır değiliz." },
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

const beQuestions: MicroRule = {
  id: "be-questions",
  focusTag: "be_neg_question",
  titleEn: "Questions with be",
  logicEn:
    "To ask a question with be, swap the subject and the verb: You are ready → Are you ready? He is in the office → Is he in the office? I am late → Am I late? Turkish adds the little word \"mı / mi\" at the end; English moves the verb to the front instead. " +
    "Do not add do or does: \"Do you are ready?\" is wrong. Short answers repeat the verb: \"Yes, I am.\" \"No, he isn't.\" In a short Yes answer you cannot use the short form: say \"Yes, I am\", never \"Yes, I'm\".",
  logicTr:
    "be ile soru yapmak için özne ile fiilin yerini değiştir: You are ready → Are you ready? He is in the office → Is he in the office? I am late → Am I late? Türkçe sonuna “mı / mi” ekler; İngilizce bunun yerine fiili başa alır. " +
    "do veya does ekleme: “Do you are ready?” yanlıştır. Kısa cevaplar fiili tekrar eder: “Yes, I am.” “No, he isn't.” Kısa Yes cevabında kısaltma kullanılmaz: “Yes, I am” de, “Yes, I'm” deme.",
  summaryEn: ["Swap the subject and the verb.", "Are you ready? Is he in the office? Am I late?", "Short answers: Yes, I am. No, he isn't."],
  blocks: sl(
    "Verb first, then who",
    [
      ["Verb", "rose"],
      ["Who", "blue"],
      ["What", "emerald"],
    ],
    [
      ["Are", "you", "ready?"],
      ["Is", "he", "in the office?"],
      ["Am", "I", "late?"],
    ],
    "The verb jumps to the front.",
    "Fiil öne atlar.",
  ),
  examples: [
    { en: "Are you ready?", tr: "Hazır mısın?" },
    { en: "Is he in the office?", tr: "O ofiste mi?" },
    { en: "Am I late?", tr: "Geç mi kaldım?" },
    { en: "Yes, I am. No, he isn't.", tr: "Evet, öyleyim. Hayır, değil." },
  ],
  mistake: {
    wrong: "Do you are ready?",
    right: "Are you ready?",
    why: "With be, move the verb to the front. Do not add do.",
    whyTr: "be ile fiili öne al; do ekleme.",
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
      {
        rule: imNot,
        check: [
          ch("Choose the correct sentence.", "I am not late.", ["I no late.", "I don't late.", "I am no late."], "Use not after am.", "am'dan sonra not kullan."),
          fl("I am ___ ready.", "not", "not comes after am.", "not, am'dan sonra gelir.", []),
        ],
      },
    ],
    words: ["nervous", "ready", "late"],
    review: [bd("Ben geç kaldım.", "I am late.", "I + am + late.", "Kim + am + nasıl.", ["is", "are"])],
    fix: [
      { wrong: "I nervous today.", right: "I am nervous today.", why: "Do not forget am.", whyTr: "am'ı unutma.", tag: "be_i" },
      { wrong: "I am no nervous.", right: "I am not nervous.", why: "Use not, not no.", whyTr: "no değil not kullan.", tag: "be_neg_question" },
    ],
    pronounce: [
      { text: "I'm ready.", ipa: "aɪm ˈrɛdi" },
      { text: "I'm not late.", ipa: "aɪm nɒt leɪt" },
    ],
    dialogue: {
      title: "Mini-Dialogue 1 · Meeting someone",
      lines: [
        { who: "A", text: "Hello. I'm Daniel.", tr: "Merhaba. Ben Daniel." },
        { who: "B", text: "Hi, Daniel. I'm Elif.", tr: "Selam Daniel. Ben Elif." },
        { who: "A", text: "Nice to meet you. I'm a project manager.", tr: "Tanıştığımıza memnun oldum. Ben proje yöneticisiyim." },
        { who: "B", text: "Nice to meet you. I'm a nurse.", tr: "Ben de memnun oldum. Ben hemşireyim." },
        { who: "A", text: "I'm nervous, but I'm not late.", tr: "Gerginim ama geç kalmadım." },
        { who: "B", text: "Good. I'm ready to help.", tr: "İyi. Yardım etmeye hazırım." },
      ],
      stops: [
        { before: 3, options: ["Nice to meet you. I'm a nurse.", "Nice to meet you. I a nurse.", "Nice to meet you. Am nurse."], why: "I'm = I am, then the job." },
        { before: 4, options: ["I'm nervous, but I'm not late.", "I'm nervous, but I no late.", "I'm nervous, but I don't late."], why: "Use I'm not for no." },
      ],
    },
    db: {
      tags: ["be_i", "be_neg_question"],
      count: 4,
      reject: "\\b(is|isn't|are|aren't|he|she|it|they|we|you|your|my (sister|brother|boss|parents))\\b|\\?",
    },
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
      {
        rule: isnt,
        check: [
          ch("Choose the correct sentence.", "He isn't free.", ["He doesn't is free.", "He no is free.", "He not free."], "Use isn't after he, she, it.", "he, she, it'ten sonra isn't kullan."),
          fl("It ___ late. (not)", "isn't", "isn't = is not.", "isn't = is not.", ["is not"]),
        ],
      },
    ],
    words: ["free", "at work", "in a meeting"],
    review: [
      ch("Choose the correct sentence.", "I am free today.", ["I is free today.", "I are free today.", "I free today."], WHY, WHY_TR),
      bd("Ben hazır değilim.", "I am not ready.", "I + am + not.", "Kim + am + not.", ["is", "no"]),
    ],
    fix: [
      { wrong: "It are late.", right: "It is late.", why: "It is one thing: is.", whyTr: "It tek şeydir: is.", tag: "be_3sg" },
      { wrong: "She no is free.", right: "She isn't free.", why: "Use isn't, not no is.", whyTr: "no is değil isn't kullan.", tag: "be_neg_question" },
    ],
    pronounce: [
      { text: "She's in a meeting.", ipa: "ʃiːz ɪn ə ˈmiːtɪŋ" },
      { text: "He isn't free.", ipa: "hiː ˈɪzənt friː" },
    ],
    dialogue: {
      title: "Mini-Dialogue 2 · At the office",
      lines: [
        { who: "A", text: "I'm at the office now.", tr: "Şu an ofisteyim." },
        { who: "B", text: "Good. My boss is in a meeting.", tr: "İyi. Patronum toplantıda." },
        { who: "A", text: "She isn't free now.", tr: "Şu an boş değil." },
        { who: "B", text: "Right. She's free at three.", tr: "Doğru. Üçte boş." },
        { who: "A", text: "Great. I'm not busy at three.", tr: "Harika. Üçte meşgul değilim." },
        { who: "B", text: "Perfect. It isn't a long meeting.", tr: "Mükemmel. Uzun bir toplantı değil." },
      ],
      stops: [
        { before: 3, options: ["Right. She's free at three.", "Right. She free at three.", "Right. She are free at three."], why: "She + is: she's." },
        { before: 5, options: ["Perfect. It isn't a long meeting.", "Perfect. It no is a long meeting.", "Perfect. It doesn't is a long meeting."], why: "It + is not: isn't." },
      ],
    },
    db: {
      tags: ["be_3sg", "be_i", "be_neg_question"],
      count: 5,
      reject: "\\b(are|aren't|you|we|they|your)\\b|\\?",
    },
    fallback: [
      ls("She is at work.", ["She are at work.", "She am at work.", "He is at work."], "Listen for is after she.", "She'den sonra is'i dinle."),
      bd("O toplantıda.", "He is in a meeting.", "He + is + place.", "Kim + is + yer.", ["are", "am"]),
    ],
  },
  {
    name: "you / we / they · questions",
    icon: "🌍",
    micro: [
      {
        rule: youWeThey,
        check: [
          ch("Choose the correct sentence.", "They are late.", ["They is late.", "They am late.", "They late."], WHY, WHY_TR),
          fl("We ___ ready. (not)", "aren't", "aren't = are not.", "aren't = are not.", ["are not"]),
        ],
      },
      {
        rule: beQuestions,
        check: [
          ch("Choose the correct question.", "Are you ready?", ["You are ready?", "Do you are ready?", "Are ready you?"], "Put the verb first.", "Fiili başa al."),
          bd("O ofiste mi?", "Is he in the office?", "Is + he + place?", "Is + he + yer?", ["Are", "Does"]),
        ],
      },
    ],
    words: ["on time", "sorry", "at the airport"],
    review: [
      fl("I ___ sorry.", "am", "I → am.", "I → am.", ["'m"]),
      ch("He ___ on time.", "is", ["am", "are", "be"], WHY, WHY_TR),
      ch("You ___ right.", "are", ["is", "am", "be"], WHY, WHY_TR),
      ch("Choose the correct sentence.", "She isn't free.", ["She no is free.", "She doesn't is free.", "She not free."], "Use isn't.", "isn't kullan."),
    ],
    fix: [
      { wrong: "They is at the airport.", right: "They are at the airport.", why: "They is a group: are.", whyTr: "They grup: are.", tag: "be_plural" },
      { wrong: "Do you are ready?", right: "Are you ready?", why: "Move the verb to the front.", whyTr: "Fiili başa al.", tag: "be_neg_question" },
      { wrong: "Is he in the office? Yes, he's.", right: "Is he in the office? Yes, he is.", why: "No short form in a short Yes answer.", whyTr: "Kısa Yes cevabında kısaltma olmaz.", tag: "be_neg_question" },
    ],
    pronounce: [
      { text: "We aren't ready.", ipa: "wiː ɑːrnt ˈrɛdi" },
      { text: "Are you ready?", ipa: "ɑːr juː ˈrɛdi" },
    ],
    dialogue: {
      title: "Mini-Dialogue 3 · Before a meeting",
      lines: [
        { who: "A", text: "Hi, Tom. You're on time today.", tr: "Selam Tom. Bugün zamanındasın." },
        { who: "B", text: "Yes, I'm ready. Are Anna and Leo here?", tr: "Evet, hazırım. Anna ve Leo burada mı?" },
        { who: "A", text: "No, they aren't. They're at the airport.", tr: "Hayır, değiller. Havalimanındalar." },
        { who: "B", text: "Oh no. Is the manager in the office?", tr: "Olamaz. Müdür ofiste mi?" },
        { who: "A", text: "Yes, she is. She isn't busy.", tr: "Evet, ofiste. Meşgul değil." },
        { who: "B", text: "Good. We're ready without them.", tr: "İyi. Onlarsız hazırız." },
      ],
      stops: [
        { before: 2, options: ["No, they aren't. They're at the airport.", "No, they don't. They're at the airport.", "No, they no are. They at the airport."], why: "Short answer: No, they aren't." },
        { before: 3, options: ["Oh no. Is the manager in the office?", "Oh no. The manager is in the office?", "Oh no. Does the manager is in the office?"], why: "Questions with be start with the verb." },
      ],
    },
    db: {
      tags: ["be_plural", "be_neg_question", "be_i", "be_3sg"],
      count: 6,
    },
    fallback: [
      ls("They are at the airport.", ["They is at the airport.", "He is at the airport.", "They are at work."], "Listen for are after they.", "They'den sonra are'i dinle."),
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
    db: { tags: ["be_i", "be_3sg", "be_plural", "be_neg_question"], count: 6 },
    fallback: [
      ch("Choose the correct sentence.", "They are at the airport.", ["They is at the airport.", "They am at the airport.", "They at the airport."], WHY, WHY_TR),
      fl("The managers ___ at the airport.", "are", "Managers is a group: are.", "Managers birden fazla: are.", ["'re"]),
      bd("Biz hazırız.", "We are ready.", "We + are + ready.", "Biz + are + hazır.", ["is", "am"]),
      ls("She is at work.", ["She are at work.", "He is at work.", "She is in a meeting."], "Listen for is after she.", "She'den sonra is'i dinle."),
      spotQ("He are late.", "He is late.", "He is one person: is.", "He tek kişi: is."),
      ch("Choose the correct question.", "Are you ready?", ["You are ready?", "Do you are ready?", "Are ready you?"], "Put the verb first.", "Fiili başa al."),
    ],
  },
];
