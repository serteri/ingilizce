/** Bilingual core library for adjectives, adverbs, verb patterns and idioms. */
import type { Level } from "./levels";

export type Entry = {
  level: Level;
  group: string;
  term: string;
  tr: string;
  /** Explanation, English then Turkish. */
  note?: string;
  example: string;
  exampleTr: string;
};

export type Library = {
  id: "adjectives" | "adverbs" | "patterns" | "idioms";
  title: string;
  intro: string;
  entries: Entry[];
};

// Rows: level|term|Turkish|example|example Turkish|note
function group(name: string, rows: string[]): Entry[] {
  return rows.map((r) => {
    const [level, term, tr, example, exampleTr, note] = r.split("|");
    return { level: level as Level, group: name, term, tr, example, exampleTr, note };
  });
}

const adjectives: Entry[] = [
  ...group("Feelings / Duygu", [
    "A1|happy|mutlu|I am happy today.|Bugün mutluyum.",
    "A1|sad|üzgün|He looks sad.|Üzgün görünüyor.",
    "A2|worried|endişeli|She is worried about the exam.|Sınav için endişeli.",
    "A2|proud|gururlu|We are proud of you.|Seninle gurur duyuyoruz.",
    "B1|anxious|kaygılı|I feel anxious before flights.|Uçuşlardan önce kaygılanırım.",
    "B1|relieved|rahatlamış|I was relieved to hear that.|Bunu duyunca rahatladım.",
    "B2|overwhelmed|bunalmış|He felt overwhelmed by work.|İşten bunalmış hissetti.",
    "B2|thrilled|çok heyecanlı, sevinçli|They were thrilled with the news.|Habere çok sevindiler.",
    "C1|ambivalent|kararsız, çelişkili duygular içinde|I'm ambivalent about moving.|Taşınma konusunda çelişkiliyim.",
    "C1|indignant|haksızlığa öfkelenmiş|She was indignant at the accusation.|Suçlamaya içerledi.",
  ]),
  ...group("Personality / Kişilik", [
    "A1|kind|nazik|Our teacher is kind.|Öğretmenimiz nazik.",
    "A1|funny|komik|My brother is funny.|Erkek kardeşim komik.",
    "A2|friendly|cana yakın|The staff are friendly.|Personel cana yakın.",
    "A2|lazy|tembel|Don't be lazy.|Tembel olma.",
    "B1|reliable|güvenilir|She is a reliable colleague.|Güvenilir bir iş arkadaşı.",
    "B1|stubborn|inatçı|He is too stubborn to apologise.|Özür dilemeyecek kadar inatçı.",
    "B2|considerate|düşünceli|It was considerate of you to wait.|Beklemen düşünceli bir davranıştı.",
    "B2|assertive|kendini net ifade eden|Be more assertive in meetings.|Toplantılarda daha net ol.",
    "C1|meticulous|titiz|He is meticulous about details.|Ayrıntılarda titizdir.",
    "C1|gregarious|girişken, sosyal|She's naturally gregarious.|Doğuştan sosyaldir.",
  ]),
  ...group("Appearance & Size / Görünüm ve Boyut", [
    "A1|big|büyük|It is a big house.|Büyük bir ev.",
    "A1|small|küçük|I have a small bag.|Küçük bir çantam var.",
    "A2|slim|ince|He is tall and slim.|Uzun ve ince.",
    "A2|huge|kocaman|They have a huge garden.|Kocaman bir bahçeleri var.",
    "B1|tiny|minicik|The flat is tiny.|Daire minicik.",
    "B1|elegant|zarif|She wore an elegant dress.|Zarif bir elbise giydi.",
    "B2|spacious|ferah|The office is bright and spacious.|Ofis aydınlık ve ferah.",
    "B2|scruffy|pasaklı|He looked a bit scruffy.|Biraz pasaklı görünüyordu.",
    "C1|immaculate|tertemiz, kusursuz|Her desk is immaculate.|Masası tertemizdir.",
    "C1|dilapidated|harap|They bought a dilapidated cottage.|Harap bir kulübe aldılar.",
  ]),
  ...group("Situation / Durum", [
    "A1|easy|kolay|This question is easy.|Bu soru kolay.",
    "A1|busy|meşgul, yoğun|Mondays are busy.|Pazartesiler yoğun.",
    "A2|dangerous|tehlikeli|This road is dangerous.|Bu yol tehlikeli.",
    "A2|useful|faydalı|The app is very useful.|Uygulama çok faydalı.",
    "B1|available|müsait, mevcut|Are you available on Friday?|Cuma müsait misin?",
    "B1|urgent|acil|It's an urgent message.|Acil bir mesaj.",
    "B2|inevitable|kaçınılmaz|Change is inevitable.|Değişim kaçınılmaz.",
    "B2|demanding|zorlu, yorucu|It's a demanding job.|Zorlu bir iş.",
    "C1|precarious|güvencesiz|Their position is precarious.|Durumları güvencesiz.",
    "C1|ubiquitous|her yerde olan|Phones are ubiquitous now.|Telefonlar artık her yerde.",
  ]),
  ...group("-ed / -ing farkı", [
    "A1|bored / boring|sıkılmış / sıkıcı|I am bored because the film is boring.|Film sıkıcı olduğu için sıkıldım.|-ed: how you feel; -ing: what causes it. → -ed hisseden, -ing hissettiren.",
    "A2|tired / tiring|yorgun / yorucu|The trip was tiring, so I'm tired.|Yolculuk yorucuydu, yorgunum.|People are tired; activities are tiring. → İnsan yorgun, iş yorucu.",
    "B1|interested / interesting|ilgili / ilginç|I'm interested in this interesting idea.|Bu ilginç fikirle ilgileniyorum.|interested takes 'in'. → interested ile in kullanılır.",
    "B2|confused / confusing|kafası karışmış / kafa karıştırıcı|The map is confusing; we're confused.|Harita karışık; kafamız karıştı.|Ask: who feels it, what causes it? → Hisseden mi, sebep mi?",
    "C1|exasperated / exasperating|çileden çıkmış / çileden çıkarıcı|The delays were exasperating.|Gecikmeler çileden çıkarıcıydı.|Strong annoyance. → Güçlü bıkkınlık bildirir.",
  ]),
];

