import type { Level } from "@/data/levels";

export type PlacementCategory = "grammar" | "vocabulary" | "adj_adv";

export type PlacementQuestion = {
  id: string;
  level: Level;
  category: PlacementCategory;
  prompt: string;
  /** Always four options. */
  options: string[];
  answerIndex: number;
  explanationTr: string;
};

export const CATEGORY_LABEL: Record<PlacementCategory, string> = {
  grammar: "Gramer",
  vocabulary: "Kelime",
  adj_adv: "Sıfat & Zarf",
};

// Row: prompt, correct option, three distractors, Turkish explanation.
type Row = [string, string, string, string, string, string];

let counter = 0;

/** Builds one band. The correct option's slot is spread so it cannot be guessed. */
function band(level: Level, category: PlacementCategory, rows: Row[]): PlacementQuestion[] {
  return rows.map(([prompt, answer, a, b, c, explanationTr], i) => {
    const answerIndex = (counter * 3 + Math.floor(counter / 4)) % 4;
    counter++;
    const options = [a, b, c];
    options.splice(answerIndex, 0, answer);
    return {
      id: `${level.toLowerCase()}-${category}-${i + 1}`,
      level,
      category,
      prompt,
      options,
      answerIndex,
      explanationTr,
    };
  });
}

/** 5 levels x (7 grammar + 7 vocabulary + 6 adjective/adverb) = 100 local questions. */
export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  // ───────────── A1 ─────────────
  ...band("A1", "grammar", [
    ["She ___ a teacher.", "is", "are", "am", "be", "She (3. tekil) ile \"to be\" fiilinin biçimi \"is\" olur."],
    ["I ___ coffee every morning.", "drink", "drinks", "drinking", "to drink", "I ile geniş zamanda fiil yalın kalır: I drink."],
    ["___ you like music?", "Do", "Does", "Are", "Is", "You ile geniş zaman sorusu \"Do\" ile kurulur."],
    ["There ___ two chairs in the room.", "are", "is", "am", "be", "Çoğul isimlerle (two chairs) \"There are\" kullanılır."],
    ["My brothers ___ football on Sundays.", "play", "plays", "playing", "is play", "Çoğul özne (brothers) ile fiil yalın kalır: play."],
    ["This is ___ apple.", "an", "a", "some", "two", "Sesli harfle başlayan tekil isimden önce \"an\" gelir."],
    ["___ is your name?", "What", "Where", "When", "Why", "İsim sorarken \"What is your name?\" denir."],
  ]),
  ...band("A1", "vocabulary", [
    ["The opposite of \"big\" is ___.", "small", "tall", "old", "hot", "\"Big\" (büyük) kelimesinin zıttı \"small\" (küçük) kelimesidir."],
    ["I drink ___ in the morning.", "tea", "bread", "shoes", "chair", "İçilebilen tek seçenek \"tea\" (çay)."],
    ["Monday, Tuesday, ___, Thursday.", "Wednesday", "Friday", "Sunday", "Saturday", "Haftanın sırası: Monday, Tuesday, Wednesday, Thursday."],
    ["My mother's sister is my ___.", "aunt", "uncle", "cousin", "grandmother", "Annenin kız kardeşi \"aunt\" (teyze) olur."],
    ["You use a ___ to write.", "pen", "spoon", "pillow", "window", "Yazı yazmak için \"pen\" (kalem) kullanılır."],
    ["It is 7 a.m. Good ___!", "morning", "night", "evening", "afternoon", "Sabah selamı \"Good morning\" dur."],
    ["I go to school by ___.", "bus", "cook", "sleep", "read", "\"by bus\" (otobüsle) ulaşım aracı belirtir."],
  ]),
  ...band("A1", "adj_adv", [
    ["It's 35 degrees. The weather is ___ today.", "hot", "cold", "slow", "new", "35 derece sıcaktır: \"hot\" (sıcak)."],
    ["She speaks English ___.", "well", "good", "goods", "nice", "Fiili niteleyen zarf \"well\" dir; \"good\" sıfattır."],
    ["These shoes are very ___. They cost only 5 dollars.", "cheap", "expensive", "heavy", "long", "Sadece 5 dolar: \"cheap\" (ucuz)."],
    ["I ___ eat fish. I don't like it.", "never", "always", "usually", "often", "Sevmediği için hiç yemez: \"never\" (asla)."],
    ["The box is not heavy. It is ___.", "light", "long", "loud", "low", "\"Heavy\" (ağır) zıttı \"light\" (hafif) tir."],
    ["I ___ get up at 6 o'clock. It's my routine every day.", "always", "never", "yesterday", "tomorrow", "Her gün yapılan alışkanlık için sıklık zarfı \"always\"."],
  ]),

  // ───────────── A2 ─────────────
  ...band("A2", "grammar", [
    ["We ___ to Izmir last summer.", "went", "go", "goes", "have go", "\"Last summer\" geçmiş zaman ister: went."],
    ["Look at those clouds. It ___ rain.", "is going to", "will to", "goes to", "is go to", "Kanıta dayalı yakın gelecek için \"be going to\" kullanılır."],
    ["I ___ TV when you called.", "was watching", "watched", "am watching", "watch", "Geçmişte sürmekte olan eylem için past continuous: was watching."],
    ["I ___ swim when I was five.", "could", "can", "must", "should", "Geçmişteki yetenek için \"could\" kullanılır."],
    ["How ___ water do you drink a day?", "much", "many", "few", "a few", "Sayılamayan isim (water) ile \"how much\" sorulur."],
    ["Have you ever ___ sushi?", "eaten", "ate", "eat", "eating", "Present perfect: have + past participle (eaten)."],
    ["Can you give ___ the salt, please?", "me", "I", "my", "mine", "Fiilden sonra nesne zamiri gelir: give me."],
  ]),
  ...band("A2", "vocabulary", [
    ["Can I have the ___, please? I want to pay.", "bill", "ticket", "menu", "recipe", "Restoranda ödeme için \"bill\" (hesap) istenir."],
    ["The train leaves from ___ number 4.", "platform", "pavement", "passenger", "package", "Trenin kalktığı yer \"platform\" (peron)."],
    ["I have a bad ___. I need some medicine.", "headache", "hurry", "habit", "holiday", "İlaç gerektiren şey \"headache\" (baş ağrısı)."],
    ["The plane lands at the ___.", "airport", "market", "bank", "station", "Uçağın indiği yer \"airport\" (havalimanı)."],
    ["Please ___ off your phone in the cinema.", "turn", "look", "take", "get", "\"Turn off\" = kapatmak."],
    ["He's my ___. We work in the same office.", "colleague", "neighbour", "relative", "guest", "Aynı ofiste çalışan kişi \"colleague\" (iş arkadaşı)."],
    ["I'm going to the ___ to buy some bread and cakes.", "bakery", "library", "pharmacy", "garage", "Ekmek ve pasta alınan yer \"bakery\" (fırın)."],
  ]),
  ...band("A2", "adj_adv", [
    ["This bag is ___ than that one.", "cheaper", "more cheap", "cheapest", "the cheaper", "Kısa sıfatlarda karşılaştırma -er ile yapılır: cheaper."],
    ["He is the ___ student in our class.", "tallest", "taller", "most tall", "tall", "\"The\" ile en üstünlük: tallest."],
    ["She drives very ___, so there are no accidents.", "carefully", "careful", "care", "carefulness", "Fiili niteleyen zarf -ly alır: carefully."],
    ["I ___ go to the gym. Maybe twice a year.", "hardly ever", "always", "usually", "every day", "Yılda iki kez: \"hardly ever\" (neredeyse hiç)."],
    ["This is the ___ film I have ever seen.", "most interesting", "more interesting", "interestingest", "interestinger", "Uzun sıfatlarda en üstünlük: the most + sıfat."],
    ["Is your new flat as ___ as your old one?", "big", "bigger", "biggest", "more big", "\"as ... as\" arasında sıfatın yalın hali kullanılır."],
  ]),

  // ───────────── B1 ─────────────
  ...band("B1", "grammar", [
    ["I ___ here since 2020.", "have lived", "live", "am living", "lived", "\"Since\" ile present perfect kullanılır: have lived."],
    ["The bridge ___ in 1973.", "was built", "built", "has built", "is building", "Geçmişte yapılan iş edilgendir: was built."],
    ["If it rains, we ___ at home.", "will stay", "would stay", "stayed", "had stayed", "Birinci tip koşul: if + geniş zaman, will + fiil."],
    ["You ___ wear a uniform; it's optional.", "don't have to", "mustn't", "can't", "shouldn't", "Zorunlu değil anlamı için \"don't have to\"; \"mustn't\" yasak anlamı verir."],
    ["She enjoys ___ to music while cooking.", "listening", "to listen", "listen", "listened", "\"enjoy\" fiilinden sonra -ing gelir."],
    ["He decided ___ his job and travel.", "to leave", "leaving", "leave", "left", "\"decide\" fiilinden sonra to + fiil gelir."],
    ["If I were you, I ___ talk to him.", "would", "will", "did", "am", "Tavsiye için ikinci tip koşul: If I were you, I would ..."],
  ]),
  ...band("B1", "vocabulary", [
    ["She has a lot of ___ in teaching. She has done it for 15 years.", "experience", "experiment", "education", "exercise", "15 yıllık iş için \"experience\" (deneyim)."],
    ["The company will ___ a new product next month.", "launch", "lend", "lack", "lean", "Yeni ürün çıkarmak: \"launch a product\"."],
    ["I can't ___ up my mind. Tea or coffee?", "make", "do", "take", "put", "\"make up one's mind\" = karar vermek."],
    ["I want to ___ for being late.", "apologise", "pardon", "regret", "admit", "\"apologise for\" = ... için özür dilemek."],
    ["The film got great ___ from critics.", "reviews", "revisions", "reminders", "reserves", "Eleştirmenlerin yazdığı değerlendirme \"review\"."],
    ["I'm trying to ___ weight before summer.", "lose", "miss", "lack", "drop off", "\"lose weight\" = kilo vermek."],
    ["Can you ___ me a favour and close the door?", "do", "make", "take", "have", "\"do someone a favour\" = iyilik yapmak."],
  ]),
  ...band("B1", "adj_adv", [
    ["The film was so ___ that I fell asleep.", "boring", "bored", "bore", "bores", "Filmin niteliği için -ing sıfatı: boring."],
    ["I was ___ by the news. I couldn't believe it.", "shocked", "shocking", "shock", "shocks", "Kişinin duygusu için -ed sıfatı: shocked."],
    ["She's ___ the most talented singer I know.", "probably", "probable", "probability", "more probable", "Cümleyi niteleyen zarf: probably."],
    ["He works ___ than anyone else in the team.", "harder", "more hard", "hardly", "hardest", "\"hard\" zarf olarak da aynıdır; karşılaştırma: harder."],
    ["You are not old ___ to drive.", "enough", "too", "very", "so", "Sıfattan sonra \"enough\" gelir: old enough."],
    ["It's ___ cold to go swimming today.", "too", "enough", "so", "such", "\"too + sıfat + to\" = ...mek için fazla."],
  ]),

  // ───────────── B2 ─────────────
  ...band("B2", "grammar", [
    ["If I ___ more time, I would travel.", "had", "have", "would have", "will have", "İkinci tip koşul: if + past simple, would + fiil."],
    ["She said she ___ call me the next day.", "would", "will", "is", "has", "Dolaylı anlatımda will, would olur."],
    ["If we had left earlier, we ___ the train.", "would have caught", "would catch", "had caught", "will catch", "Üçüncü tip koşul: if + past perfect, would have + V3."],
    ["I wish I ___ speak Spanish.", "could", "can", "will", "would", "Şimdiki pişmanlık için wish + could/past kullanılır."],
    ["By next year, he ___ here for ten years.", "will have worked", "will work", "has worked", "works", "Gelecekteki bir noktaya kadar süreç: future perfect."],
    ["The report ___ by the time we arrived.", "had been finished", "was finishing", "has finished", "finished", "Geçmişteki bir andan önce biten edilgen eylem: past perfect passive."],
    ["I don't remember ___ the door. Maybe I didn't.", "locking", "to lock", "lock", "locked", "Yapıldığını hatırlamak: remember + -ing."],
  ]),
  ...band("B2", "vocabulary", [
    ["The new law will ___ small businesses the most.", "affect", "effect", "afford", "reflect", "\"affect\" fiil (etkilemek); \"effect\" isimdir."],
    ["He didn't get the job because he lacked the necessary ___.", "qualifications", "quantities", "questions", "qualities", "İş için gereken diploma/yeterlilik: qualifications."],
    ["The two companies decided to ___ to reduce costs.", "merge", "mention", "manage", "mark", "\"merge\" = birleşmek."],
    ["The new evidence ___ his version of events.", "contradicts", "contributes", "contains", "constructs", "\"contradict\" = çelişmek, yalanlamak."],
    ["Prices have ___ sharply this year.", "risen", "raised", "arisen", "rose", "\"rise\" nesnesiz fiildir; have + risen."],
    ["She is very ___. She always sees the bright side.", "optimistic", "pessimistic", "sceptical", "hesitant", "Olumlu tarafı gören kişi \"optimistic\"."],
    ["The manager asked us to ___ the meeting until Friday.", "postpone", "prevent", "prohibit", "pretend", "\"postpone\" = ertelemek."],
  ]),
  ...band("B2", "adj_adv", [
    ["The longer I wait, ___ I feel.", "the more nervous", "more nervous", "most nervous", "the nervous", "Çifte karşılaştırma: the + comparative, the + comparative."],
    ["He was ___ exhausted that he fell asleep at the table.", "so", "such", "too", "enough", "Sıfatın önünde \"so ... that\" kullanılır."],
    ["It was ___ a boring lecture that half the class left.", "such", "so", "too", "quite", "\"such a + sıfat + isim ... that\" yapısı."],
    ["She answered the question ___, without any hesitation.", "confidently", "confident", "confidence", "confidential", "Fiili niteleyen zarf: confidently."],
    ["The results were ___ better than we expected.", "far", "very", "so", "enough", "Karşılaştırmayı güçlendirmek için \"far better\"; \"very better\" denmez."],
    ["She wore a ___ dress.", "beautiful long red", "red long beautiful", "long beautiful red", "beautiful red long", "Sıfat sırası: görüş, boyut, renk."],
  ]),

  // ───────────── C1 ─────────────
  ...band("C1", "grammar", [
    ["Never ___ such a beautiful view.", "have I seen", "I have seen", "I saw", "did I saw", "Olumsuz zarfla başlayan cümlede devrik yapı: Never have I seen."],
    ["If you had told me, I ___ so worried now.", "wouldn't be", "won't be", "hadn't been", "wouldn't have been", "Karma koşul: geçmiş koşul, şimdiki sonuç (wouldn't be)."],
    ["___ I need is a long holiday.", "What", "That", "Which", "Whose", "\"What I need\" ile vurgulu (cleft) cümle kurulur."],
    ["No sooner had we sat down ___ the phone rang.", "than", "that", "as", "while", "\"No sooner ... than\" kalıbı."],
    ["Had I known about the traffic, I ___ earlier.", "would have left", "would leave", "had left", "left", "\"Had I known\" if'siz üçüncü tip koşuldur: would have + V3."],
    ["It's high time you ___ about your future.", "thought", "think", "will think", "have thought", "\"It's high time\" + past simple: şimdi için gecikmiş eylem."],
    ["He insisted that she ___ the contract before signing.", "read", "reads", "reading", "has read", "insist that sonrasında subjunctive: yalın fiil (read)."],
  ]),
  ...band("C1", "vocabulary", [
    ["The government's proposal met with fierce ___ from environmental groups.", "opposition", "opposite", "opponent", "oppose", "\"Fierce opposition\" = sert muhalefet (isim)."],
    ["The critic's ___ review destroyed the play's reputation.", "scathing", "scattered", "scarce", "scanty", "\"scathing\" = sert, yıkıcı eleştiri."],
    ["The two theories are not mutually ___.", "exclusive", "excessive", "expensive", "explicit", "\"mutually exclusive\" = birbirini dışlayan."],
    ["It's hard to ___ the exact cause of the crash.", "pinpoint", "puncture", "pledge", "plunge", "\"pinpoint\" = tam olarak belirlemek."],
    ["He tends to ___ on small details and miss the big picture.", "dwell", "dwindle", "divert", "deprive", "\"dwell on\" = üzerinde fazla durmak."],
    ["The scandal could ___ the minister's reputation beyond repair.", "tarnish", "tamper", "tackle", "tailor", "\"tarnish a reputation\" = itibarı zedelemek."],
    ["Despite the setbacks, she remained ___ in her pursuit of the goal.", "tenacious", "tenuous", "tentative", "tedious", "\"tenacious\" = azimli, pes etmeyen."],
  ]),
  ...band("C1", "adj_adv", [
    ["The proposal was ___ rejected, without any discussion.", "summarily", "summary", "summarising", "summarised", "\"summarily\" = alelacele, tartışmasız; zarf biçimi gerekir."],
    ["She is by far the ___ candidate.", "most qualified", "more qualified", "qualifiedest", "most qualify", "\"by far the\" ile en üstünlük: most qualified."],
    ["He spoke ___ about the issue, leaving no doubt where he stood.", "unequivocally", "ambiguously", "reluctantly", "vaguely", "Şüphe bırakmayan konuşma: \"unequivocally\" (net biçimde)."],
    ["The results were ___ inconclusive, so more research is needed.", "largely", "largish", "largest", "large", "\"largely\" = büyük ölçüde (zarf)."],
    ["His explanation was rather ___, and nobody could follow it.", "convoluted", "concise", "lucid", "succinct", "Anlaşılması zor, dolambaçlı: \"convoluted\"."],
    ["___ tired she was, she kept working.", "However", "Whichever", "Whatever", "Wherever", "\"However + sıfat\" = ne kadar ... olursa olsun."],
  ]),
];
