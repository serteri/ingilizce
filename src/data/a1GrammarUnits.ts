import { A1_BRIDGE } from "./a1BridgeExamples";
import { A1_TEACH } from "./a1VocabTeach";

// A1 grammar path. English-first: Turkish only appears as tiny word labels and
// inside "TR?" hints that stay closed until the learner opens them.

export type Tone = "blue" | "rose" | "emerald" | "amber" | "violet" | "cyan";

export type Visual =
  | {
      kind: "slots";
      title: string;
      slots: { label: string; tone: Tone }[];
      /** Each row fills the slots in order. */
      rows: string[][];
      tip: string;
      tr: string;
    }
  | {
      kind: "table";
      title: string;
      head: [string, string];
      rows: { left: string; right: string; say: string; bar?: number }[];
      tip: string;
      tr: string;
    }
  | {
      kind: "transform";
      title: string;
      /** Each pair turns the first sentence into the second, block by block. */
      pairs: { from: string; to: string; note: string }[];
      tip: string;
      tr: string;
    }
  | {
      kind: "compare";
      title: string;
      leftTitle: string;
      rightTitle: string;
      left: string[];
      right: string[];
      /** "wrong": left is correct, right is wrong. "contrast": two equal ideas. */
      mode: "wrong" | "contrast";
      tip: string;
      tr: string;
    };

export type VocabItem = {
  icon: string;
  word: string;
  kind: "word" | "adjective" | "adverb" | "preposition" | "phrase";
  /** At most three Turkish words. */
  tr: string;
  /** Stressed syllable follows ˈ. */
  ipa: string;
  /** 2–3 natural sentences; the Turkish line stays behind "TR?". */
  examples: { en: string; tr: string }[];
};

export type A1Question =
  | { kind: "choice"; prompt: string; options: string[]; answer: string; why: string; whyTr: string }
  | { kind: "fill"; prompt: string; answer: string; alts?: string[]; why: string; whyTr: string }
  | {
      kind: "build";
      prompt: string;
      /** Turkish meaning, hidden behind "TR?". */
      tr: string;
      answer: string;
      extra?: string[];
      why: string;
      whyTr: string;
    }
  | {
      kind: "listen";
      prompt: string;
      say: string;
      options: string[];
      answer: string;
      why: string;
      whyTr: string;
    }
  | {
      /** dialogue_reply: pick the natural answer to the last line. */
      kind: "reply";
      prompt: string;
      context: ReplyLine[];
      options: string[];
      answer: string;
      why: string;
      whyTr: string;
    }
  | {
      /** spot_fix: the sentence has a mistake; rebuild it correctly. */
      kind: "spot";
      prompt: string;
      wrong: string;
      answer: string;
      why: string;
      whyTr: string;
    };

export type ReplyLine = { who: "A" | "B"; text: string };

export type A1Example = { en: string; tr: string };
export type A1Mistake = { wrong: string; right: string; why: string; whyTr: string };

export type A1Unit = {
  id: string;
  no: number;
  emoji: string;
  title: string;
  subtitle: string;
  /** Node 1 plays visuals[0]; node 2 plays the rest. */
  visuals: Visual[];
  /** Blocks that turn one sentence into another (statement → question, + not …). */
  transform: Visual;
  /** Two natural mini-dialogues: choose the right reply. */
  replies: A1Question[];
  /** 6 items: 0-2 for node 1, 3-5 for node 2. */
  vocab: VocabItem[];
  examples: A1Example[];
  mistakes: A1Mistake[];
  /**
   * 14 questions. Lessons mix these with the replies and with spot-the-mistake
   * questions made from `mistakes`; see LessonRunner for the exact flow.
   */
  questions: A1Question[];
};

let n = 0;
const ch = (prompt: string, answer: string, wrong: string[], why: string, whyTr: string): A1Question => {
  const options = [...wrong];
  options.splice((n++ * 3 + 1) % 4, 0, answer);
  return { kind: "choice", prompt, options, answer, why, whyTr };
};
const fl = (prompt: string, answer: string, why: string, whyTr: string, alts?: string[]): A1Question => ({
  kind: "fill",
  prompt,
  answer,
  alts,
  why,
  whyTr,
});
const bd = (tr: string, answer: string, why: string, whyTr: string, extra?: string[]): A1Question => ({
  kind: "build",
  prompt: "Build the sentence",
  tr,
  answer,
  extra,
  why,
  whyTr,
});
/** Listen question: the first option is the spoken sentence; its slot rotates. */
const ls = (say: string, wrong: string[], why: string, whyTr: string): A1Question => {
  const options = [...wrong];
  options.splice((n++ * 3 + 2) % 4, 0, say);
  return { kind: "listen", prompt: "Listen and choose", say, options, answer: say, why, whyTr };
};
const rp = (context: string[], wrong: string[], answer: string, why: string, whyTr: string): A1Question => {
  const options = [...wrong];
  options.splice((n++ * 3 + 1) % 4, 0, answer);
  return {
    kind: "reply",
    prompt: "Choose the best reply",
    context: context.map((c) => ({ who: c.startsWith("A|") ? "A" : "B", text: c.slice(2) })),
    options,
    answer,
    why,
    whyTr,
  };
};
const tf = (title: string, pairs: [string, string, string][], tip: string, tr: string): Visual => ({
  kind: "transform",
  title,
  pairs: pairs.map(([from, to, note]) => ({ from, to, note })),
  tip,
  tr,
});
const v = (
  icon: string,
  word: string,
  kind: VocabItem["kind"],
  tr: string,
  examples: string[],
): VocabItem => {
  const t = A1_TEACH[word];
  return {
    icon,
    word,
    kind,
    tr,
    ipa: t?.ipa ?? "",
    examples: t ? t.ex.map(([en, trl]) => ({ en, tr: trl })) : examples.map((en) => ({ en, tr: "" })),
  };
};