const adverbs: Entry[] = [
  ...group("Manner / Tarz (nasıl?)", [
    "A1|slowly|yavaşça|Please speak slowly.|Lütfen yavaş konuşun.|slow (adj) → slowly (adv): a slow car / drive slowly. → Sıfat ismi, zarf fiili niteler.",
    "A1|well|iyi|She sings well.|İyi şarkı söyler.|good (adj) → well (adv). → good düzensizdir.",
    "A2|carefully|dikkatle|Drive carefully.|Dikkatli sür.|careful → carefully.",
    "A2|fast|hızlı|He runs fast.|Hızlı koşar.|fast is both adjective and adverb. → İkisi de aynı.",
    "B1|fluently|akıcı biçimde|She speaks Italian fluently.|İtalyancayı akıcı konuşur.",
    "B2|reluctantly|isteksizce|He reluctantly agreed.|İsteksizce kabul etti.",
    "C1|meticulously|titizlikle|The trip was meticulously planned.|Gezi titizlikle planlandı.",
  ]),
  ...group("Frequency / Sıklık", [
    "A1|always|her zaman|I always have breakfast.|Hep kahvaltı yaparım.|Before the main verb, after be. → Fiilden önce, be'den sonra.",
    "A1|never|asla|She never smokes.|Asla sigara içmez.|never is already negative. → Ek olumsuzluk almaz.",
    "A2|sometimes|bazen|Sometimes we eat out.|Bazen dışarıda yeriz.",
    "B1|rarely|nadiren|I rarely watch TV.|Nadiren televizyon izlerim.",
    "B1|frequently|sık sık|Buses run frequently here.|Burada otobüsler sık geçer.",
    "B2|occasionally|ara sıra|We occasionally work late.|Ara sıra geç çalışırız.",
    "C1|invariably|istisnasız, hep|He is invariably late.|Her seferinde geç kalır.",
  ]),
  ...group("Degree / Derece", [
    "A1|very|çok|It is very hot.|Hava çok sıcak.",
    "A2|too|fazla (sorun)|This bag is too heavy.|Bu çanta fazla ağır.|too = more than you want. → too olumsuzluk taşır; very taşımaz.",
    "B1|quite|oldukça|The film was quite good.|Film oldukça iyiydi.",
    "B1|enough|yeterince|You aren't old enough.|Yeterince büyük değilsin.|enough follows the adjective. → Sıfattan sonra gelir.",
    "B2|hardly|neredeyse hiç|I can hardly hear you.|Seni zor duyuyorum.|hard = çok çalışarak; hardly = neredeyse hiç.",
    "B2|fairly|epey|The test was fairly easy.|Sınav epey kolaydı.",
    "C1|utterly|tamamen, büsbütün|I was utterly exhausted.|Tamamen tükenmiştim.|Used with extreme adjectives. → Uç anlamlı sıfatlarla kullanılır.",
  ]),
  ...group("Time & Place / Zaman ve Yer", [
    "A1|here|burada|Come here.|Buraya gel.",
    "A1|today|bugün|I'm free today.|Bugün boşum.",
    "A2|already|çoktan|I've already eaten.|Çoktan yedim.",
    "A2|outside|dışarıda|The kids are playing outside.|Çocuklar dışarıda oynuyor.",
    "B1|yet|henüz|Has he arrived yet?|Henüz geldi mi?|yet: questions and negatives. → Soru ve olumsuzda, sonda.",
    "B2|lately|son zamanlarda|I haven't slept well lately.|Son zamanlarda iyi uyumadım.|late = geç; lately = son zamanlarda.",
    "C1|henceforth|bundan böyle|Henceforth, reports are due on Friday.|Bundan böyle raporlar cuma teslim edilecek.|Formal. → Resmi dil.",
  ]),
];

