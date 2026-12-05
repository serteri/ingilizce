// A1 grammar path: 8 units, written locally (no API key, no network).

export type A1Question =
  | { kind: "choice"; prompt: string; options: string[]; answer: string; why: string }
  | { kind: "fill"; prompt: string; answer: string; alts?: string[]; why: string }
  | { kind: "build"; prompt: string; answer: string; extra?: string[]; why: string };

export type A1Card = { en: string; tr: string; tip?: string };
export type A1Example = { en: string; tr: string };
export type A1Mistake = { wrong: string; right: string; whyTr: string };

export type A1Unit = {
  id: string;
  no: number;
  emoji: string;
  title: string;
  titleTr: string;
  cards: A1Card[];
  examples: A1Example[];
  mistakes: A1Mistake[];
  /**
   * 14 questions: [0-5] Discover checks (2 per card pair), [6-9] practice,
   * [10-13] reserved for the mastery check (plus 2 drawn from the rest).
   */
  questions: A1Question[];
};

let n = 0;
/** Choice question; the correct option's slot rotates so it cannot be guessed. */
const ch = (prompt: string, answer: string, wrong: string[], why: string): A1Question => {
  const options = [...wrong];
  options.splice((n++ * 3 + 1) % 4, 0, answer);
  return { kind: "choice", prompt, options, answer, why };
};
const fl = (prompt: string, answer: string, why: string, alts?: string[]): A1Question => ({
  kind: "fill",
  prompt,
  answer,
  alts,
  why,
});
const bd = (prompt: string, answer: string, why: string, extra?: string[]): A1Question => ({
  kind: "build",
  prompt,
  answer,
  extra,
  why,
});

