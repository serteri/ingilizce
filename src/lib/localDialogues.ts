/**
 * Offline conversation generator: 32 everyday situations combined with the
 * words, grammar examples and idioms of a level. No API key is involved.
 */
import { TOPICS, type Snippet } from "@/data/grammar";
import type { Level } from "@/data/levels";
import { LIBRARIES } from "@/data/library";
import { levelWords } from "@/data/vocabulary";
import { sentencesFor, type CardWord } from "@/data/wordExtras";

// Rows: title|thing needed|Turkish|problem|Turkish
const SITUATIONS = [
  "☕ Kafe|a table for two|iki kişilik masa|my coffee is cold|kahvem soğuk",
  "🛒 Market|a bag of rice|bir paket pirinç|the price is wrong|fiyat yanlış",
  "💼 İş yeri|the new schedule|yeni program|my computer is slow|bilgisayarım yavaş",
  "📊 Toplantı|a copy of the agenda|gündemin bir kopyası|the screen is not working|ekran çalışmıyor",
  "🧳 Seyahat|a city map|şehir haritası|my bag is missing|çantam kayıp",
  "✈️ Havalimanı|a window seat|cam kenarı koltuk|my flight is late|uçağım rötarlı",
  "📞 Telefon|your email address|e-posta adresiniz|the line is bad|hat kötü",
  "🏡 Komşu|a spare key|yedek anahtar|the music is very loud|müzik çok yüksek",
  "🩺 Doktor|an appointment|randevu|my back hurts|sırtım ağrıyor",
  "🗓 Plan yapma|your free day|boş günün|I have another plan|başka planım var",
  "🚌 Ulaşım|a bus ticket|otobüs bileti|the bus did not come|otobüs gelmedi",
  "🚕 Taksi|a ride to the station|istasyona yolculuk|the traffic is terrible|trafik berbat",
  "🏨 Otel|a quiet room|sessiz bir oda|the shower is broken|duş bozuk",
  "🍽 Restoran|the menu|menü|this is not my order|bu benim siparişim değil",
  "💊 Eczane|something for a cold|soğuk algınlığı ilacı|I have a sore throat|boğazım ağrıyor",
  "🏦 Banka|a new bank card|yeni banka kartı|my card does not work|kartım çalışmıyor",
  "📮 Postane|some stamps|birkaç pul|my parcel is lost|kolim kayıp",
  "👕 Giyim mağazası|a bigger size|daha büyük beden|this shirt has a stain|bu gömlekte leke var",
  "📚 Kütüphane|a library card|kütüphane kartı|I returned the book late|kitabı geç iade ettim",
  "🏫 Okul|the homework list|ödev listesi|I missed the class|dersi kaçırdım",
  "🏋️ Spor salonu|a monthly pass|aylık üyelik|my locker is stuck|dolabım sıkıştı",
  "✂️ Kuaför|a short haircut|kısa saç kesimi|I am late for my appointment|randevuma geç kaldım",
  "🎬 Sinema|two tickets|iki bilet|our seats are taken|koltuklarımız dolu",
  "🌳 Park|a place to sit|oturacak yer|it is starting to rain|yağmur başlıyor",
  "🔧 Tamirci|a quick repair|hızlı bir tamir|my car will not start|arabam çalışmıyor",
  "🏠 Ev kiralama|a flat near work|işe yakın daire|the rent is too high|kira çok yüksek",
  "🎂 Parti|a birthday cake|doğum günü pastası|we forgot the candles|mumları unuttuk",
  "🥖 Fırın|two fresh loaves|iki taze ekmek|the shop is closing|dükkân kapanıyor",
  "🚉 Tren istasyonu|the platform number|peron numarası|I took the wrong train|yanlış trene bindim",
  "🐶 Veteriner|a check-up for my dog|köpeğim için muayene|he is not eating|yemek yemiyor",
  "📱 Telefon tamiri|a new screen|yeni ekran|my phone fell in water|telefonum suya düştü",
  "🧭 Yol tarifi|directions to the museum|müze için yol tarifi|I am completely lost|tamamen kayboldum",
];