const patterns: Entry[] = [
  ...group("verb + to infinitive", [
    "A1|want to go|gitmek istemek|I want to go home.|Eve gitmek istiyorum.|want + to + verb. → want'tan sonra to gelir.",
    "A2|decide to stay|kalmaya karar vermek|We decided to stay.|Kalmaya karar verdik.",
    "A2|hope to see|görmeyi ummak|I hope to see you soon.|Yakında görüşmeyi umuyorum.",
    "B1|manage to finish|bitirmeyi başarmak|She managed to finish on time.|Vaktinde bitirmeyi başardı.",
    "B2|refuse to pay|ödemeyi reddetmek|He refused to pay.|Ödemeyi reddetti.",
    "C1|tend to forget|unutma eğiliminde olmak|I tend to forget names.|İsimleri unutma eğilimindeyim.",
  ]),
  ...group("verb + -ing", [
    "A1|like reading|okumayı sevmek|I like reading.|Okumayı severim.|like + -ing for hobbies. → Hobilerde -ing.",
    "A2|enjoy cooking|yemek yapmaktan keyif almak|She enjoys cooking.|Yemek yapmayı sever.",
    "B1|keep driving|sürmeye devam etmek|Keep driving for two miles.|İki mil daha sürmeye devam et.",
    "B1|avoid making|yapmaktan kaçınmak|Avoid making noise.|Gürültü yapmaktan kaçının.",
    "B2|suggest taking|almayı önermek|I suggest taking a taxi.|Taksiye binmeyi öneririm.|suggest + -ing, not 'suggest to'. → suggest to denmez.",
    "C1|can't help laughing|gülmeden edememek|I couldn't help laughing.|Gülmeden edemedim.",
  ]),
  ...group("Meaning changes / Anlam farkı", [
    "A2|stop doing / stop to do|yapmayı bırakmak / yapmak için durmak|He stopped smoking. He stopped to smoke.|Sigarayı bıraktı. Sigara içmek için durdu.|-ing: the activity ends; to: the purpose. → -ing biten eylem, to amaç.",
    "B1|remember doing / to do|yaptığını hatırlamak / yapmayı unutmamak|I remember locking it. Remember to lock it.|Kilitlediğimi hatırlıyorum. Kilitlemeyi unutma.|-ing looks back; to looks forward. → -ing geçmişe, to geleceğe bakar.",
    "B1|try doing / to do|denemek (yöntem) / yapmaya çalışmak|Try restarting it. I tried to open it.|Yeniden başlatmayı dene. Açmaya çalıştım.|-ing: experiment; to: effort. → -ing deneme, to çaba.",
    "B2|forget doing / to do|yaptığını unutmak / yapmayı unutmak|I'll never forget meeting her. I forgot to call.|Onunla tanışmamı unutmam. Aramayı unuttum.",
    "B2|regret doing / to inform|yaptığına pişman olmak / üzülerek bildirmek|I regret saying that. We regret to inform you.|Onu dediğime pişmanım. Üzülerek bildiririz.",
    "C1|go on doing / to do|yapmayı sürdürmek / ardından başka şeye geçmek|He went on talking. She went on to become a judge.|Konuşmayı sürdürdü. Sonradan yargıç oldu.",
    "C1|mean doing / to do|anlamına gelmek / niyetinde olmak|It means waiting. I meant to tell you.|Bu beklemek demek. Sana söyleyecektim.",
  ]),
];

