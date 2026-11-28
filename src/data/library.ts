/** Bilingual core library for adjectives, adverbs, verb patterns and idioms. */
import type { Level } from "./levels";
import { MORE_IDIOMS } from "./idiomsMore";
import { ADJECTIVES, ADVERBS } from "./modifiers";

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
  { id: "adjectives", title: "Adjectives / Sıfatlar", intro: "Sıfatlar ismi niteler ve isimden önce ya da be fiilinden sonra gelir.", entries: ADJECTIVES },
  { id: "adverbs", title: "Adverbs / Zarflar", intro: "Zarflar fiili, sıfatı ya da başka bir zarfı niteler. Sıfatla farkına dikkat et.", entries: ADVERBS },
  { id: "patterns", title: "Verb Patterns / -ing ve to", intro: "Bazı fiiller to, bazıları -ing alır; bazılarında ikisinin anlamı farklıdır.", entries: patterns },
  { id: "idioms", title: "Idioms / Güncel Deyimler", intro: "Günlük konuşmada sık duyulan deyimler.", entries: [...idioms, ...MORE_IDIOMS] },
];