const BASE: Omit<A1Unit, "transform" | "replies">[] = [
  {
    id: "a1-word-order",
    no: 1,
    emoji: "🧩",
    title: "Sentence Order",
    subtitle: "Subject · Verb · Object · Place · Time",
    visuals: [
      {
        kind: "slots",
        title: "Watch the words find their place",
        slots: [
          { label: "Subject", tone: "blue" },
          { label: "Verb", tone: "rose" },
          { label: "Object", tone: "emerald" },
          { label: "Time", tone: "cyan" },
        ],
        rows: [
          ["I", "drink", "coffee", "every morning"],
          ["She", "reads", "a book", "every night"],
          ["We", "eat", "lunch", "at noon"],
        ],
        tip: "Subject → Verb → Object → Time.",
        tr: "Türkçede fiil sondadır; İngilizcede özneden hemen sonra gelir.",
      },
      {
        kind: "slots",
        title: "Now add how and where",
        slots: [
          { label: "Subject", tone: "blue" },
          { label: "Verb", tone: "rose" },
          { label: "Object", tone: "emerald" },
          { label: "Manner", tone: "amber" },
          { label: "Place", tone: "violet" },
          { label: "Time", tone: "cyan" },
        ],
        rows: [
          ["We", "play", "football", "happily", "in the park", "on Sunday"],
          ["She", "sings", "songs", "well", "at home", "every day"],
        ],
        tip: "After the object: how → where → when.",
        tr: "Nesneden sonra sırayla: nasıl, nerede, ne zaman.",
      },
    ],
    vocab: [
      v("☕", "coffee", "word", "kahve", ["I drink coffee every morning.", "Do you like coffee?"]),
      v("🍳", "breakfast", "word", "kahvaltı", ["I eat breakfast at home.", "Breakfast is at eight."]),
      v("⏰", "every morning", "phrase", "her sabah", ["I walk every morning.", "She reads every morning."]),
      v("🐢", "slowly", "adverb", "yavaşça", ["He eats slowly.", "Please speak slowly."]),
      v("🏠", "at home", "preposition", "evde", ["We eat at home.", "She studies at home."]),
      v("🔴", "red", "adjective", "kırmızı", ["I like my red bag.", "She has a red car."]),
    ],
    examples: [
      { en: "I eat breakfast at home.", tr: "Evde kahvaltı yaparım." },
      { en: "She reads a book every night.", tr: "O her gece kitap okur." },
      { en: "We play football in the park on Sunday.", tr: "Pazar günü parkta futbol oynarız." },
      { en: "He drinks tea slowly in the morning.", tr: "O sabahları yavaş yavaş çay içer." },
      { en: "They watch TV after dinner.", tr: "Akşam yemeğinden sonra TV izlerler." },
      { en: "My mother cooks dinner at six.", tr: "Annem akşam yemeğini altıda pişirir." },
      { en: "I like my new red bag.", tr: "Yeni kırmızı çantamı severim." },
      { en: "The children play happily in the garden.", tr: "Çocuklar bahçede mutlu oynar." },
    ],
    mistakes: [
      {
        wrong: "I to school go every day.",
        right: "I go to school every day.",
        why: "The verb comes right after the subject.",
        whyTr: "Türkçede fiil sondadır; İngilizcede özneden hemen sonra gelir.",
      },
      {
        wrong: "Am going to school.",
        right: "I am going to school.",
        why: "English always needs a subject.",
        whyTr: "Türkçede özne düşebilir; İngilizcede düşmez.",
      },
      {
        wrong: "I play every day football.",
        right: "I play football every day.",
        why: "Object first, then place and time.",
        whyTr: "Fiilden sonra nesne gelir, zaman en sona yakın durur.",
      },
    ],
    questions: [
      ch("Choose the correct sentence.", "I eat an apple.", ["I an apple eat.", "Eat I an apple.", "An apple I eat."], "Almost! Check the verb order.", "Sıra: özne + fiil + nesne."),
      ch("Choose the correct order.", "She reads a book every night.", ["She every night reads a book.", "Reads she a book every night.", "She a book reads every night."], "Almost! Time goes at the end.", "Zaman ifadesi sona yakın gelir."),
      ch("Which word tells HOW? (adverb)", "slowly", ["coffee", "red", "breakfast"], "Slowly tells us how.", "Slowly = nasıl yapıldığını söyler."),
      ch("Which phrase tells WHEN?", "every morning", ["at home", "slowly", "coffee"], "Every morning is a time phrase.", "Every morning = ne zaman."),
      ch("Choose the sentence with a subject.", "I am going to school.", ["Am going to school.", "Going to school I.", "To school am going."], "English needs a subject: I.", "İngilizcede özne (I) düşmez."),
      bd("Ben her gün okula giderim.", "I go to school every day", "Place comes before time.", "Yer, zamandan önce gelir.", ["goes"]),
      fl("I ___ breakfast at home. (verb: eat)", "eat", "Verb after the subject: I eat.", "Özneden sonra fiil gelir."),
      ls("She cooks dinner at home.", ["She dinner cooks at home.", "Cooks she dinner at home.", "She cooks at home dinner."], "Subject, verb, object, place.", "Özne + fiil + nesne + yer."),
      bd("Annem akşam yemeğini altıda pişirir.", "My mother cooks dinner at six", "Subject, verb, object, time.", "Özne + fiil + nesne + zaman.", ["cook"]),
      fl("___ am a student. (Say it about yourself.)", "I", "Always say the subject: I.", "Özne her zaman yazılır."),
      ch("Choose the correct sentence.", "He plays tennis on Saturdays.", ["He tennis plays on Saturdays.", "Plays he tennis on Saturdays.", "On Saturdays tennis he plays."], "Almost! Subject, verb, object, time.", "Özne + fiil + nesne + zaman."),
      fl("___ eat lunch at school. (me and my friends)", "We", "We = me and others.", "We = biz."),
      bd("Çocuklar bahçede mutlu oynar.", "The children play happily in the garden", "How comes before where.", "Tarz, yerden önce gelir.", ["plays"]),
      ch("Which sentence has the right order?", "She sings well at home.", ["She at home sings well.", "She well sings at home.", "Sings she well at home."], "Verb, how, where.", "Fiil + tarz + yer."),
    ],
  },
  {
    id: "a1-be",
    no: 2,
    emoji: "🪪",
    title: "The Verb Be",
    subtitle: "am · is · are",
    visuals: [
      {
        kind: "table",
        title: "Pick the right BE",
        head: ["Subject", "Be"],
        rows: [
          { left: "I", right: "am", say: "I am a student." },
          { left: "he · she · it", right: "is", say: "She is a nurse." },
          { left: "you · we · they", right: "are", say: "They are at home." },
        ],
        tip: "The subject picks the verb.",
        tr: "Be fiili özneye göre değişir: am, is, are.",
      },
      {
        kind: "compare",
        title: "Use BE for age, feelings and jobs",
        leftTitle: "✓ Correct",
        rightTitle: "✗ Wrong",
        left: ["I am 20 years old.", "Are you ready?", "She is not at home."],
        right: ["I have 20 years old.", "Do you are ready?", "She no is at home."],
        mode: "wrong",
        tip: "Questions: BE goes first.",
        tr: "Yaş, duygu ve meslek için be kullanılır; soruda be başa gelir.",
      },
    ],
    vocab: [
      v("😴", "tired", "adjective", "yorgun", ["I am tired today.", "Are you tired?"]),
      v("😊", "happy", "adjective", "mutlu", ["She is happy.", "We are happy."]),
      v("🍽️", "hungry", "adjective", "aç", ["I am hungry.", "He isn't hungry."]),
      v("🧑‍🏫", "teacher", "word", "öğretmen", ["She is a teacher.", "My teacher is nice."]),
      v("🏠", "at home", "preposition", "evde", ["We are at home.", "Is he at home?"]),
      v("👋", "Nice to meet you", "phrase", "memnun oldum", ["Hi, I'm Ali. Nice to meet you.", "Nice to meet you too."]),
    ],
    examples: [
      { en: "I am a student.", tr: "Ben öğrenciyim." },
      { en: "She is my sister.", tr: "O benim kız kardeşim." },
      { en: "We are at home.", tr: "Biz evdeyiz." },
      { en: "He isn't tired.", tr: "O yorgun değil." },
      { en: "They aren't in the office.", tr: "Onlar ofiste değil." },
      { en: "Are you ready?", tr: "Hazır mısın?" },
      { en: "Is the bus late?", tr: "Otobüs geç mi?" },
      { en: "I am twenty years old.", tr: "Yirmi yaşındayım." },
    ],
    mistakes: [
      {
        wrong: "I have 20 years old.",
        right: "I am 20 years old.",
        why: "Age uses BE, not have.",
        whyTr: "Yaş için have değil be kullanılır.",
      },
      {
        wrong: "She no is at home.",
        right: "She is not at home.",
        why: "Put not after BE.",
        whyTr: "Olumsuzluk be fiilinden sonra gelir.",
      },
      {
        wrong: "Do you are ready?",
        right: "Are you ready?",
        why: "With BE, no do. BE goes first.",
        whyTr: "Be ile soru yaparken do kullanılmaz; be başa gelir.",
      },
    ],
    questions: [
      ch("She ___ a nurse.", "is", ["am", "are", "be"], "She → is.", "She ile is kullanılır."),
      fl("I ___ from Turkey. (am / is / are)", "am", "I → am.", "I ile am kullanılır."),
      ch("Pick the short form of “He is not tired.”", "He isn't tired.", ["He no tired.", "He don't tired.", "He amn't tired."], "is not → isn't.", "is not = isn't."),
      ch("Pick the best word: I am ___. I want lunch.", "hungry", ["tired", "happy", "teacher"], "Hungry = you want food.", "Hungry = aç."),
      ch("Are you hungry? — Yes, ___.", "I am", ["I do", "I have", "I does"], "Answer with BE: Yes, I am.", "Kısa cevapta be tekrarlanır."),
      bd("Ben yorgun değilim.", "I am not tired", "I am not.", "Olumsuz: am not.", ["is"]),
      fl("___ you ready? (question)", "Are", "BE goes first in questions.", "Soruda be başa gelir."),
      ls("They are at home.", ["They is at home.", "Are they at home.", "They at home are."], "They → are.", "They ile are."),
      bd("Onlar evde mi?", "Are they at home", "Question: BE first.", "Soru: be + özne.", ["Is"]),
      fl("My brother ___ 15 years old. (am / is / are)", "is", "One person → is.", "Tekil özne ile is."),
      ch("Choose the correct sentence.", "I am not hungry.", ["I not am hungry.", "I don't hungry.", "I haven't hungry."], "Almost! Use am not.", "Aç değilim = I am not hungry."),
      fl("___ she at home? — Yes, she is.", "Is", "She → Is.", "Soruda be başa gelir."),
      bd("Biz öğrenciyiz.", "We are students", "We → are.", "We ile are.", ["is"]),
      ch("How do you say your age?", "I am 25.", ["I have 25.", "I do 25.", "I am having 25."], "Age uses BE.", "Yaş için be fiili."),
    ],
  },
  {
    id: "a1-have-there",
    no: 3,
    emoji: "🏠",
    title: "Have & There is / There are",
    subtitle: "What do you have? What is there?",
    visuals: [
      {
        kind: "table",
        title: "Have, has and have got",
        head: ["Subject", "Verb"],
        rows: [
          { left: "I · you · we · they", right: "have", say: "I have a brother." },
          { left: "he · she · it", right: "has", say: "She has a dog." },
          { left: "I · we · they", right: "have got", say: "We've got a small flat." },
          { left: "he · she · it", right: "has got", say: "He has got a new phone." },
        ],
        tip: "He / she / it → has.",
        tr: "He/she/it ile has kullanılır; have got aynı anlamdadır.",
      },
      {
        kind: "compare",
        title: "One thing or many things?",
        leftTitle: "There is…",
        rightTitle: "There are…",
        left: ["There is a cat.", "There is a bank near here.", "Is there a park?"],
        right: ["There are two cats.", "There are three chairs.", "Are there any shops?"],
        mode: "contrast",
        tip: "One thing → is. Many things → are.",
        tr: "Tek şey için there is, çoğul için there are.",
      },
    ],
    vocab: [
      v("🛋️", "sofa", "word", "koltuk", ["The cat is on the sofa.", "We have a big sofa."]),
      v("🪑", "chair", "word", "sandalye", ["There are four chairs.", "Sit on the chair, please."]),
      v("🏠", "big", "adjective", "büyük", ["We have a big house.", "Is your flat big?"]),
      v("📍", "near here", "preposition", "yakında", ["Is there a bank near here?", "There is a shop near here."]),
      v("↔️", "next to", "preposition", "yanında", ["The bank is next to the café.", "There is a bag next to the chair."]),
      v("🙋", "Excuse me", "phrase", "affedersiniz", ["Excuse me, is there a toilet?", "Excuse me, do you have a pen?"]),
    ],
    examples: [
      { en: "I have a big family.", tr: "Büyük bir ailem var." },
      { en: "She has two brothers.", tr: "Onun iki erkek kardeşi var." },
      { en: "We've got a small flat.", tr: "Küçük bir dairemiz var." },
      { en: "He hasn't got a car.", tr: "Onun arabası yok." },
      { en: "Do you have a pen?", tr: "Kalemin var mı?" },
      { en: "There is a cat on the sofa.", tr: "Koltukta bir kedi var." },
      { en: "There are three chairs in the kitchen.", tr: "Mutfakta üç sandalye var." },
      { en: "Is there a bank near here?", tr: "Buraya yakın bir banka var mı?" },
    ],
    mistakes: [
      {
        wrong: "She have a dog.",
        right: "She has a dog.",
        why: "She → has.",
        whyTr: "He/she/it ile have → has olur.",
      },
      {
        wrong: "There is two books on the table.",
        right: "There are two books on the table.",
        why: "Two books → there are.",
        whyTr: "Çoğul isimle there are kullanılır.",
      },
      {
        wrong: "I have not a car.",
        right: "I don't have a car.",
        why: "Use don't + have.",
        whyTr: "Have ile olumsuz do/does ile yapılır.",
      },
    ],
    questions: [
      ch("My sister ___ long hair.", "has", ["have", "is", "are"], "My sister = she → has.", "She ile has."),
      fl("I ___ two brothers. (have / has)", "have", "I → have.", "I ile have."),
      ch("There ___ a park near my house.", "is", ["are", "have", "has"], "One park → there is.", "Tek isim: there is."),
      ch("There ___ five students in the class.", "are", ["is", "has", "have"], "Five students → there are.", "Çoğul: there are."),
      ch("___ you have a pen?", "Do", ["Does", "Are", "Is"], "You → Do.", "You ile do."),
      bd("Onun iki kardeşi var.", "She has two brothers", "She → has.", "She ile has.", ["have"]),
      fl("He ___ got a new phone. (have / has)", "has", "He → has got.", "He ile has got."),
      ls("There are three chairs in the kitchen.", ["There is three chairs in the kitchen.", "There have three chairs in the kitchen.", "It has three chairs in the kitchen."], "Three chairs → there are.", "Çoğul: there are."),
      bd("Odada bir sandalye var.", "There is a chair in the room", "One chair → there is.", "Tek isim: there is.", ["are"]),
      fl("___ there any milk? (Is / Are)", "Is", "Milk is one thing → Is there?", "Milk sayılamaz; is kullanılır."),
      ch("Choose the correct sentence.", "There are two cats in the garden.", ["There is two cats in the garden.", "There have two cats in the garden.", "It has two cats in the garden."], "Two cats → there are.", "Çoğul: there are."),
      fl("I ___ have a car. (negative)", "don't", "Negative: don't have.", "Have ile olumsuz: don't have.", ["do not"]),
      bd("Evimin yakınında banka var mı?", "Is there a bank near my house", "Question: Is there…?", "Soru: is there.", ["are"]),
      ch("Which sentence is wrong?", "He have a bike.", ["He has a bike.", "She has got a bike.", "They have bikes."], "He → has, not have.", "He ile has gerekir."),
    ],
  },
  {
    id: "a1-present-simple",
    no: 4,
    emoji: "⏰",
    title: "Present Simple",
    subtitle: "Daily routines and habits",
    visuals: [
      {
        kind: "table",
        title: "Add -s for he, she, it",
        head: ["Who", "Verb"],
        rows: [
          { left: "I · you · we · they", right: "work", say: "I work in a bank." },
          { left: "he · she · it", right: "works  (+s)", say: "She works in a bank." },
          { left: "go · watch", right: "goes · watches  (+es)", say: "He goes to school." },
          { left: "study", right: "studies  (y → ies)", say: "She studies English." },
        ],
        tip: "He / she / it → add -s or -es.",
        tr: "He/she/it ile fiile -s/-es eklenir.",
      },
      {
        kind: "compare",
        title: "After does / doesn't, the verb stays simple",
        leftTitle: "✓ Correct",
        rightTitle: "✗ Wrong",
        left: ["She doesn't like tea.", "Does he work here?", "He goes to school."],
        right: ["She doesn't likes tea.", "Does he works here?", "He go to school."],
        mode: "wrong",
        tip: "Does + simple verb. No extra -s.",
        tr: "does/doesn't varken fiil yalın kalır.",
      },
    ],
    vocab: [
      v("⏰", "every day", "phrase", "her gün", ["I study every day.", "She walks every day."]),
      v("🌅", "in the morning", "phrase", "sabahları", ["I drink tea in the morning.", "He runs in the morning."]),
      v("🚌", "by bus", "phrase", "otobüsle", ["I go to work by bus.", "She goes to school by bus."]),
      v("🕖", "early", "adverb", "erken", ["I get up early.", "The shop opens early."]),
      v("🕘", "usually", "adverb", "genellikle", ["I usually walk to work.", "She usually eats at home."]),
      v("🍵", "tea", "word", "çay", ["I drink tea every day.", "Do you like tea?"]),
    ],
    examples: [
      { en: "I get up at seven every day.", tr: "Her gün yedide kalkarım." },
      { en: "She works in a bank.", tr: "O bankada çalışır." },
      { en: "He drinks coffee in the morning.", tr: "O sabahları kahve içer." },
      { en: "We don't watch TV at night.", tr: "Geceleri TV izlemeyiz." },
      { en: "My father doesn't cook.", tr: "Babam yemek yapmaz." },
      { en: "Do you speak English?", tr: "İngilizce konuşur musun?" },
      { en: "Does she live in Ankara?", tr: "O Ankara'da mı yaşıyor?" },
      { en: "The shop opens at nine.", tr: "Dükkân dokuzda açılır." },
    ],
    mistakes: [
      {
        wrong: "She don't like fish.",
        right: "She doesn't like fish.",
        why: "She → doesn't.",
        whyTr: "He/she/it ile doesn't kullanılır.",
      },
      {
        wrong: "Does he works here?",
        right: "Does he work here?",
        why: "After does, no -s on the verb.",
        whyTr: "Does varken fiil yalın kalır.",
      },
      {
        wrong: "He go to school by bus.",
        right: "He goes to school by bus.",
        why: "He → goes.",
        whyTr: "He/she/it ile fiile -s/-es gelir.",
      },
    ],
    questions: [
      ch("He ___ football on Sundays.", "plays", ["play", "playing", "is play"], "He → plays.", "He ile fiile -s."),
      fl("My mother ___ in a hospital. (work)", "works", "She → works.", "She/my mother ile works."),
      ch("She ___ like milk.", "doesn't", ["don't", "isn't", "not"], "She → doesn't.", "She ile doesn't."),
      ch("___ he live here?", "Does", ["Do", "Is", "Are"], "He → Does.", "He ile does."),
      fl("They ___ eat meat. (negative)", "don't", "They → don't.", "They ile don't.", ["do not"]),
      ch("Choose the correct sentence.", "She studies English.", ["She studys English.", "She study English.", "She studyes English."], "y → ies: studies.", "y → ies: studies."),
      bd("Ben her sabah çay içerim.", "I drink tea every morning", "I → drink.", "I ile yalın fiil.", ["drinks"]),
      ls("My father drinks coffee in the morning.", ["My father drink coffee in the morning.", "My father drinking coffee in the morning.", "My father is drink coffee in the morning."], "Father = he → drinks.", "He ile -s."),
      bd("O sinemaya gitmez.", "She doesn't go to the cinema", "doesn't + simple verb.", "doesn't + yalın fiil.", ["goes"]),
      fl("He ___ TV every evening. (watch)", "watches", "watch → watches.", "ch ile biten fiile -es."),
      ch("Which sentence is wrong?", "Does she likes tea?", ["Does she like tea?", "She likes tea.", "She doesn't like tea."], "After does, use like.", "Does varken fiil yalın kalır."),
      fl("The bus ___ at eight. (leave)", "leaves", "The bus = it → leaves.", "The bus = it → leaves."),
      bd("Sen İngilizce konuşur musun?", "Do you speak English", "Do + you + verb.", "Soru: do + özne + yalın fiil.", ["Does"]),
      ch("Does he work here? Say NO.", "No, he doesn't.", ["No, he don't.", "No, he isn't.", "No, he hasn't."], "Does → doesn't.", "Does sorusu does ile cevaplanır."),
    ],
  },
  {
    id: "a1-present-continuous",
    no: 5,
    emoji: "🎬",
    title: "Present Continuous",
    subtitle: "What is happening now?",
    visuals: [
      {
        kind: "compare",
        title: "Habit or right now?",
        leftTitle: "Every day 📅",
        rightTitle: "Right now ⏱️",
        left: ["I drink tea every day.", "She walks to school.", "They play football on Sundays."],
        right: ["I am drinking tea now.", "She is walking now.", "They are playing now."],
        mode: "contrast",
        tip: "Now → am / is / are + verb-ing.",
        tr: "Alışkanlık: geniş zaman; şu an: be + -ing.",
      },
      {
        kind: "table",
        title: "Spelling the -ing form",
        head: ["Verb", "-ing"],
        rows: [
          { left: "play", right: "playing", say: "They are playing." },
          { left: "make", right: "making  (drop e)", say: "She is making tea." },
          { left: "write", right: "writing  (drop e)", say: "I am writing a letter." },
          { left: "run", right: "running  (double n)", say: "He is running." },
        ],
        tip: "Drop the e. Double the last letter in short verbs.",
        tr: "e düşer; kısa fiillerde son harf ikilenir.",
      },
    ],
    vocab: [
      v("⏱️", "right now", "phrase", "şu an", ["I am busy right now.", "What are you doing right now?"]),
      v("📍", "at the moment", "phrase", "şu anda", ["She is cooking at the moment.", "We are studying at the moment."]),
      v("🌧️", "rain", "word", "yağmur", ["Look! It is raining.", "It isn't raining now."]),
      v("🤫", "quiet", "adjective", "sessiz", ["Be quiet, please.", "The baby is quiet."]),
      v("💼", "busy", "adjective", "meşgul", ["I am busy today.", "He is very busy."]),
      v("✋", "Hold on!", "phrase", "bir dakika", ["Hold on! I am coming.", "Hold on, please."]),
    ],
    examples: [
      { en: "I am studying English now.", tr: "Şu an İngilizce çalışıyorum." },
      { en: "She is cooking dinner.", tr: "O akşam yemeği hazırlıyor." },
      { en: "They are playing in the garden.", tr: "Bahçede oynuyorlar." },
      { en: "Look! It's raining.", tr: "Bak! Yağmur yağıyor." },
      { en: "He isn't working today.", tr: "O bugün çalışmıyor." },
      { en: "We aren't watching TV.", tr: "TV izlemiyoruz." },
      { en: "Are you listening to me?", tr: "Beni dinliyor musun?" },
      { en: "What are you doing?", tr: "Ne yapıyorsun?" },
    ],
    mistakes: [
      {
        wrong: "I am go to school now.",
        right: "I am going to school now.",
        why: "BE + verb-ing: going.",
        whyTr: "Be fiilinden sonra fiil -ing almalı.",
      },
      {
        wrong: "She is knowing the answer.",
        right: "She knows the answer.",
        why: "Know does not take -ing.",
        whyTr: "Know, like, want, need gibi fiiller -ing almaz.",
      },
      {
        wrong: "They playing now.",
        right: "They are playing now.",
        why: "Do not forget BE: are playing.",
        whyTr: "Be fiili düşürülmez.",
      },
    ],
    questions: [
      ch("Look! The baby ___.", "is sleeping", ["sleeps", "sleep", "is sleep"], "Look! = now → is sleeping.", "Şu an olan: is + -ing."),
      fl("I ___ a book now. (read)", "am reading", "am + reading.", "am + reading."),
      ch("Choose the correct sentence.", "It is raining now.", ["It rains now.", "It raining now.", "It is rain now."], "Now → is raining.", "now = is raining."),
      ch("Which sentence is a habit?", "I drink tea every morning.", ["I am drinking tea now.", "She is drinking tea.", "They are drinking tea."], "Every morning = habit.", "Every morning = geniş zaman."),
      fl("She is ___ in the park. (run)", "running", "Double the n: running.", "Kısa fiilde son harf ikilenir."),
      ch("Choose the correct sentence.", "I know the answer.", ["I am knowing the answer.", "I knowing the answer.", "I am know the answer."], "Know does not take -ing.", "Know -ing almaz."),
      bd("Biz şu an film izliyoruz.", "We are watching a film now", "We → are + -ing.", "are + watching.", ["is"]),
      ls("They are playing in the garden.", ["They playing in the garden.", "They are play in the garden.", "They is playing in the garden."], "They are playing.", "They are + -ing."),
      bd("Annem yemek yapmıyor.", "My mother is not cooking", "is not + -ing.", "is not + -ing.", ["are"]),
      fl("___ they playing football? (Is / Are)", "Are", "They → Are.", "They ile are."),
      ch("Listen! Someone ___ at the door.", "is knocking", ["knocks", "knock", "is knock"], "Listen! = now.", "Listen! = şu an."),
      fl("He is ___ a letter. (write)", "writing", "Drop the e: writing.", "e düşer: writing."),
      bd("Ne yapıyorsun?", "What are you doing", "What + are + you + doing.", "What + are + you + doing.", ["do"]),
      ch("Which sentence is right for every day?", "She goes to work by bus every day.", ["She go to work by bus every day.", "She going to work by bus every day.", "She does to work by bus every day."], "Every day → goes.", "Her gün = geniş zaman."),
    ],
  },
  {
    id: "a1-questions-possessives",
    no: 6,
    emoji: "❓",
    title: "Questions & Possessives",
    subtitle: "Wh- words · this / that · my / your",
    visuals: [
      {
        kind: "table",
        title: "Ask with Wh- words",
        head: ["Word", "Question"],
        rows: [
          { left: "What", right: "What is your name?", say: "What is your name?" },
          { left: "Where", right: "Where do you live?", say: "Where do you live?" },
          { left: "When", right: "When does the film start?", say: "When does the film start?" },
          { left: "Who", right: "Who is she?", say: "Who is she?" },
          { left: "Why", right: "Why are you late?", say: "Why are you late?" },
          { left: "How old", right: "How old are you?", say: "How old are you?" },
        ],
        tip: "Wh- word first. Then BE or do / does.",
        tr: "Soru kelimesi başa gelir; arkasından be veya do/does.",
      },
      {
        kind: "table",
        title: "Whose is it? my · your · his · her",
        head: ["Who", "Possessive"],
        rows: [
          { left: "I", right: "my bag", say: "This is my bag." },
          { left: "you", right: "your bag", say: "Is this your bag?" },
          { left: "he", right: "his bag", say: "That is his bag." },
          { left: "she", right: "her bag", say: "That is her bag." },
          { left: "we", right: "our bag", say: "This is our bag." },
          { left: "they", right: "their bag", say: "That is their bag." },
        ],
        tip: "The possessive goes before the noun.",
        tr: "Sahiplik sıfatı ismin önüne gelir.",
      },
      {
        kind: "compare",
        title: "Near or far?",
        leftTitle: "Near 👇",
        rightTitle: "Far 👉",
        left: ["This is my bag.", "These are my shoes."],
        right: ["That is your bag.", "Those are your shoes."],
        mode: "contrast",
        tip: "this / these = near. that / those = far.",
        tr: "this/these yakın, that/those uzak olan için.",
      },
    ],
    vocab: [
      v("🏷️", "How much?", "phrase", "ne kadar", ["How much is this bag?", "How much is the ticket?"]),
      v("🎂", "How old?", "phrase", "kaç yaşında", ["How old are you?", "How old is your brother?"]),
      v("🎒", "bag", "word", "çanta", ["This is my bag.", "Whose bag is this?"]),
      v("👟", "shoes", "word", "ayakkabı", ["Those are my shoes.", "Your shoes are nice."]),
      v("🔑", "Whose…?", "phrase", "kimin", ["Whose bag is this?", "Whose keys are these?"]),
      v("🕐", "What time?", "phrase", "saat kaç", ["What time is it?", "What time is the class?"]),
    ],
    examples: [
      { en: "What is your name?", tr: "Adın ne?" },
      { en: "Where do you live?", tr: "Nerede yaşıyorsun?" },
      { en: "Who is she?", tr: "O kim?" },
      { en: "When does the film start?", tr: "Film ne zaman başlıyor?" },
      { en: "Why are you late?", tr: "Neden geç kaldın?" },
      { en: "How old is your brother?", tr: "Kardeşin kaç yaşında?" },
      { en: "This is my bag.", tr: "Bu benim çantam." },
      { en: "Those are her shoes.", tr: "Şunlar onun ayakkabıları." },
    ],
    mistakes: [
      {
        wrong: "Where you live?",
        right: "Where do you live?",
        why: "Add do after the Wh- word.",
        whyTr: "Soru kelimesinden sonra do/does gerekir.",
      },
      {
        wrong: "This are my books.",
        right: "These are my books.",
        why: "Many things → these.",
        whyTr: "Çoğul için this değil these.",
      },
      {
        wrong: "How many years are you?",
        right: "How old are you?",
        why: "Ask age with How old.",
        whyTr: "Yaş sorarken how old kullanılır.",
      },
      {
        wrong: "She is my sister. His name is Aylin.",
        right: "She is my sister. Her name is Aylin.",
        why: "A girl → her.",
        whyTr: "Kadın için her, erkek için his.",
      },
    ],
    questions: [
      ch("___ is your name?", "What", ["Where", "When", "Who"], "Ask a name with What.", "İsim sorarken what."),
      ch("___ do you live? — In Izmir.", "Where", ["What", "Who", "Why"], "A place → Where.", "Yer sorarken where."),
      fl("___ old are you?", "How", "Age → How old.", "Yaş: how old."),
      ch("___ are my keys. (near me, many)", "These", ["This", "That", "Those"], "Near + many = these.", "Yakın + çoğul = these."),
      ch("Ali is my brother. ___ car is blue.", "His", ["Her", "My", "Its"], "A boy → his.", "Erkek için his."),
      fl("___ is my bag over there. (far, one)", "That", "Far + one = that.", "Uzak + tek = that."),
      bd("Sen nerede yaşıyorsun?", "Where do you live", "Where + do + you + verb.", "Where + do + you + fiil.", ["does"]),
      ls("Those are her shoes.", ["That are her shoes.", "Those is her shoes.", "Those are his shoes."], "Those are…", "Uzak + çoğul = those."),
      bd("Bunlar benim kitaplarım.", "These are my books", "Many + near → these.", "Çoğul yakın: these.", ["This"]),
      fl("___ does the film start? (ask about time)", "When", "Time → When.", "Zaman: when."),
      ch("Choose the correct question.", "Why are you sad?", ["Why you are sad?", "Why do you are sad?", "Why you sad?"], "Why + BE + you.", "Be ile: Wh + be + özne."),
      fl("She is my sister. ___ name is Aylin.", "Her", "A girl → her.", "Kadın için her."),
      bd("Bu çanta ne kadar?", "How much is this bag", "Price → How much.", "Fiyat: how much.", ["many"]),
      ch("Which is correct? (They have a house.)", "their house", ["they house", "theirs house", "them house"], "They → their.", "Sahiplik sıfatı: their."),
    ],
  },
  {
    id: "a1-can-imperatives",
    no: 7,
    emoji: "💪",
    title: "Can / Can't & Commands",
    subtitle: "Ability, requests and instructions",
    visuals: [
      {
        kind: "compare",
        title: "I can… I can't…",
        leftTitle: "can ✅",
        rightTitle: "can't ❌",
        left: ["I can swim.", "She can speak English.", "Can you help me?"],
        right: ["I can't drive.", "He can't swim.", "No, I can't."],
        mode: "contrast",
        tip: "can + simple verb. No -s. No 'to'.",
        tr: "can'den sonra yalın fiil gelir; -s ve to yok.",
      },
      {
        kind: "table",
        title: "Commands start with the verb",
        head: ["Type", "Example"],
        rows: [
          { left: "Do it", right: "Open the door.", say: "Open the door." },
          { left: "Don't", right: "Don't run!", say: "Don't run in the corridor." },
          { left: "Please", right: "Please sit down.", say: "Please sit down." },
          { left: "Let's", right: "Let's go!", say: "Let's go to the park!" },
        ],
        tip: "No subject. Start with the verb.",
        tr: "Emir cümlesinde özne yok; fiil yalın başlar.",
      },
    ],
    vocab: [
      v("🏊", "swim", "word", "yüzmek", ["I can swim.", "Can you swim?"]),
      v("🎸", "guitar", "word", "gitar", ["She can play the guitar.", "Can you play the guitar?"]),
      v("🙏", "please", "word", "lütfen", ["Can you help me, please?", "Please sit down."]),
      v("🪑", "Sit down", "phrase", "otur", ["Sit down, please.", "Sit down and relax."]),
      v("🤫", "Be quiet", "phrase", "sessiz ol", ["Be quiet, please.", "Be quiet in the library."]),
      v("🚀", "Let's go!", "phrase", "hadi gidelim", ["Let's go to the park!", "Let's go home."]),
    ],
    examples: [
      { en: "I can swim.", tr: "Yüzebilirim." },
      { en: "She can speak three languages.", tr: "O üç dil konuşabilir." },
      { en: "He can't drive a car.", tr: "O araba kullanamaz." },
      { en: "Can you help me, please?", tr: "Lütfen bana yardım edebilir misin?" },
      { en: "Can I sit here?", tr: "Buraya oturabilir miyim?" },
      { en: "Can she play the guitar?", tr: "O gitar çalabiliyor mu?" },
      { en: "Open your books.", tr: "Kitaplarınızı açın." },
      { en: "Don't run in the corridor.", tr: "Koridorda koşma." },
    ],
    mistakes: [
      {
        wrong: "She cans swim.",
        right: "She can swim.",
        why: "Can never takes -s.",
        whyTr: "Can her özneyle aynıdır; -s almaz.",
      },
      {
        wrong: "I can to swim.",
        right: "I can swim.",
        why: "No 'to' after can.",
        whyTr: "Can'den sonra to gelmez.",
      },
      {
        wrong: "Do you can help me?",
        right: "Can you help me?",
        why: "Can goes first. No do.",
        whyTr: "Can zaten yardımcı fiildir; do eklenmez.",
      },
      {
        wrong: "No run here!",
        right: "Don't run here!",
        why: "Say Don't + verb.",
        whyTr: "Olumsuz emir 'don't' ile kurulur.",
      },
    ],
    questions: [
      ch("She ___ play the piano.", "can", ["cans", "can to", "is can"], "Can has no -s.", "Can -s almaz."),
      fl("I ___ swim. (I am not able to)", "can't", "Negative: can't.", "Olumsuz: can't.", ["cannot", "can not"]),
      ch("___ you help me, please?", "Can", ["Do", "Are", "Does"], "A polite request: Can you…?", "Rica: can you."),
      ch("Choose the correct sentence.", "He can speak English.", ["He cans speak English.", "He can to speak English.", "He can speaks English."], "Can + simple verb.", "Can + yalın fiil."),
      ch("Which sentence is a command?", "Open the window.", ["You open the window.", "She opens the window.", "Opening the window."], "Commands start with the verb.", "Emir: yalın fiil."),
      fl("___ be late! (negative command)", "Don't", "Negative command: Don't.", "Olumsuz emir: don't.", ["Do not"]),
      bd("Ben araba kullanabilirim.", "I can drive a car", "Can + simple verb.", "Can + yalın fiil.", ["drives"]),
      ls("Don't run in the corridor.", ["No run in the corridor.", "Don't to run in the corridor.", "Not run in the corridor."], "Don't + verb.", "Don't + yalın fiil."),
      bd("Lütfen kapıyı kapat.", "Please close the door", "A command starts with the verb.", "Emir: yalın fiil.", ["closes"]),
      fl("Can I sit here? — Yes, you ___.", "can", "Answer with can.", "Kısa cevap: can."),
      ch("Which sentence is wrong?", "Can she plays tennis?", ["Can she play tennis?", "She can play tennis.", "She can't play tennis."], "After can, use play.", "Can'den sonra yalın fiil."),
      fl("A human ___ fly. (can / can't)", "can't", "Humans can't fly.", "İnsan uçamaz.", ["cannot"]),
      bd("Bana yardım edebilir misin?", "Can you help me", "Can + you + verb.", "Can + özne + fiil.", ["Do"]),
      ch("Which is a polite request?", "Can you open the door, please?", ["Open the door now!", "You open the door.", "Opening the door."], "Can you… please? is polite.", "Can you ... please? kibar rica."),
    ],
  },
  {
    id: "a1-prepositions-frequency",
    no: 8,
    emoji: "📍",
    title: "Time, Place & Frequency",
    subtitle: "at · on · in · always · never",
    visuals: [
      {
        kind: "table",
        title: "at · on · in",
        head: ["Word", "Use it for"],
        rows: [
          { left: "at", right: "7 o'clock · noon · night", say: "I get up at seven." },
          { left: "on", right: "Monday · 5 May · Sundays", say: "The class starts on Monday." },
          { left: "in", right: "May · 2024 · summer · the morning", say: "My birthday is in May." },
        ],
        tip: "at = a point. on = a day. in = a longer time.",
        tr: "Saat için at, gün için on, ay/yıl için in.",
      },
      {
        kind: "table",
        title: "How often?",
        head: ["Word", "How often"],
        rows: [
          { left: "always", right: "100%", say: "I always drink tea.", bar: 100 },
          { left: "usually", right: "80%", say: "I usually walk to work.", bar: 80 },
          { left: "often", right: "60%", say: "We often eat out.", bar: 60 },
          { left: "sometimes", right: "40%", say: "She sometimes cooks.", bar: 40 },
          { left: "rarely", right: "15%", say: "He rarely watches TV.", bar: 15 },
          { left: "never", right: "0%", say: "She is never late.", bar: 0 },
        ],
        tip: "After BE: she is never late. Before other verbs: I always drink tea.",
        tr: "Sıklık zarfı be'den sonra, diğer fiillerden önce gelir.",
      },
    ],
    vocab: [
      v("📍", "on the table", "preposition", "masanın üstünde", ["The keys are on the table.", "The book is on the table."]),
      v("🏠", "at home", "preposition", "evde", ["I am at home.", "She is at home on Sundays."]),
      v("🏙️", "in Ankara", "preposition", "Ankara'da", ["He lives in Ankara.", "We work in the city."]),
      v("🔁", "always", "adverb", "her zaman", ["I always say thank you.", "She is always on time."]),
      v("🚫", "never", "adverb", "asla", ["He never eats meat.", "I am never late."]),
      v("🌙", "at night", "phrase", "geceleri", ["I sleep at night.", "We don't watch TV at night."]),
    ],
    examples: [
      { en: "I get up at seven.", tr: "Yedide kalkarım." },
      { en: "The class starts on Monday.", tr: "Ders pazartesi başlıyor." },
      { en: "My birthday is in May.", tr: "Doğum günüm mayısta." },
      { en: "She is at home.", tr: "O evde." },
      { en: "The keys are on the table.", tr: "Anahtarlar masanın üstünde." },
      { en: "I usually have tea in the morning.", tr: "Genellikle sabah çay içerim." },
      { en: "He is never late.", tr: "O asla geç kalmaz." },
      { en: "We sometimes eat out on Sundays.", tr: "Pazar günleri bazen dışarıda yeriz." },
    ],
    mistakes: [
      {
        wrong: "I get up in 7 o'clock.",
        right: "I get up at 7 o'clock.",
        why: "Clock time → at.",
        whyTr: "Saat için at gerekir.",
      },
      {
        wrong: "I always am tired.",
        right: "I am always tired.",
        why: "After BE: am always.",
        whyTr: "Sıklık zarfı be fiilinden sonra gelir.",
      },
      {
        wrong: "My birthday is at May.",
        right: "My birthday is in May.",
        why: "Months → in.",
        whyTr: "Aylar için in kullanılır.",
      },
    ],
    questions: [
      ch("I wake up ___ 6 o'clock.", "at", ["on", "in", "to"], "Clock time → at.", "Saat için at."),
      ch("We have English ___ Monday.", "on", ["at", "in", "to"], "Days → on.", "Gün için on."),
      ch("My birthday is ___ June.", "in", ["on", "at", "to"], "Months → in.", "Ay için in."),
      ch("She is ___ late. (0% of the time)", "never", ["always", "usually", "often"], "Never = 0%.", "Never = asla."),
      ch("Choose the correct sentence.", "I always drink tea.", ["I drink always tea.", "I drinks always tea.", "I am always drink tea."], "Always goes before the verb.", "Sıklık zarfı fiilden önce."),
      fl("The book is ___ the table.", "on", "On a surface → on.", "Yüzey üstü: on."),
      bd("Ben genellikle sabah kahve içerim.", "I usually drink coffee in the morning", "Usually goes before the verb.", "Usually fiilden önce.", ["at"]),
      ls("We sometimes eat out on Sundays.", ["We eat sometimes out on Sundays.", "We sometimes eat out in Sundays.", "We sometimes eats out on Sundays."], "Sometimes before the verb; on Sundays.", "Sometimes fiilden önce; günler için on."),
      bd("O her zaman evde.", "She is always at home", "After BE: is always.", "Always be'den sonra.", ["on"]),
      fl("We go to the park ___ Sundays.", "on", "Days → on.", "Günler: on."),
      ch("Which word means 50% of the time?", "sometimes", ["always", "never", "usually"], "Sometimes ≈ 50%.", "Sometimes = bazen."),
      fl("I have lunch ___ noon.", "at", "A point in time → at.", "Saat/noktasal: at noon."),
      bd("Biz bazen sinemaya gideriz.", "We sometimes go to the cinema", "Sometimes goes before the verb.", "Sometimes fiilden önce.", ["goes"]),
      ch("Choose the correct sentence.", "She is never late.", ["She never is late.", "She is late never.", "She does never late."], "After BE: is never.", "Be'den sonra never."),
    ],
  },
];