// Request, offer, problem and solution lines per level. {n}/{N} thing, {p}/{P} problem.
const FRAMES: Record<Level, string[]> = {
  A1: [
    "A|Hello. Can I help you?|Merhaba. Yardımcı olabilir miyim?",
    "B|Yes, please. I need {n}.|Evet lütfen. İhtiyacım: {N}.",
    "A|Okay. Is there a problem?|Tamam. Bir sorun var mı?",
    "B|Yes. Sorry, {p}.|Evet. Maalesef {P}.",
    "A|No problem. I can help.|Sorun değil. Yardım edebilirim.",
  ],
  A2: [
    "A|Hi there. What can I do for you?|Merhaba. Sizin için ne yapabilirim?",
    "B|I would like {n}, please.|Rica etsem: {N}.",
    "A|Sure. Is everything else all right?|Tabii. Başka her şey yolunda mı?",
    "B|Not really, because {p}.|Pek değil, çünkü {P}.",
    "A|Don't worry. We will sort it out.|Merak etmeyin. Halledeceğiz.",
  ],
  B1: [
    "A|Good morning. How can I help?|Günaydın. Nasıl yardımcı olabilirim?",
    "B|I was wondering if you could help me with {n}.|Şu konuda yardımcı olabilir misiniz: {N}?",
    "A|Of course. Has something happened?|Elbette. Bir şey mi oldu?",
    "B|I'm afraid {p}, and I've been waiting a while.|Maalesef {P} ve bir süredir bekliyorum.",
    "A|I understand. Let me see what I can do.|Anlıyorum. Neler yapabileceğime bakayım.",
  ],
  B2: [
    "A|Good afternoon. What brings you here?|İyi günler. Sizi buraya ne getirdi?",
    "B|I'd really appreciate your help in arranging {n}.|Şunu ayarlamamda yardımcı olursanız sevinirim: {N}.",
    "A|Certainly. Is there anything I should know first?|Elbette. Önce bilmem gereken bir şey var mı?",
    "B|There is, actually: {p}, which has made things awkward.|Var aslında: {P}; bu işleri zorlaştırdı.",
    "A|That's unfortunate. Here is what I'd suggest we do.|Talihsizlik. Şöyle yapmamızı öneririm.",
  ],
  C1: [
    "A|How may I be of assistance?|Nasıl yardımcı olabilirim?",
    "B|If it isn't too much trouble, I was hoping to discuss {n}.|Zahmet olmazsa şunu görüşmeyi umuyordum: {N}.",
    "A|Not at all. Might there be a complication?|Hiç sorun değil. Bir pürüz olabilir mi?",
    "B|Regrettably so; {p}, and I'd rather resolve it today.|Maalesef; {P} ve bunu bugün çözmeyi tercih ederim.",
    "A|Quite understandable. Allow me to look into the options.|Gayet anlaşılır. Seçenekleri inceleyeyim.",
  ],
};

export const SITUATION_COUNT = SITUATIONS.length;

const pickAt = <T,>(list: T[], i: number) => list[i % list.length];

function line(row: string) {
  const [who, text, tr] = row.split("|");
  return { who, text, tr };
}

/**
 * Scene number `index` of a level. Situations repeat every 32 scenes, each
 * time with a different word, grammar sentence and idiom.
 */
export function sceneAt(level: Level, index: number, words?: CardWord[]): Snippet {
  const [title, n, N, p, P] = SITUATIONS[index % SITUATIONS.length].split("|");
  const round = Math.floor(index / SITUATIONS.length);
  const frame = FRAMES[level].map((row) =>
    line(
      row
        .replaceAll("{n}", n)
        .replaceAll("{N}", N)
        .replaceAll("{p}", p)
        .replaceAll("{P}", P),
    ),
  );

  const used = words?.length ? words : [pickAt(levelWords(level), index + round * 7)];
  const wordLines = used.flatMap((w, k) => {
    const sentence = pickAt(sentencesFor(w), index + k);
    return [
      {
        who: "A",
        text: `By the way, can you use the word “${w.word}”?`,
        tr: `Bu arada, “${w.word}” kelimesini kullanabilir misin?`,
      },
      { who: "B", text: sentence, tr: `${w.word} = ${w.tr}` },
    ];
  });

  const examples = TOPICS.filter((t) => t.level === level).flatMap((t) => t.examples);
  const grammar = pickAt(examples, index * 3 + round);
  const idioms = LIBRARIES.find((l) => l.id === "idioms")!.entries.filter(
    (e) => e.level === level,
  );
  const idiom = pickAt(idioms, index + round * 5);

  return {
    title: `${title} #${index + 1}`,
    explanation: `Kelimeler: ${used.map((w) => `${w.word} (${w.tr})`).join(", ")}. Deyim: ${idiom.term} (${idiom.tr}).`,
    lines: [
      ...frame,
      ...wordLines,
      { who: "A", text: "Tell me one more thing while we wait.", tr: "Beklerken bir şey daha anlat." },
      { who: "B", text: grammar.en, tr: grammar.tr },
      {
        who: "A",
        text: `Nice. Do you know the expression “${idiom.term}”?`,
        tr: `Güzel. “${idiom.term}” deyimini biliyor musun?`,
      },
      { who: "B", text: `Yes. ${idiom.example}`, tr: idiom.exampleTr },
    ],
  };
}