const idioms: Entry[] = [
  ...group("Daily life / Günlük hayat", [
    "A1|piece of cake|çok kolay iş|The test was a piece of cake.|Sınav çocuk oyuncağıydı.|Something very easy. → Çok kolay bir şey.",
    "A1|no problem|sorun değil|Thanks! No problem.|Teşekkürler! Sorun değil.|A friendly 'you're welcome'. → Samimi 'rica ederim'.",
    "A2|take it easy|rahatla, kendini yorma|Take it easy this weekend.|Bu hafta sonu kendini yorma.|Relax. → Dinlen, sakin ol.",
    "B1|under the weather|keyifsiz, hafif hasta|I'm feeling under the weather.|Biraz keyifsizim.|Slightly ill. → Hafif hasta.",
    "B2|hit the sack|yatmaya gitmek|I'm going to hit the sack.|Ben yatıyorum.|Go to bed. → Yatağa gitmek.",
    "C1|burn the candle at both ends|kendini fazlasıyla yormak|She's been burning the candle at both ends.|Kendini fazlasıyla yoruyor.|Work late and wake early. → Geç yatıp erken kalkarak tükenmek.",
  ]),
  ...group("Work & study / İş ve okul", [
    "A2|hit the books|ders çalışmaya koyulmak|I need to hit the books tonight.|Bu gece derse oturmalıyım.|Start studying. → Çalışmaya başlamak.",
    "B1|on the same page|aynı fikirde, aynı noktada|Let's make sure we're on the same page.|Aynı şeyi anladığımızdan emin olalım.|Share the same understanding. → Ortak anlayış.",
    "B1|call it a day|günlük işi bitirmek|Let's call it a day.|Bugünlük bu kadar.|Stop working for now. → İşi bırakmak.",
    "B2|think outside the box|alışılmışın dışında düşünmek|We need to think outside the box.|Farklı düşünmeliyiz.|Be creative. → Yaratıcı olmak.",
    "B2|get the ball rolling|işi başlatmak|I'll get the ball rolling.|İlk adımı ben atayım.|Start something. → Süreci başlatmak.",
    "C1|move the goalposts|kuralları sonradan değiştirmek|They keep moving the goalposts.|Şartları sürekli değiştiriyorlar.|Change the rules unfairly. → Hedefi haksızca değiştirmek.",
  ]),
  ...group("People & feelings / İnsanlar ve duygular", [
    "A2|break the ice|buzları kırmak|A joke helped break the ice.|Bir şaka buzları kırdı.|Make people relax. → Ortamı yumuşatmak.",
    "B1|over the moon|çok mutlu|She was over the moon.|Sevinçten havalara uçtu.|Extremely happy. → Aşırı mutlu.",
    "B1|cost an arm and a leg|ateş pahası olmak|The repair cost an arm and a leg.|Tamir ateş pahasıydı.|Be very expensive. → Çok pahalı.",
    "B2|see eye to eye|aynı görüşte olmak|We don't see eye to eye on money.|Para konusunda anlaşamıyoruz.|Agree. → Hemfikir olmak.",
    "C1|bite the bullet|zor olanı göze almak|I bit the bullet and told him.|Dişimi sıkıp söyledim.|Face something unpleasant. → Kaçınılmazı göğüslemek.",
    "C1|read between the lines|satır aralarını okumak|Read between the lines of her email.|E-postasının satır aralarını oku.|Find the hidden meaning. → Gizli anlamı sezmek.",
  ]),
];

export const LIBRARIES: Library[] = [
  { id: "adjectives", title: "Adjectives / Sıfatlar", intro: "Sıfatlar ismi niteler ve isimden önce ya da be fiilinden sonra gelir.", entries: adjectives },
  { id: "adverbs", title: "Adverbs / Zarflar", intro: "Zarflar fiili, sıfatı ya da başka bir zarfı niteler. Sıfatla farkına dikkat et.", entries: adverbs },
  { id: "patterns", title: "Verb Patterns / -ing ve to", intro: "Bazı fiiller to, bazıları -ing alır; bazılarında ikisinin anlamı farklıdır.", entries: patterns },
  { id: "idioms", title: "Idioms / Güncel Deyimler", intro: "Günlük konuşmada sık duyulan deyimler.", entries: idioms },
];