const EXTRAS: Record<string, Pick<A1Unit, "transform" | "replies">> = {
  "a1-word-order": {
    transform: tf(
      "Move the time block",
      [
        ["I drink coffee every morning.", "Every morning I drink coffee.", "Time can jump to the front."],
        ["She reads a book every night.", "Every night she reads a book.", "The rest keeps its order."],
      ],
      "Time can start the sentence. The other blocks keep their order.",
      "Zaman ifadesi başa da gelebilir; diğer sıra değişmez.",
    ),
    replies: [
      rp(["A|What do you drink every morning?"], ["I am at home now.", "Yes, she does.", "It's on the table."], "I drink coffee every morning.", "Answer the question with the drink.", "Soru ne içtiğini soruyor."),
      rp(["A|Where do you play football?"], ["At seven o'clock.", "Yes, I am.", "He plays tennis."], "We play football in the park.", "Where? → a place.", "Where = yer sorar."),
    ],
  },
  "a1-be": {
    transform: tf(
      "Make it a question, make it negative",
      [
        ["You are tired.", "Are you tired?", "BE jumps to the front."],
        ["I am tired.", "I am not tired.", "Add not after BE."],
      ],
      "Question: BE first. Negative: BE + not.",
      "Soru: be başa gelir. Olumsuz: be + not.",
    ),
    replies: [
      rp(["A|Are you tired?"], ["Yes, I do.", "He is a teacher.", "It's seven o'clock."], "No, I'm not. I'm fine.", "Answer a BE question with BE.", "Be sorusuna be ile cevap verilir."),
      rp(["A|Is your sister at home?"], ["Yes, she does.", "No, I am not.", "She has a car."], "Yes, she is. She's in the kitchen.", "Is she…? → Yes, she is.", "Is sorusu is ile cevaplanır."),
    ],
  },
  "a1-have-there": {
    transform: tf(
      "One cat, two cats",
      [
        ["There is a cat.", "There are two cats.", "Many things: is → are."],
        ["There is a bank near here.", "Is there a bank near here?", "Question: is goes first."],
      ],
      "One thing → is. Many things → are. Question: is / are first.",
      "Tek: is, çoğul: are. Soruda is/are başa gelir.",
    ),
    replies: [
      rp(["A|Do you have a pen?"], ["Yes, I am.", "There is a pen.", "No, there isn't."], "Yes, I do. Here you are.", "Do you have…? → Yes, I do.", "Do ile sorulan soruya do ile cevap."),
      rp(["A|Is there a bank near here?"], ["Yes, it has.", "No, I don't.", "I have a bank."], "Yes, there is. It's next to the café.", "Is there…? → Yes, there is.", "Is there sorusu there is ile cevaplanır."),
    ],
  },
  "a1-present-simple": {
    transform: tf(
      "Statement → question → negative",
      [
        ["You drink coffee.", "Do you drink coffee?", "Add Do. The verb stays the same."],
        ["She works here.", "She doesn't work here.", "doesn't + simple verb. The -s goes away."],
      ],
      "Do / does + simple verb. After doesn't, no -s.",
      "Do/does + yalın fiil. Doesn't'ten sonra -s yok.",
    ),
    replies: [
      rp(["A|Do you work on Sundays?"], ["No, I'm not.", "Yes, he does.", "I am working now."], "No, I don't. I stay at home.", "Do you…? → No, I don't.", "Do sorusu do ile cevaplanır."),
      rp(["A|What time does the shop open?"], ["Yes, it does.", "It's open now.", "At home."], "It opens at nine.", "What time? → a time.", "What time = saat."),
    ],
  },
  "a1-present-continuous": {
    transform: tf(
      "Every day → right now",
      [
        ["I drink tea every day.", "I am drinking tea now.", "Add am + -ing. Say now."],
        ["She cooks dinner.", "She is cooking dinner now.", "is + cooking."],
      ],
      "Right now: am / is / are + verb-ing.",
      "Şu an: am/is/are + fiil-ing.",
    ),
    replies: [
      rp(["A|What are you doing?"], ["I cook dinner at six.", "Yes, I am.", "I'm a cook."], "I'm cooking dinner.", "What are you doing? → I'm + -ing.", "Şu an ne yaptığını söyle: I'm + -ing."),
      rp(["A|Is it raining?"], ["Yes, it does.", "It rains a lot.", "No, I'm not."], "Yes, it is. Take an umbrella.", "Is it…? → Yes, it is.", "Is sorusu is ile cevaplanır."),
    ],
  },
  "a1-questions-possessives": {
    transform: tf(
      "Turn a statement into a Wh- question",
      [
        ["You live in Izmir.", "Where do you live?", "Where + do + you + verb."],
        ["This is my bag.", "These are my bags.", "Many + near: this → these."],
      ],
      "Wh- word first, then BE or do / does.",
      "Önce soru kelimesi, sonra be veya do/does.",
    ),
    replies: [
      rp(["A|Whose bag is this?"], ["Yes, it is.", "It's twelve.", "I'm Ali."], "It's my bag. Thanks!", "Whose? → it's my / your / his…", "Whose = kimin."),
      rp(["A|How old is your brother?"], ["He has ten.", "I'm twenty.", "He is in the kitchen."], "He's ten years old.", "How old? → a number + years old.", "How old = yaş."),
    ],
  },
  "a1-can-imperatives": {
    transform: tf(
      "Turn a command into a polite question",
      [
        ["You open the window.", "Can you open the window, please?", "Can you … please? is polite."],
        ["I swim.", "I can't swim.", "can't + simple verb."],
      ],
      "Can + simple verb. Add please to be polite.",
      "Can + yalın fiil. Please kibarlık katar.",
    ),
    replies: [
      rp(["A|Can you swim?"], ["Yes, I do.", "No, I'm not.", "Yes, I am."], "Yes, I can. I swim every week.", "Can you…? → Yes, I can.", "Can sorusu can ile cevaplanır."),
      rp(["A|Can I sit here?"], ["No, I don't.", "I am sitting.", "It's a chair."], "Yes, of course. Sit down!", "Can I…? → Yes, of course.", "İzin sorusuna olumlu cevap."),
    ],
  },
  "a1-prepositions-frequency": {
    transform: tf(
      "Add how often",
      [
        ["I drink tea.", "I always drink tea.", "Always goes before the verb."],
        ["She is late.", "She is never late.", "After BE: is never."],
      ],
      "Before the verb. After BE.",
      "Fiilden önce; be'den sonra.",
    ),
    replies: [
      rp(["A|When does your class start?"], ["It starts in the table.", "I always start.", "At home."], "It starts on Monday at nine.", "When? → a day and a time.", "When = ne zaman."),
      rp(["A|Do you often eat out?"], ["At noon.", "Yes, it is.", "She never eats out."], "No, I rarely eat out.", "Often? → always / rarely / never.", "Sıklık sorusuna sıklık zarfıyla cevap."),
    ],
  },
};

export const A1_UNITS: A1Unit[] = BASE.map((u) => ({
  ...u,
  ...EXTRAS[u.id],
  examples: [...u.examples, ...(A1_BRIDGE[u.id] ?? [])],
}));