export const A1_UNITS: A1Unit[] = [
  {
    id: "a1-word-order",
    no: 1,
    emoji: "🧩",
    title: "Sentence Order (SVOMPT)",
    titleTr: "Cümle Dizilimi & Türkçe ile Farklar",
    cards: [
      {
        en: "A basic sentence is Subject + Verb + Object: I eat apples.",
        tr: "Temel cümle Özne + Fiil + Nesne dizilir: I eat apples (Ben elma yerim).",
        tip: "Türkçede fiil sonda, İngilizcede öznenin hemen arkasında.",
      },
      {
        en: "The verb comes right after the subject. Never put it at the end.",
        tr: "Fiil, öznenin hemen arkasına gelir; Türkçedeki gibi sona atılmaz.",
      },
      {
        en: "After the object: Manner → Place → Time. She sings well at home every day.",
        tr: "Nesneden sonra sırayla: nasıl (M), nerede (P), ne zaman (T).",
        tip: "Türkçede ise zaman → yer → tarz → nesne → fiil: Her gün evde iyi şarkı söyler.",
      },
      {
        en: "Time can also start the sentence: Every day, I walk to school.",
        tr: "Zaman ifadesi başa da gelebilir; arkasına virgül konur.",
      },
      {
        en: "English always needs a subject: I am going to school.",
        tr: "Türkçede 'Okula gidiyorum' dersin, öznesiz olur. İngilizcede özne (I) şarttır.",
      },
      {
        en: "Adjectives go before nouns and never take -s: a red car, two red cars.",
        tr: "Sıfat isimden önce gelir ve çoğul olmaz.",
      },
    ],
    examples: [
      { en: "I eat breakfast at home.", tr: "Evde kahvaltı yaparım." },
      { en: "She reads a book every night.", tr: "O her gece kitap okur." },
      { en: "We play football in the park on Sunday.", tr: "Pazar günü parkta futbol oynarız." },
      { en: "He drinks tea slowly in the morning.", tr: "O sabahları yavaş yavaş çay içer." },
      { en: "They watch TV after dinner.", tr: "Akşam yemeğinden sonra TV izlerler." },
      { en: "My mother cooks dinner at six.", tr: "Annem akşam yemeğini altıda pişirir." },
      { en: "I like my new red bag.", tr: "Yeni kırmızı çantamı severim." },
      { en: "The children play happily in the garden.", tr: "Çocuklar bahçede mutlu bir şekilde oynar." },
    ],
    mistakes: [
      {
        wrong: "I to school go every day.",
        right: "I go to school every day.",
        whyTr: "Türkçede fiil sonda olduğu için sona atılır. İngilizcede fiil özneden hemen sonra gelir.",
      },
      {
        wrong: "Am going to school.",
        right: "I am going to school.",
        whyTr: "Türkçede özne düşebilir (-yorum eki). İngilizcede özne her zaman yazılır.",
      },
      {
        wrong: "I play every day football.",
        right: "I play football every day.",
        whyTr: "Fiil ile nesne arasına zaman girmez. Sıra: özne + fiil + nesne + yer + zaman.",
      },
    ],
    questions: [
      ch("Hangi cümle doğru?", "I eat an apple.", ["I an apple eat.", "Eat I an apple.", "An apple I eat."], "Sıra: özne + fiil + nesne."),
      ch("İngilizcede fiil genelde cümlenin neresindedir?", "Öznenin hemen arkasında", ["Cümlenin sonunda", "Cümlenin başında", "Nesnenin arkasında"], "Fiil özneden hemen sonra gelir."),
      ch("'Ben her gün parkta koşarım.' hangisi?", "I run in the park every day.", ["I in the park run every day.", "Run I in the park every day.", "I every day in the park run."], "Fiil özneden sonra; sonra yer, sonra zaman."),
      ch("Hangi cümlede özne eksik?", "Am a student.", ["I am a student.", "She is a student.", "We are students."], "İngilizcede özne (I) düşmez."),
      ch("Hangisi doğru?", "a red car", ["a car red", "a reds car", "red a car"], "Sıfat isimden önce gelir."),
      ch("'Ben futbolu çok severim.' hangisi?", "I like football very much.", ["I like very much football.", "Like I football very much.", "Football like I very much."], "Fiil ile nesne yan yana durur; 'very much' sonda."),
      bd("Ben her gün okula giderim.", "I go to school every day", "Yer (to school) zamandan (every day) önce gelir.", ["goes"]),
      bd("Annem akşam yemeğini altıda pişirir.", "My mother cooks dinner at six", "Özne + fiil + nesne + zaman.", ["cook"]),
      fl("I ___ breakfast at home. (eat)", "eat", "Özneden sonra fiil gelir: I eat."),
      fl("___ am a student. (Ben)", "I", "Özne her zaman yazılır."),
      ch("Hangisi doğru?", "He plays tennis on Saturdays.", ["He tennis plays on Saturdays.", "Plays he tennis on Saturdays.", "On Saturdays tennis he plays."], "Özne + fiil + nesne + zaman."),
      fl("___ eat lunch at school. (Biz)", "We", "We = biz; özne eksik bırakılmaz."),
      bd("Çocuklar bahçede mutlu oynar.", "The children play happily in the garden", "Tarz (happily) yerden (in the garden) önce gelir.", ["plays"]),
      ch("Hangi cümle doğru sıradadır?", "She sings well at home.", ["She at home sings well.", "She well sings at home.", "Sings she well at home."], "Fiil + tarz + yer."),
    ],
  },
  {
    id: "a1-be",
    no: 2,
    emoji: "🪪",
    title: "The Verb Be",
    titleTr: "Be Fiili (am / is / are)",
    cards: [
      {
        en: "I am · you are · he/she/it is · we are · you are · they are.",
        tr: "Be fiili özneye göre değişir: am, is, are.",
        tip: "'Yaşım 20' = I am 20. 'Have' kullanılmaz.",
      },
      {
        en: "Short forms: I'm, you're, he's, she's, it's, we're, they're.",
        tr: "Konuşmada kısaltma kullanılır: I'm a student.",
      },
      {
        en: "Negative: am not · is not (isn't) · are not (aren't). I am not tired.",
        tr: "Olumsuz yapmak için be'den sonra not eklenir.",
      },
      {
        en: "Question: put be first. Are you ready? Is she at home? Am I late?",
        tr: "Soru yaparken be fiili özneden önceye geçer.",
      },
      {
        en: "Short answers: Yes, I am. · No, he isn't.",
        tr: "Kısa cevapta aynı be fiili tekrarlanır; 'do' kullanılmaz.",
      },
      {
        en: "Use be with jobs, age, feelings, places: I am hungry. She is a doctor.",
        tr: "Meslek, yaş, duygu ve yer için be kullanılır: I'm cold (üşüyorum).",
      },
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
        whyTr: "Türkçede 'yaşım var' deriz, ama İngilizcede yaş için be fiili kullanılır.",
      },
      {
        wrong: "She no is at home.",
        right: "She is not at home.",
        whyTr: "Olumsuzluk be fiilinden sonra gelir: is not / isn't.",
      },
      {
        wrong: "Do you are ready?",
        right: "Are you ready?",
        whyTr: "Be fiiliyle soru yaparken do kullanılmaz; be başa geçer.",
      },
    ],
    questions: [
      ch("She ___ a nurse.", "is", ["am", "are", "be"], "She ile is kullanılır."),
      fl("I ___ from Turkey. (am / is / are)", "am", "I ile am kullanılır."),
      ch("They ___ at school now.", "are", ["is", "am", "be"], "They ile are kullanılır."),
      ch("'He is not tired' kısaltılmışı hangisi?", "He isn't tired.", ["He no tired.", "He don't tired.", "He amn't tired."], "is not = isn't."),
      fl("___ you ready? (Hazır mısın?)", "Are", "Soruda be fiili başa gelir."),
      ch("Are you hungry? Kısa cevap: Yes, ___.", "I am", ["I do", "I have", "I does"], "Kısa cevapta be tekrarlanır."),
      bd("Ben yorgun değilim.", "I am not tired", "Olumsuz: am not.", ["is"]),
      bd("Onlar evde mi?", "Are they at home", "Soru: be + özne.", ["Is"]),
      fl("We ___ not late. (am / is / are)", "are", "We ile are kullanılır."),
      fl("My brother ___ 15 years old. (am / is / are)", "is", "Tekil özne ile is kullanılır."),
      ch("'Ben aç değilim.' hangisi?", "I am not hungry.", ["I not am hungry.", "I don't hungry.", "I haven't hungry."], "Aç olmak için be: am not hungry."),
      fl("___ she at home? Yes, she is.", "Is", "Soruda be başa gelir."),
      bd("Biz öğrenciyiz.", "We are students", "We ile are.", ["is"]),
      ch("Yaş söylerken hangisi doğru?", "I am 25.", ["I have 25.", "I do 25.", "I am having 25."], "Yaş için be fiili kullanılır."),
    ],
  },
  {
    id: "a1-have-there",
    no: 3,
    emoji: "🏠",
    title: "Have / Have got & There is / There are",
    titleTr: "Have / Have got ve There is / There are",
    cards: [
      {
        en: "I/you/we/they have · he/she/it has. I have a brother. She has a dog.",
        tr: "Sahip olmak için have; he/she/it ile has.",
      },
      {
        en: "Have got means the same: I've got a car. She's got two sisters.",
        tr: "Have got daha çok konuşma dilinde kullanılır; anlamı aynıdır.",
      },
      {
        en: "I don't have a car. · Do you have a pen? · She hasn't got a car. · Has he got a pen?",
        tr: "Have ile soru/olumsuz do ile; have got ile have/has ile yapılır.",
      },
      {
        en: "There is + singular: There is a book on the table.",
        tr: "There is, tek bir şeyin 'var' olduğunu söyler.",
      },
      {
        en: "There are + plural: There are two books on the table.",
        tr: "There are, çoğul şeyler için kullanılır.",
        tip: "Kural: sonraki ismin sayısına bak.",
      },
      {
        en: "There isn't a bank near here. · Is there a bank? · Are there any shops?",
        tr: "Olumsuz: isn't/aren't. Soru: is/are başa gelir. Çoğul ve olumsuzda 'any' kullanılır.",
      },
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
        whyTr: "He/she/it ile have → has olur.",
      },
      {
        wrong: "There is two books on the table.",
        right: "There are two books on the table.",
        whyTr: "Çoğul isimle there are kullanılır. Türkçede 'var' tek biçimdir, İngilizcede ikiye ayrılır.",
      },
      {
        wrong: "I have not a car.",
        right: "I don't have a car.",
        whyTr: "Have ile olumsuz do/does ile yapılır (veya haven't got).",
      },
    ],
    questions: [
      ch("My sister ___ long hair.", "has", ["have", "is", "are"], "She/my sister ile has."),
      fl("I ___ two brothers. (have / has)", "have", "I ile have kullanılır."),
      ch("There ___ a park near my house.", "is", ["are", "have", "has"], "Tek isim: there is."),
      ch("There ___ five students in the class.", "are", ["is", "has", "have"], "Çoğul: there are."),
      ch("___ you have a pen?", "Do", ["Does", "Are", "Is"], "You ile do kullanılır."),
      fl("He ___ got a new phone. (have / has)", "has", "He ile has got."),
      bd("Onun iki kardeşi var.", "She has two brothers", "She ile has.", ["have"]),
      bd("Odada bir sandalye var.", "There is a chair in the room", "Tek isim: there is.", ["are"]),
      fl("___ there any milk? (Is / Are)", "Is", "Milk sayılamaz; is kullanılır."),
      fl("I ___ have a car. (olumsuz)", "don't", "Have ile olumsuz: don't have.", ["do not"]),
      ch("Hangisi doğru?", "There are two cats in the garden.", ["There is two cats in the garden.", "There have two cats in the garden.", "It has two cats in the garden."], "Çoğul: there are."),
      fl("We ___ got a big house. (have / has)", "have", "We ile have got."),
      bd("Evimin yakınında banka var mı?", "Is there a bank near my house", "Soru: is there.", ["are"]),
      ch("Hangi cümle yanlış?", "He have a bike.", ["He has a bike.", "She has got a bike.", "They have bikes."], "He ile has gerekir."),
    ],
  },
  {
    id: "a1-present-simple",
    no: 4,
    emoji: "⏰",
    title: "Present Simple",
    titleTr: "Geniş Zaman (Günlük Rutinler)",
    cards: [
      {
        en: "We use present simple for routines and facts: I get up at 7. The sun rises in the east.",
        tr: "Alışkanlık, rutin ve genel doğrular için geniş zaman kullanılır.",
      },
      {
        en: "He/she/it + verb-s: she works, he plays. -es: goes, watches. y → ies: studies.",
        tr: "He/she/it ile fiile -s/-es eklenir.",
      },
      {
        en: "Negative: don't / doesn't + base verb. She doesn't like tea.",
        tr: "Olumsuzda fiil yalın kalır; doesn't ile -s alınmaz.",
        tip: "doesn't likes ✗ → doesn't like ✓",
      },
      {
        en: "Question: Do/Does + subject + base verb. Do you work? Does he work?",
        tr: "Soruda do/does başa gelir, fiil yalın kalır.",
      },
      {
        en: "Short answers: Yes, I do. · No, she doesn't.",
        tr: "Kısa cevapta do/does tekrarlanır.",
      },
      {
        en: "Time words: every day, on Mondays, at night, usually. She plays tennis on Fridays.",
        tr: "Sık görülen zaman ifadeleri geniş zamanı işaret eder.",
      },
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
        whyTr: "He/she/it ile don't değil doesn't kullanılır.",
      },
      {
        wrong: "Does he works here?",
        right: "Does he work here?",
        whyTr: "Does varken -s fiile geçmiş olur; fiil yalın kalır.",
      },
      {
        wrong: "He go to school by bus.",
        right: "He goes to school by bus.",
        whyTr: "Türkçede kişi eki 'gider' hep aynı kalır; İngilizcede he/she/it ile fiile -s/-es gelir.",
      },
    ],
    questions: [
      ch("He ___ football on Sundays.", "plays", ["play", "playing", "is play"], "He ile fiile -s."),
      fl("My mother ___ in a hospital. (work)", "works", "She/my mother ile works."),
      ch("She ___ like milk.", "doesn't", ["don't", "isn't", "not"], "She ile doesn't."),
      ch("___ he live here?", "Does", ["Do", "Is", "Are"], "He ile does."),
      fl("They ___ eat meat. (olumsuz)", "don't", "They ile don't.", ["do not"]),
      ch("Hangisi doğru?", "She studies English.", ["She studys English.", "She study English.", "She studyes English."], "y → ies: studies."),
      bd("Ben her sabah çay içerim.", "I drink tea every morning", "I ile yalın fiil.", ["drinks"]),
      bd("O sinemaya gitmez.", "She doesn't go to the cinema", "doesn't + yalın fiil.", ["goes"]),
      fl("___ you like pizza? (Do / Does)", "Do", "You ile do."),
      fl("He ___ TV every evening. (watch)", "watches", "ch ile biten fiile -es."),
      ch("Hangisi yanlış?", "Does she likes tea?", ["Does she like tea?", "She likes tea.", "She doesn't like tea."], "Does varken fiil yalın kalır."),
      fl("The bus ___ at eight. (leave)", "leaves", "The bus = it → leaves."),
      bd("Sen İngilizce konuşur musun?", "Do you speak English", "Soru: do + özne + yalın fiil.", ["Does"]),
      ch("Does he work here? Kısa cevap (hayır):", "No, he doesn't.", ["No, he don't.", "No, he isn't.", "No, he hasn't."], "Does ile sorulan soru does ile cevaplanır."),
    ],
  },
  {
    id: "a1-present-continuous",
    no: 5,
    emoji: "🎬",
    title: "Present Continuous",
    titleTr: "Şimdiki Zaman (Şu an olanlar)",
    cards: [
      {
        en: "Use present continuous for things happening now: I am reading now.",
        tr: "Şu anda olan eylemler için kullanılır.",
      },
      {
        en: "Form: am / is / are + verb-ing. She is cooking.",
        tr: "be fiili + fiil-ing.",
      },
      {
        en: "Spelling: make → making · run → running · write → writing · play → playing.",
        tr: "e düşer (making); tek heceli kısa fiilde son harf ikilenir (running).",
      },
      {
        en: "I'm not sleeping. · Are you listening? · Is it raining?",
        tr: "Olumsuz: be + not. Soru: be başa gelir.",
      },
      {
        en: "Time words: now, right now, at the moment, today. Look! Listen!",
        tr: "'Now', 'Look!' gibi işaretler şimdiki zamanı gösterir.",
      },
      {
        en: "Habit → present simple: I drink tea every day. Now → continuous: I am drinking tea now.",
        tr: "Alışkanlık = geniş zaman; şu an = şimdiki zaman. Know, like, want, need -ing almaz.",
        tip: "I am knowing ✗ → I know ✓",
      },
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
        whyTr: "Türkçedeki '-yor' eki İngilizcede be + fiil-ing olur. Fiil -ing almadan be ile kullanılmaz.",
      },
      {
        wrong: "She is knowing the answer.",
        right: "She knows the answer.",
        whyTr: "Know, like, want, need gibi durum fiilleri -ing almaz.",
      },
      {
        wrong: "They playing now.",
        right: "They are playing now.",
        whyTr: "Be fiili düşürülmez: are playing.",
      },
    ],
    questions: [
      ch("Look! The baby ___.", "is sleeping", ["sleeps", "sleep", "is sleep"], "Şu an olan: is + -ing."),
      fl("I ___ a book now. (read)", "am reading", "am + reading."),
      ch("'Şu an yağmur yağıyor.' hangisi?", "It is raining now.", ["It rains now.", "It raining now.", "It is rain now."], "now = is raining."),
      ch("Hangi cümle alışkanlık anlatır?", "I drink tea every morning.", ["I am drinking tea now.", "She is drinking tea.", "They are drinking tea."], "Every morning = geniş zaman."),
      fl("She is ___ in the park. (run)", "running", "Kısa fiilde son harf ikilenir: running."),
      ch("Hangisi doğru?", "I know the answer.", ["I am knowing the answer.", "I knowing the answer.", "I am know the answer."], "Know -ing almaz."),
      bd("Biz şu an film izliyoruz.", "We are watching a film now", "are + watching.", ["is"]),
      bd("Annem yemek yapmıyor.", "My mother is not cooking", "is not + -ing.", ["are"]),
      fl("___ they playing football? (Are / Is)", "Are", "They ile are."),
      fl("He is ___ a letter. (write)", "writing", "e düşer: writing."),
      ch("Listen! Someone ___ at the door.", "is knocking", ["knocks", "knock", "is knock"], "Listen! = şu an."),
      fl("I ___ not working today. (am / is / are)", "am", "I ile am."),
      bd("Ne yapıyorsun?", "What are you doing", "What + are + you + doing.", ["do"]),
      ch("'Her gün işe otobüsle gider.' hangisi?", "She goes to work by bus every day.", ["She go to work by bus every day.", "She going to work by bus every day.", "She does to work by bus every day."], "Her gün = geniş zaman."),
    ],
  },
  {
    id: "a1-questions-possessives",
    no: 6,
    emoji: "❓",
    title: "Wh- Questions, This/That, Possessives",
    titleTr: "Temel Sorular & İşaret/Sahiplik",
    cards: [
      {
        en: "What (ne) · Where (nerede) · When (ne zaman) · Who (kim) · Why (neden) · How (nasıl) · Which (hangisi).",
        tr: "Wh- soru kelimeleri cümlenin başına gelir.",
      },
      {
        en: "Where is the bank? · Where do you live? · What does she do?",
        tr: "Be ile: Wh + be + özne. Diğer fiillerle: Wh + do/does + özne + fiil.",
        tip: "Where you live? ✗ → Where do you live? ✓",
      },
      {
        en: "How old are you? · How much is this? · How many books?",
        tr: "How old = kaç yaşında; how much = ne kadar/fiyat; how many = kaç tane.",
      },
      {
        en: "this / that (singular), these / those (plural). This is my bag. Those are my shoes.",
        tr: "this/these yakın, that/those uzak olan için.",
      },
      {
        en: "my · your · his · her · its · our · their + noun. My book. Her name.",
        tr: "Sahiplik sıfatı ismin önüne gelir. His = onun (erkek), her = onun (kadın).",
      },
      {
        en: "'s shows owner: Ali's bag. Whose bag is this? It's mine.",
        tr: "Ali'nin çantası = Ali's bag. 'Whose' = kimin.",
      },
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
        whyTr: "Türkçede soru kelimesi yeter. İngilizcede do/does gerekir.",
      },
      {
        wrong: "This are my books.",
        right: "These are my books.",
        whyTr: "Çoğul için this değil these kullanılır.",
      },
      {
        wrong: "How many years are you?",
        right: "How old are you?",
        whyTr: "Yaş sorarken how old kullanılır; 'kaç yıl' kalıbı yoktur.",
      },
      {
        wrong: "She is my sister. His name is Aylin.",
        right: "She is my sister. Her name is Aylin.",
        whyTr: "Türkçede 'onun' tek kelimedir. İngilizcede kadın için her, erkek için his.",
      },
    ],
    questions: [
      ch("___ is your name?", "What", ["Where", "When", "Who"], "İsim sorarken what."),
      ch("___ do you live? In Izmir.", "Where", ["What", "Who", "Why"], "Yer sorarken where."),
      fl("___ old are you? (How)", "How", "Yaş: how old."),
      ch("___ are my keys. (yakındaki, çoğul)", "These", ["This", "That", "Those"], "Yakın + çoğul = these."),
      ch("Ali is my brother. ___ car is blue.", "His", ["Her", "My", "Its"], "Erkek için his."),
      fl("___ is my bag over there. (uzaktaki tek)", "That", "Uzak + tek = that."),
      bd("Sen nerede yaşıyorsun?", "Where do you live", "Where + do + you + fiil.", ["does"]),
      bd("Bunlar benim kitaplarım.", "These are my books", "Çoğul yakın: these.", ["This"]),
      fl("___ does the film start? (Ne zaman)", "When", "Zaman: when."),
      fl("She is my sister. ___ name is Aylin. (Onun)", "Her", "Kadın için her."),
      ch("Hangisi doğru?", "Why are you sad?", ["Why you are sad?", "Why do you are sad?", "Why you sad?"], "Be ile: Wh + be + özne."),
      fl("Those ___ my friends. (be)", "are", "Çoğul: are."),
      bd("Bu çanta ne kadar?", "How much is this bag", "Fiyat: how much.", ["many"]),
      ch("'Onların evi' hangisi?", "their house", ["they house", "theirs house", "them house"], "Sahiplik sıfatı: their."),
    ],
  },
  {
    id: "a1-can-imperatives",
    no: 7,
    emoji: "💪",
    title: "Can / Can't & Imperatives",
    titleTr: "Can / Can't ve Emir Cümleleri",
    cards: [
      {
        en: "can = ability: I can swim. She can speak English.",
        tr: "Can, yetenek anlatır (-ebilmek).",
      },
      {
        en: "can't (cannot) = no ability: He can't drive. Can never takes -s or 'to'.",
        tr: "Can'den sonra yalın fiil gelir: She can swim (cans ✗, can to swim ✗).",
      },
      {
        en: "Can you help me? Yes, I can. · No, I can't.",
        tr: "Soruda can başa gelir; do kullanılmaz.",
      },
      {
        en: "Permission & polite request: Can I open the window? Can you open the door, please?",
        tr: "İzin: Can I...? Rica: Can you...? 'Please' kibarlığı artırır.",
      },
      {
        en: "Imperative = base verb: Open the door. Sit down. Be quiet.",
        tr: "Emir cümlesinde özne yoktur; fiil yalın başlar.",
      },
      {
        en: "Negative: Don't run! Don't be late. Let's go!",
        tr: "Yasak/olumsuz emir: don't + yalın fiil. Let's = hadi/haydi.",
      },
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
        whyTr: "Can her özneyle aynıdır; -s almaz.",
      },
      {
        wrong: "I can to swim.",
        right: "I can swim.",
        whyTr: "Can'den sonra 'to' gelmez; yalın fiil gelir.",
      },
      {
        wrong: "Do you can help me?",
        right: "Can you help me?",
        whyTr: "Can zaten yardımcı fiildir; do eklenmez, can başa geçer.",
      },
      {
        wrong: "No run here!",
        right: "Don't run here!",
        whyTr: "Olumsuz emir 'don't' ile kurulur; 'no' kullanılmaz.",
      },
    ],
    questions: [
      ch("She ___ play the piano.", "can", ["cans", "can to", "is can"], "Can -s almaz."),
      fl("I ___ swim. (yapamam)", "can't", "Olumsuz: can't.", ["cannot", "can not"]),
      ch("___ you help me, please?", "Can", ["Do", "Are", "Does"], "Rica: can you."),
      ch("Hangisi doğru?", "He can speak English.", ["He cans speak English.", "He can to speak English.", "He can speaks English."], "Can + yalın fiil."),
      ch("Hangisi emir cümlesidir?", "Open the window.", ["You open the window.", "She opens the window.", "Opening the window."], "Emir: yalın fiil."),
      fl("___ be late! (Geç kalma)", "Don't", "Olumsuz emir: don't.", ["Do not"]),
      bd("Ben araba kullanabilirim.", "I can drive a car", "Can + yalın fiil.", ["drives"]),
      bd("Lütfen kapıyı kapat.", "Please close the door", "Emir: yalın fiil.", ["closes"]),
      fl("Can I sit here? Yes, you ___.", "can", "Kısa cevap: can."),
      fl("___ run in the library! (Koşma)", "Don't", "Yasak: don't.", ["Do not"]),
      ch("Hangisi yanlış?", "Can she plays tennis?", ["Can she play tennis?", "She can play tennis.", "She can't play tennis."], "Can'den sonra yalın fiil."),
      fl("He ___ fly. He's a human. (can / can't)", "can't", "İnsan uçamaz.", ["cannot"]),
      bd("Bana yardım edebilir misin?", "Can you help me", "Can + özne + fiil.", ["Do"]),
      ch("Hangisi kibar bir rica?", "Can you open the door, please?", ["Open the door now!", "You open the door.", "Opening the door."], "Can you ... please? kibar rica."),
    ],
  },
  {
    id: "a1-prepositions-frequency",
    no: 8,
    emoji: "📍",
    title: "Prepositions & Frequency Adverbs",
    titleTr: "Zaman, Yer ve Sıklık Edatları",
    cards: [
      {
        en: "at + exact time: at 7 o'clock, at noon, at night.",
        tr: "Saat ve belirli noktalar için at.",
      },
      {
        en: "on + days and dates: on Monday, on 5 May, on Sundays.",
        tr: "Günler ve tarihler için on.",
      },
      {
        en: "in + months, years, seasons, parts of the day: in July, in 2024, in summer, in the morning.",
        tr: "Aylar, yıllar, mevsimler için in. (Ama: at night)",
      },
      {
        en: "Place: in a room / city · on the table · at the bus stop / at home / at school.",
        tr: "in = içinde, on = üstünde/yüzeyde, at = bir noktada.",
      },
      {
        en: "always (100%) · usually · often · sometimes · rarely · never (0%).",
        tr: "Sıklık zarfları: her zaman → asla.",
      },
      {
        en: "Before the main verb, after be: I always get up early. She is never late.",
        tr: "Yer kuralı: be fiilinden sonra, diğer fiillerden önce.",
        tip: "I drink always tea ✗ → I always drink tea ✓",
      },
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
        whyTr: "Türkçede '-de/-da' hepsini karşılar; İngilizcede saat için at gerekir.",
      },
      {
        wrong: "I always am tired.",
        right: "I am always tired.",
        whyTr: "Sıklık zarfı be fiilinden sonra gelir.",
      },
      {
        wrong: "My birthday is at May.",
        right: "My birthday is in May.",
        whyTr: "Aylar için in kullanılır.",
      },
    ],
    questions: [
      ch("I wake up ___ 6 o'clock.", "at", ["on", "in", "to"], "Saat için at."),
      ch("We have English ___ Monday.", "on", ["at", "in", "to"], "Gün için on."),
      ch("My birthday is ___ June.", "in", ["on", "at", "to"], "Ay için in."),
      ch("She is ___ late. (hiçbir zaman)", "never", ["always", "usually", "often"], "Never = asla."),
      ch("Hangisi doğru?", "I always drink tea.", ["I drink always tea.", "I drinks always tea.", "I am always drink tea."], "Sıklık zarfı fiilden önce."),
      fl("The book is ___ the table. (üstünde)", "on", "Yüzey üstü: on."),
      bd("Ben genellikle sabah kahve içerim.", "I usually drink coffee in the morning", "Usually fiilden önce.", ["at"]),
      bd("O her zaman evde.", "She is always at home", "Always be'den sonra.", ["on"]),
      fl("We go to the park ___ Sundays.", "on", "Günler: on."),
      fl("I have lunch ___ noon.", "at", "Saat/noktasal: at noon."),
      ch("'Bazen' hangisi?", "sometimes", ["always", "never", "usually"], "Sometimes = bazen."),
      fl("My brother's birthday is ___ 1 May.", "on", "Tarih: on."),
      bd("Biz bazen sinemaya gideriz.", "We sometimes go to the cinema", "Sometimes fiilden önce.", ["goes"]),
      ch("Hangisi doğru?", "She is never late.", ["She never is late.", "She is late never.", "She does never late."], "Be'den sonra never."),
    ],
  },
];
